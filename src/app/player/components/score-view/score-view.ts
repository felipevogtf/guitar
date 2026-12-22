import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { AlphaTabService } from '../../data-access/alphatab.service';

/**
 * Contenedor donde alphaTab dibuja la tablatura. Hace scroll propio: alphaTab lo desplaza
 * para seguir el compás que suena. El título va arriba de la tab, dentro del scroll: no queda fijo.
 */
@Component({
  selector: 'app-score-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #scroll class="scroll" tabindex="-1">
      @if (heading()) {
        <h1 class="heading">{{ heading() }}</h1>
      }
      <div #host class="score"></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      min-height: 0;
    }

    .scroll {
      height: 100%;
      overflow: auto;
      // La barra de scroll no cambia el ancho: así reescalar la tab no puede entrar en bucle.
      scrollbar-gutter: stable;
      padding: var(--score-pad-top, var(--space-3)) var(--space-4)
        var(--score-pad-bottom, var(--space-3));
      overscroll-behavior: contain;

      &:focus {
        outline: none;
      }
    }

    .heading {
      max-width: 1100px;
      margin: 0 auto var(--space-3);
      // Deja libre el botón "Volver" que flota arriba a la izquierda.
      padding: 0 130px;
      overflow: hidden;
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 1rem;
      font-weight: 600;
      line-height: 38px;
    }

    .score {
      max-width: 1100px;
      margin: 0 auto;
    }

    @media (max-width: 820px) {
      // En móvil no hay lugar al lado del botón: el título baja a su propia línea.
      .heading {
        padding: 0;
        margin-top: 46px;
      }
    }
  `,
})
export class ScoreView {
  private readonly engine = inject(AlphaTabService);

  /** Título de la tab, sobre la tablatura. */
  readonly heading = input('');

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private readonly scroll = viewChild.required<ElementRef<HTMLElement>>('scroll');

  constructor() {
    // alphaTab mide el contenedor al crearse: tiene que estar ya en el DOM.
    afterNextRender(() =>
      this.engine.attach(this.host().nativeElement, this.scroll().nativeElement),
    );
  }
}
