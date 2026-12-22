import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Slider } from '@shared/ui/slider/slider';
import { PlayerStore } from '../../data-access/player.store';

/** Deslizador de volumen con un icono al lado. */
@Component({
  selector: 'app-volume-control',
  imports: [Icon, Slider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="mute"
      [attr.aria-pressed]="player.muted()"
      [attr.aria-label]="player.muted() ? 'Activar sonido' : 'Silenciar'"
      [attr.title]="player.muted() ? 'Activar sonido (M)' : 'Silenciar (M)'"
      (click)="player.toggleMute()"
    >
      <app-icon
        [name]="player.muted() || player.volume() === 0 ? 'volume-x' : 'volume'"
        size="1.1rem"
      />
    </button>
    <app-slider
      variant="bar"
      label="Volumen"
      [min]="0"
      [max]="100"
      [value]="player.muted() ? 0 : player.volume()"
      [valueText]="player.volume() + ' %'"
      (valueChange)="player.setVolume($event)"
    />
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      width: 130px;
      color: var(--text-color);
    }

    app-slider {
      flex: 1;
    }

    .mute {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;

      &:hover,
      &[aria-pressed='true'] {
        color: var(--primary);
      }
    }
  `,
})
export class VolumeControl {
  protected readonly player = inject(PlayerStore);
}
