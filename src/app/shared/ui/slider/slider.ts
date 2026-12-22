import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

/**
 * Control deslizante nativo (`input[type=range]`) con el estilo de la suite. El `label` es su nombre accesible.
 *
 * - `default`: el deslizador del navegador, con el color de la suite.
 * - `bar`: barra redondeada rellena hasta el valor, sin círculo (volumen).
 */
@Component({
  selector: 'app-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-variant]': 'variant()' },
  template: `
    <input
      type="range"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [value]="value()"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      [attr.aria-valuetext]="valueText()"
      [style.--slider-fill]="fill()"
      (input)="onInput($event)"
    />
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      --slider-fg: var(--primary);
      --slider-bg: var(--tone-info-bg);
    }

    input {
      display: block;
      width: 100%;
      min-height: var(--slider-min-height, var(--touch-target));
      margin: 0;
      accent-color: var(--primary);
      cursor: pointer;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    // --- Barra personalizada: relleno hasta --slider-fill y sin círculo ---
    :host([data-variant='bar']) input {
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
    }

    :host([data-variant='bar']) input::-webkit-slider-runnable-track {
      height: 8px;
      border-radius: 999px;
      background: linear-gradient(
        to right,
        var(--slider-fg) var(--slider-fill),
        var(--slider-bg) var(--slider-fill)
      );
    }

    :host([data-variant='bar']) input::-moz-range-track {
      height: 8px;
      border-radius: 999px;
      background: var(--slider-bg);
    }

    :host([data-variant='bar']) input::-moz-range-progress {
      height: 8px;
      border-radius: 999px;
      background: var(--slider-fg);
    }

    :host([data-variant='bar']) input::-webkit-slider-thumb {
      appearance: none;
      -webkit-appearance: none;
      width: 0;
      height: 0;
      border: 0;
    }

    :host([data-variant='bar']) input::-moz-range-thumb {
      width: 0;
      height: 0;
      border: 0;
    }
  `,
})
export class Slider {
  readonly label = input.required<string>();
  readonly value = model(0);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly disabled = input(false);
  readonly variant = input<'default' | 'bar'>('default');
  /** Texto que leen los lectores de pantalla en lugar del número (ej. "75 %"). */
  readonly valueText = input<string | null>(null);

  /** Porcentaje del recorrido que ya se llenó (para pintar la barra). */
  protected readonly fill = computed(() => {
    const range = this.max() - this.min();
    const ratio = range > 0 ? (this.value() - this.min()) / range : 0;
    return `${Math.min(1, Math.max(0, ratio)) * 100}%`;
  });

  protected onInput(event: Event): void {
    this.value.set(Number((event.target as HTMLInputElement).value));
  }
}
