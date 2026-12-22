import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, effect, inject, signal } from '@angular/core';
import type { AlphaTabApi } from '@coderline/alphatab';
import { errorMessage } from '@shared/util/error-message';
import { PlayerStatus, TrackInfo } from '../models/player';
import { scoreScale } from '../domain/score-scale';
import { AlphaTabLib, loadAlphaTab, scriptUrl } from './alphatab-loader';

type Score = NonNullable<AlphaTabApi['score']>;
type Track = Score['tracks'][number];

/** Elementos de la cabecera que no se dibujan: el título ya está en la barra superior de la página. */
const HIDDEN_ELEMENTS = [
  'ScoreTitle',
  'ScoreSubTitle',
  'ScoreArtist',
  'ScoreAlbum',
  'ScoreWords',
  'ScoreMusic',
  'ScoreWordsAndMusic',
  'ScoreCopyright',
  'GuitarTuning',
] as const;

/**
 * Las pistas con cuerdas se dibujan solo como tablatura; las que no la admiten (batería, voces,
 * teclados…) como partitura. Pedirle tablatura a una pista sin cuerdas hace fallar a alphaTab.
 */
function showTabOnly(score: Score): void {
  for (const track of score.tracks) {
    for (const staff of track.staves) {
      const hasStrings = !staff.isPercussion && staff.stringTuning.tunings.length > 0;
      staff.showTablature = hasStrings;
      staff.showStandardNotation = !hasStrings;
    }
  }
}

/**
 * Indicaciones sobre la tab (P.M., Let Ring, H/P, T…). Por defecto alphaTab las dibuja en cursiva serif
 * de 12 px, muy chicas; se pasan a una fuente más grande y gruesa para que se lean bien.
 */
const EFFECT_ELEMENTS = [
  'EffectPalmMute',
  'EffectLetRing',
  'EffectHarmonics',
  'EffectTap',
  'EffectLeftHandTap',
  'EffectTrill',
  'EffectHammerOnPullOffText',
  'EffectSlideText',
  'EffectText',
  'EffectFingering',
  'EffectPickStroke',
] as const;

const EFFECT_FONT = '600 13px Arial, Helvetica, sans-serif';

/** `PlayerState.Playing` de alphaTab. */
const PLAYING = 1;

/** Espera tras el último cambio de tamaño antes de reescalar (re-renderizar es caro). */
const RESIZE_DEBOUNCE_MS = 200;

/** El clic de alphaTab dura ~20 ms: con volumen 1 la guitarra lo tapa; con 3 se oye y la mezcla no satura. */
const CLICK_VOLUME = 3;

/**
 * Envuelve a alphaTab (render de la tablatura, síntesis de audio y transporte) y expone su estado
 * como signals. Es el único código de la app que conoce a alphaTab. Se provee por página, así cada
 * reproductor tiene su propia instancia y se destruye al salir.
 */
@Injectable()
export class AlphaTabService {
  private readonly document = inject(DOCUMENT);

  private api: AlphaTabApi | null = null;
  private score: Score | null = null;
  private destroyed = false;
  private pendingData: Uint8Array | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private wakeLock: WakeLockSentinel | null = null;

