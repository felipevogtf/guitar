import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Alert } from '@shared/ui/alert/alert';
import { Button } from '@shared/ui/button/button';
import { Icon } from '@shared/ui/icon/icon';
import { Spinner } from '@shared/ui/spinner/spinner';
import { errorMessage } from '@shared/util/error-message';
import { TabRef, isTabSource, playerLink } from '@shared/util/tab-ref';
import { PlayButton } from '../../components/play-button/play-button';
import { ProgressBar } from '../../components/progress-bar/progress-bar';
import { PracticeToggles } from '../../components/practice-toggles/practice-toggles';
import { ShortcutsHelp } from '../../components/shortcuts-help/shortcuts-help';
import { ScoreView } from '../../components/score-view/score-view';
import { SpeedControl } from '../../components/speed-control/speed-control';
import { TrackPicker } from '../../components/track-picker/track-picker';
import { TransportBar } from '../../components/transport-bar/transport-bar';
import { VolumeControl } from '../../components/volume-control/volume-control';
import { AlphaTabService } from '../../data-access/alphatab.service';
import { PlayerStore } from '../../data-access/player.store';
import { TabSourceResolver } from '../../data-access/tab-source.resolver';

/** Cuánto suben o bajan ↑/↓ el volumen (en %). */
const VOLUME_STEP = 5;

@Component({
  selector: 'app-player-page',
  imports: [
    Alert,
    Button,
    Icon,
    Spinner,
    PlayButton,
    PracticeToggles,
    ProgressBar,
    ScoreView,
    ShortcutsHelp,
    SpeedControl,
    TrackPicker,
    TransportBar,
    VolumeControl,
  ],
  // Cada reproductor abierto tiene su propio motor y estado; se destruyen al salir de la página.
  providers: [AlphaTabService, PlayerStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKeydown($event)', '(document:keyup)': 'onKeyup($event)' },
  templateUrl: './player-page.html',
  styleUrl: './player-page.scss',
})
export class PlayerPage {
  /** Parámetros de la ruta `/play/:source/:id`. */
  readonly source = input.required<string>();
  readonly id = input.required<string>();

  protected readonly player = inject(PlayerStore);
  private readonly resolver = inject(TabSourceResolver);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly pageTitle = inject(Title);

  protected readonly loadError = signal<string | null>(null);
  /** Ventana con las pistas (ver, silenciar y volumen de cada una). */
  protected readonly tracksOpen = signal(false);

  protected readonly helpOpen = signal(false);
  protected readonly prev = signal<TabRef | undefined>(undefined);
  protected readonly next = signal<TabRef | undefined>(undefined);
  private readonly backLink = signal('/');
  /**
   * Se mira una sola vez, al entrar: anterior/siguiente reutilizan la página con `replaceUrl` y no
   * cuentan como historial propio. Con un enlace directo no hay navegación previa dentro de la app.
   */
  private readonly hasAppHistory = this.router.currentNavigation()?.previousNavigation != null;

  /** Evita que una tab lenta de cargar pise a otra abierta después. */
  private openToken = 0;

  constructor() {
    effect(() => {
      const source = this.source();
      const id = this.id();
      untracked(() => void this.open(source, id));
    });
  }

  protected back(): void {
    if (this.hasAppHistory) this.location.back();
    else void this.router.navigateByUrl(this.backLink(), { replaceUrl: true });
  }

  protected goPrev(): void {
    this.go(this.prev());
  }

  protected goNext(): void {
    this.go(this.next());
  }

  private go(ref: TabRef | undefined): void {
    // `replaceUrl`: recorrer tabs vecinas no llena el historial y «Volver» sale de la serie.
    if (ref) void this.router.navigate(playerLink(ref), { replaceUrl: true });
  }

  /**
   * Atajos: espacio = reproducir/pausar, ←/→ = tempo de 1 en 1 bpm, ↑/↓ = volumen, M = silencio,
   * -/+ = velocidad de 5 en 5 %, L = loop, [/] = tab anterior/siguiente, ? = ayuda, Esc = cerrar. Valen aunque el foco esté en un
   * botón o un deslizador.
   */
  protected onKeydown(event: KeyboardEvent): void {
    // AltGr llega como Ctrl+Alt en Windows: con él se escriben `[` y `]` en el teclado español.
    const altGr = event.ctrlKey && event.altKey;
    if ((!altGr && (event.ctrlKey || event.altKey)) || event.metaKey || this.isTyping(event))
      return;

    if (this.runShortcut(event.key)) event.preventDefault();
  }

  /** El espacio sobre un botón lo activa al soltarlo: se cancela para que no actúe dos veces. */
  protected onKeyup(event: KeyboardEvent): void {
    if (event.key === ' ' && !this.isTyping(event)) event.preventDefault();
  }

  private runShortcut(key: string): boolean {
    switch (key) {
      case ' ':
        this.player.playPause();
        return true;
      case 'ArrowLeft':
        this.player.nudgeBpm(-1);
        return true;
      case 'ArrowRight':
        this.player.nudgeBpm(1);
        return true;
      case 'ArrowUp':
        this.player.nudgeVolume(VOLUME_STEP);
        return true;
      case 'ArrowDown':
        this.player.nudgeVolume(-VOLUME_STEP);
        return true;
      case 'm':
      case 'M':
        this.player.toggleMute();
        return true;
      case '-':
        this.player.nudgeSpeed(-1);
        return true;
      case '+':
      case '=':
        this.player.nudgeSpeed(1);
        return true;
      case 'l':
      case 'L':
        this.player.loop.update((on) => !on);
        return true;
      case '[':
        this.goPrev();
        return true;
      case ']':
        this.goNext();
        return true;
      case '?':
        this.helpOpen.update((on) => !on);
        return true;
      case 'Escape':
        this.tracksOpen.set(false);
        this.helpOpen.set(false);
        return false;
      default:
        return false;
    }
  }

  /** Escribiendo en un campo de texto los atajos no se aplican (los deslizadores sí cuentan). */
  private isTyping(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement | null;
    return (
      target?.closest('textarea, select, [contenteditable], input:not([type="range"])') != null
    );
  }

  private async open(source: string, id: string): Promise<void> {
    const token = ++this.openToken;
    this.loadError.set(null);

    if (!isTabSource(source)) {
      this.loadError.set('La dirección no es válida.');
      return;
    }

    const ref: TabRef = { source, id };
    try {
      const tab = await this.resolver.resolve(ref);
      if (token !== this.openToken) return;
      this.backLink.set(tab.back);
      this.prev.set(tab.prev);
      this.next.set(tab.next);
      this.pageTitle.setTitle(`${tab.title} · Guitar`);
      this.player.open(tab.title, tab.data, ref);
    } catch (error) {
      if (token === this.openToken) this.loadError.set(errorMessage(error));
    }
  }
}
