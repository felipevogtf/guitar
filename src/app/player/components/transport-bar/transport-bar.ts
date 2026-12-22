import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PlayerStore } from '../../data-access/player.store';
import { formatTime } from '../../domain/format-time';

/** Volver al inicio y tiempo transcurrido / total (01:14 / 05:22). */
@Component({
  selector: 'app-transport-bar',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="restart"
      aria-label="Volver al inicio"
      title="Volver al inicio"
      (click)="player.restart()"
    >
      <app-icon name="skip-back" size="1.05rem" />
    </button>
    <span class="time">
      {{ elapsed() }} <span class="time__total">/ {{ total() }}</span>
    </span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .restart {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--text-color);
      cursor: pointer;

      &:hover {
        color: var(--primary);
      }
    }

    .time {
      font-size: 0.8125rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .time__total {
      font-weight: 400;
      color: var(--text-color);
    }
  `,
})
export class TransportBar {
  protected readonly player = inject(PlayerStore);

  protected elapsed(): string {
    return formatTime(this.player.currentTime());
  }

  protected total(): string {
    return formatTime(this.player.endTime());
  }
}
