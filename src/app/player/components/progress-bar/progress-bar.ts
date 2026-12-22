import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PlayerStore } from '../../data-access/player.store';
import { formatTime } from '../../domain/format-time';

const RESOLUTION = 1000;

/**
 * Barra de progreso pegada al filo superior del dock. La banda se recorta con las esquinas redondeadas
 * del dock, pero el punto va aparte y centrado sobre ella, así puede salirse del recuadro. Encima hay un
 * `input[type=range]` invisible que da el arrastre, el clic y el teclado.
 */
@Component({
  selector: 'app-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bar" [style.--progress]="percent()">
      <div class="bar__track">
        <div class="bar__shape"><div class="bar__fill"></div></div>
      </div>
      <input
        class="bar__input"
        type="range"
        min="0"
        [max]="resolution"
        step="1"
        aria-label="Posición"
        [value]="position()"
        [disabled]="!player.ready()"
        [attr.aria-valuetext]="valueText()"
        (input)="onInput($event)"
      />
      <span class="bar__thumb" aria-hidden="true"></span>
    </div>
  `,
  styles: `
    :host {
      display: block;
      --bar-height: 6px;
      --thumb-size: 14px;
    }

    .bar {
      position: relative;
      height: var(--bar-height);
    }

    // Banda: solo se ven los primeros píxeles de una forma tan alta como el radio del dock, así sigue
    // su curva (un radio mayor que el alto de la banda se encogería y se saldría del recuadro).
    .bar__track {
      height: 100%;
      overflow: hidden;
    }

    .bar__shape {
      height: var(--dock-radius, 22px);
      overflow: hidden;
      border-radius: var(--dock-radius, 22px) var(--dock-radius, 22px) 0 0;
      background: var(--tone-info-bg);
    }

    .bar__fill {
      width: var(--progress);
      height: 100%;
      background: var(--primary);
    }

    // Más alto que la banda para que sea fácil de agarrar; sin círculo propio, así el clic cae donde se hace.
    .bar__input {
      position: absolute;
      top: -8px;
      left: 0;
      width: 100%;
      height: 22px;
      margin: 0;
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      opacity: 0;
      cursor: pointer;

      &:disabled {
        cursor: not-allowed;
      }

      &::-webkit-slider-thumb {
        appearance: none;
        -webkit-appearance: none;
        width: 0;
        height: 0;
      }

      &::-moz-range-thumb {
        width: 0;
        height: 0;
        border: 0;
      }
    }

    // Punto centrado sobre la banda. Se frena a medio círculo de los bordes para no salirse del dock de lado.
    .bar__thumb {
      position: absolute;
      top: 50%;
      left: clamp(calc(var(--thumb-size) / 2), var(--progress), calc(100% - var(--thumb-size) / 2));
      width: var(--thumb-size);
      height: var(--thumb-size);
      border: 2px solid var(--background);
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      pointer-events: none;
      transform: translate(-50%, -50%);
    }

    // El contorno de foco del input invisible se pasa al punto.
    .bar__input:focus-visible + .bar__thumb {
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 35%, transparent);
    }
  `,
})
export class ProgressBar {
  protected readonly player = inject(PlayerStore);
  protected readonly resolution = RESOLUTION;

  protected readonly position = computed(() => Math.round(this.player.progress() * RESOLUTION));
  protected readonly percent = computed(() => `${this.player.progress() * 100}%`);
  protected readonly valueText = computed(
    () => `${formatTime(this.player.currentTime())} de ${formatTime(this.player.endTime())}`,
  );

  protected onInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.player.seekTo(value / RESOLUTION);
  }
}
