import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { SegmentOption, SegmentedControl } from '@shared/ui/segmented-control/segmented-control';
import { PlayerStore } from '../../data-access/player.store';
import { MAX_SPEED, MIN_SPEED, SPEED_PRESETS } from '../../domain/speed';

/**
 * Velocidad: −/+ de 5 %, el valor con el tempo resultante debajo (100% · 125 bpm) y los atajos
 * 50/75/90/100 %.
 */
@Component({
  selector: 'app-speed-control',
  imports: [Icon, SegmentedControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', 'aria-label': 'Velocidad' },
  template: `
    <div class="stepper">
      <button
        type="button"
        class="step"
        aria-label="Más lento"
        title="Más lento (-)"
        [disabled]="player.speed() <= min"
        (click)="player.nudgeSpeed(-1)"
      >
        <app-icon name="minus" size="0.9rem" />
      </button>
      <div class="readout">
        <output class="value" aria-live="polite">{{ player.speedPercent() }}%</output>
        <span class="bpm">
          @if (player.baseBpm() > 0) {
            {{ player.bpm() }} bpm
          }
        </span>
      </div>
      <button
        type="button"
        class="step"
        aria-label="Más rápido"
        title="Más rápido (+)"
        [disabled]="player.speed() >= max"
        (click)="player.nudgeSpeed(1)"
      >
        <app-icon name="plus" size="0.9rem" />
      </button>
    </div>

    <app-segmented-control
      label="Velocidades rápidas"
      [options]="presets"
      [value]="selectedPreset()"
      (valueChange)="player.setSpeed(+$event)"
    />

    @if (player.suggestedSpeed(); as suggested) {
      @if (player.speedPercent() === 100) {
        <button
          type="button"
          class="resume"
          title="La velocidad de tu última práctica en esta tab"
          (click)="player.setSpeed(suggested)"
        >
          Seguir en {{ suggested }} %
        </button>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--space-2) var(--space-4);
    }

    .stepper {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .step {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 1px solid var(--border);
      border-radius: 50%;
      background: transparent;
      color: var(--text-color);
      cursor: pointer;
      transition:
        border-color 0.15s,
        color 0.15s;

      &:hover:not(:disabled) {
        border-color: var(--primary);
        color: var(--primary);
      }

      &:disabled {
        opacity: 0.4;
        cursor: default;
      }
    }

    .resume {
      padding: 2px 10px;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: transparent;
      font: inherit;
      font-size: 0.75rem;
      color: var(--primary);
      white-space: nowrap;
      cursor: pointer;

      &:hover {
        border-color: var(--primary);
      }
    }

    .readout {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      min-width: 3.4rem;
    }

    .value {
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    .bpm {
      min-height: 0.8rem;
      font-size: 0.6875rem;
      line-height: 1;
      color: var(--text-color);
    }
  `,
})
export class SpeedControl {
  protected readonly player = inject(PlayerStore);
  protected readonly min = MIN_SPEED;
  protected readonly max = MAX_SPEED;

  protected readonly presets: SegmentOption[] = SPEED_PRESETS.map((value) => ({
    value: String(value),
    label: `${value}%`,
  }));
  /** Marca el atajo activo; con una velocidad intermedia no se marca ninguno. */
  protected readonly selectedPreset = computed(() => String(this.player.speedPercent()));
}
