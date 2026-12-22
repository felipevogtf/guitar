import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Fila de una lista: título y subtítulo (enlace si hay `link`) y acciones a la derecha (`[trailing]`).
 * Las acciones quedan fuera del enlace para no anidar controles interactivos.
 */
@Component({
  selector: 'app-list-row',
  imports: [RouterLink, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (link(); as target) {
      <a class="row__main" [routerLink]="target">
        <ng-container [ngTemplateOutlet]="text" />
      </a>
    } @else {
      <div class="row__main">
        <ng-container [ngTemplateOutlet]="text" />
      </div>
    }
    <div class="row__trailing"><ng-content select="[trailing]" /></div>

    <ng-template #text>
      <span class="row__leading"><ng-content select="[leading]" /></span>
      <span class="row__text">
        <span class="row__title">{{ heading() }}</span>
        @if (subtitle()) {
          <span class="row__subtitle">{{ subtitle() }}</span>
        }
      </span>
    </ng-template>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--background);
      transition:
        border-color 0.1s ease-in,
        box-shadow 0.1s ease-in;
    }

    :host(:hover) {
      border-color: var(--primary);
      box-shadow: var(--shadow-hover);
    }

    .row__main {
      display: flex;
      flex: 1;
      align-items: center;
      gap: var(--space-3);
      min-width: 0;
      min-height: 56px;
      padding: var(--space-2) var(--space-4);
      color: inherit;
      text-decoration: none;
    }

    .row__leading:empty {
      display: none;
    }

    .row__text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .row__title {
      font-weight: 500;
      color: var(--primary);
      overflow-wrap: anywhere;
    }

    .row__subtitle {
      font-size: 0.875rem;
      color: var(--text-color);
    }

    .row__trailing {
      display: flex;
      align-items: center;
      padding-right: var(--space-2);
    }

    .row__trailing:empty {
      display: none;
    }
  `,
})
export class ListRow {
  readonly heading = input.required<string>();
  readonly subtitle = input<string | null>(null);
  /** Ruta a la que lleva la fila (`routerLink`). Sin ella la fila no es un enlace. */
  readonly link = input<readonly string[] | null>(null);
}
