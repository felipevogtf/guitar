import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PlayerStore } from '../../data-access/player.store';

/** Botón redondo de reproducir / pausar. Deshabilitado hasta que el audio esté listo. */
@Component({
  selector: 'app-play-button',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [disabled]="!player.ready()"
      [attr.aria-label]="player.playing() ? 'Pausar' : 'Reproducir'"
      [attr.title]="player.playing() ? 'Pausar (espacio)' : 'Reproducir (espacio)'"
      (click)="player.playPause()"
    >
      <app-icon [name]="player.playing() ? 'pause' : 'play'" size="1.15rem" filled />
    </button>
  `,
  styles: `
    :host {
      display: block;
      flex: none;
    }

    button {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border: none;
      border-radius: 50%;
      background: var(--primary);
      color: var(--background);
      cursor: pointer;
      transition: transform 0.1s;

      &:hover:not(:disabled) {
        transform: scale(1.05);
      }

      &:disabled {
        background: var(--tone-neutral-bg);
        color: var(--text-color);
        cursor: default;
      }
    }
  `,
})
export class PlayButton {
  protected readonly player = inject(PlayerStore);
}
