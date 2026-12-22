import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Slider } from '@shared/ui/slider/slider';
import { PlayerStore } from '../../data-access/player.store';
import { MAX_TRACK_VOLUME } from '../../models/player';

/**
 * Lista de pistas con scroll. Tocar una pista la muestra en la tablatura; además cada una se puede
 * silenciar y tiene su propio volumen.
 */
@Component({
  selector: 'app-track-picker',
  imports: [Icon, Slider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul aria-label="Pistas">
      @for (track of player.tracks(); track track.index) {
        @let state = player.trackStates()[track.index];
        @if (state) {
          <li class="track" [class.is-muted]="state.muted">
            <button
              type="button"
              class="track__select"
              [class.is-selected]="player.selectedTrack() === track.index"
              [attr.aria-pressed]="player.selectedTrack() === track.index"
              (click)="player.selectTrack(track.index)"
            >
              {{ track.name }}
            </button>

            <button
              type="button"
              class="track__mute"
              [attr.aria-pressed]="state.muted"
              [attr.aria-label]="(state.muted ? 'Activar sonido de ' : 'Silenciar ') + track.name"
              [attr.title]="state.muted ? 'Activar sonido' : 'Silenciar'"
              (click)="player.toggleTrackMuted(track.index)"
            >
              <app-icon [name]="state.muted ? 'volume-x' : 'volume'" size="1.1rem" />
            </button>

            <app-slider
              variant="bar"
              class="track__volume"
              [label]="'Volumen de ' + track.name"
              [min]="0"
              [max]="maxVolume"
              [step]="5"
              [value]="state.volume"
              [valueText]="state.volume + ' %'"
              (valueChange)="player.setTrackVolume(track.index, $event)"
            />
          </li>
        }
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }

    ul {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .track {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto 130px;
      align-items: center;
      gap: var(--space-2);
      padding: 0;
    }

    .track__select {
      min-width: 0;
      padding: 6px 12px;
      overflow: hidden;
      border: none;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--text-color);
      font: inherit;
      font-size: 0.875rem;
      text-align: left;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;

      &:hover {
        color: var(--primary);
      }

      // La pista que se ve en la tablatura.
      &.is-selected {
        background: var(--tone-neutral-bg);
        color: var(--primary);
        font-weight: 600;
      }
    }

    .track.is-muted .track__select {
      text-decoration: line-through;
    }

    .track__mute {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: 1px solid transparent;
      border-radius: 50%;
      background: transparent;
      color: var(--text-color);
      cursor: pointer;

      &:hover {
        color: var(--primary);
      }

      &[aria-pressed='true'] {
        color: var(--primary);
        border-color: var(--primary);
      }
    }

    @media (max-width: 820px) {
      .track {
        grid-template-columns: minmax(0, 1fr) auto 90px;
      }
    }
  `,
})
export class TrackPicker {
  protected readonly player = inject(PlayerStore);
  protected readonly maxVolume = MAX_TRACK_VOLUME;
}