  readonly status = signal<PlayerStatus>('idle');
  readonly error = signal<string | null>(null);
  /** El audio está listo: soundfont cargado y tab convertida a MIDI. */
  readonly ready = signal(false);
  readonly playing = signal(false);
  readonly currentTime = signal(0);
  readonly endTime = signal(0);
  readonly tracks = signal<readonly TrackInfo[]>([]);
  /** Tempo base de la tab en bpm. */
  readonly tempo = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroy());
    // Mientras suena la tab la pantalla no se apaga.
    effect(() => void (this.playing() ? this.lockScreen() : this.unlockScreen()));
  }

  /** Crea el motor sobre los elementos de la vista. `scrollElement` es el que hace scroll al seguir la reproducción. */
  async attach(host: HTMLElement, scrollElement: HTMLElement): Promise<void> {
    if (this.api) return;
    this.status.set('loading');

    let lib: AlphaTabLib;
    try {
      lib = await loadAlphaTab(this.document.baseURI);
    } catch (error) {
      this.fail(error);
      return;
    }
    if (this.destroyed) return;

    try {
      this.api = this.create(lib, host, scrollElement);
      this.watchWidth(host);
    } catch (error) {
      this.fail(error);
      return;
    }

    if (this.pendingData) {
      const data = this.pendingData;
      this.pendingData = null;
      this.api.load(data);
    }
  }

  /** Carga una tab (contenido de un archivo Guitar Pro). Puede llamarse antes de `attach`. */
  load(data: ArrayBuffer): void {
    const bytes = new Uint8Array(data);
    this.ready.set(false);
    this.playing.set(false);
    this.currentTime.set(0);
    this.error.set(null);
    this.status.set('loading');

    if (!this.api) {
      this.pendingData = bytes;
      return;
    }
    this.api.stop();
    this.api.load(bytes);
  }

  playPause(): void {
    if (this.ready()) this.api?.playPause();
  }

  stop(): void {
    this.api?.stop();
  }

  /** Salta a `milliseconds` dentro de la tab. */
  seek(milliseconds: number): void {
    if (this.api && this.ready()) this.api.timePosition = milliseconds;
  }

  /** Velocidad en % (100 = original). */
  setSpeed(percent: number): void {
    if (this.api) this.api.playbackSpeed = percent / 100;
  }

  /** Volumen general en % (0–100). */
  setVolume(percent: number): void {
    if (this.api) this.api.masterVolume = percent / 100;
  }

  setMetronome(on: boolean): void {
    if (this.api) this.api.metronomeVolume = on ? CLICK_VOLUME : 0;
  }

  setCountIn(on: boolean): void {
    if (this.api) this.api.countInVolume = on ? CLICK_VOLUME : 0;
  }

  setLooping(on: boolean): void {
    if (this.api) this.api.isLooping = on;
  }

  /** Muestra solo las pistas indicadas (al menos una). */
  showTracks(indexes: readonly number[]): void {
    if (!this.api || !this.score || indexes.length === 0) return;
    const wanted = new Set(indexes);
    this.api.renderTracks(this.score.tracks.filter((track) => wanted.has(track.index)));
  }

  setTrackMuted(index: number, muted: boolean): void {
    const track = this.track(index);
    if (track) this.api?.changeTrackMute([track], muted);
  }

  /** Volumen de una pista en % de su volumen original (100 = igual). */
  setTrackVolume(index: number, percent: number): void {
    const track = this.track(index);
    if (track) this.api?.changeTrackVolume([track], percent / 100);
  }

  /** Adapta la escala de la tablatura al ancho del contenedor (móvil vs. escritorio). */
  private watchWidth(host: HTMLElement): void {
    this.resizeObserver = new ResizeObserver(() => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        const settings = this.api?.settings.display;
        const scale = scoreScale(host.clientWidth);
        if (!this.api || !settings || settings.scale === scale) return;
        settings.scale = scale;
        this.api.updateSettings();
        this.api.render();
      }, RESIZE_DEBOUNCE_MS);
    });
    this.resizeObserver.observe(host);
  }

  // shortcut: no se vuelve a pedir si el navegador lo suelta al ocultar la pestaña; se pide al dar play de nuevo.
  private async lockScreen(): Promise<void> {
    if (this.wakeLock) return;
    try {
      const lock = await navigator.wakeLock?.request('screen');
      if (!lock) return;
      // Mientras llegaba el pedido se pausó, se salió de la página o ya hay otro: este sobra.
      if (this.destroyed || !this.playing() || this.wakeLock) {
        void lock.release().catch(() => undefined);
        return;
      }
      lock.addEventListener('release', () => this.wakeLock === lock && (this.wakeLock = null));
      this.wakeLock = lock;
    } catch {
      // Sin soporte o permiso denegado: la pantalla se apaga como siempre.
    }
  }

  private unlockScreen(): void {
    void this.wakeLock?.release().catch(() => undefined);
    this.wakeLock = null;
  }

  private destroy(): void {
    this.destroyed = true;
    clearTimeout(this.resizeTimer);
    this.resizeObserver?.disconnect();
    this.unlockScreen();
    this.api?.destroy();
    this.api = null;
    this.score = null;
  }

  private track(index: number): Track | undefined {
    return this.score?.tracks.find((track) => track.index === index);
  }

  private fail(error: unknown): void {
    console.error(error);
    this.error.set(errorMessage(error));
    this.status.set('error');
  }

  private create(lib: AlphaTabLib, host: HTMLElement, scrollElement: HTMLElement): AlphaTabApi {
    const base = this.document.baseURI;
    const styles = getComputedStyle(this.document.documentElement);
    const color = (name: string, fallback: string) =>
      styles.getPropertyValue(name).trim() || fallback;

    const api = new lib.AlphaTabApi(host, {
      core: {
        scriptFile: scriptUrl(base),
        fontDirectory: new URL('alphatab/font/', base).href,
      },
      display: {
        layoutMode: lib.LayoutMode.Page,
        // Cada pentagrama decide cómo se dibuja (ver `showTabOnly`): tablatura para las pistas con
        // cuerdas y partitura para las demás (batería, voces…), que no tienen tablatura.
        staveProfile: lib.StaveProfile.Default,
        scale: scoreScale(host.clientWidth),
        resources: {
          staffLineColor: '#c9c9c9',
          barSeparatorColor: '#a8a8a8',
          mainGlyphColor: color('--primary', '#141414'),
          secondaryGlyphColor: color('--text-color', '#666666'),
          scoreInfoColor: color('--primary', '#141414'),
          barNumberColor: color('--danger', '#ef476f'),
          elementFonts: new Map(
            EFFECT_ELEMENTS.map((name) => [lib.NotationElement[name], EFFECT_FONT]),
          ),
        },
        // Más aire entre líneas: las indicaciones (P.M., Let Ring…) van arriba de cada línea y no deben
        // montarse sobre las vigas y números de la línea anterior.
        systemPaddingTop: 36,
        systemPaddingBottom: 16,
        effectBandPaddingBottom: 4,
      },
      notation: {
        // Solo la tablatura: sin cabecera de la partitura (título, artista, copyright…) ni afinación.
        elements: new Map(HIDDEN_ELEMENTS.map((name) => [lib.NotationElement[name], false])),
      },
      player: {
        enablePlayer: true,
        enableCursor: true,
        enableUserInteraction: true,
        scrollElement,
        // Al seguir la reproducción deja un margen sobre la línea que suena; así, al empezar, el
        // título (arriba de la tab) sigue a la vista en vez de quedar scrolleado.
        scrollOffsetY: -140,
        soundFont: new URL('alphatab/soundfont/sonivox.sf2', base).href,
      },
    });

    api.scoreLoaded.on((score) => {
      // `renderTracks` también dispara este evento con la misma tab: ahí no hay nada que reiniciar.
      if (score === this.score) return;
      this.score = score;
      showTabOnly(score);
      this.tracks.set(
        score.tracks.map((track) => ({
          index: track.index,
          name: track.name || `Pista ${track.index + 1}`,
        })),
      );
      this.tempo.set(Math.round(score.tempo));
      this.status.set('ready');
    });
    api.playerReady.on(() => this.ready.set(true));
    api.playerStateChanged.on((event) => this.playing.set(event.state === PLAYING));
    api.playerPositionChanged.on((event) => {
      this.currentTime.set(event.currentTime);
      this.endTime.set(event.endTime);
    });
    api.error.on((error) => this.fail(error));

    return api;
  }
}
