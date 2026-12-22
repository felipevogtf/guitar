import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Una categoría de ejercicios: título con contador y la lista (contenido proyectado). */
@Component({
  selector: 'app-category-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>
      {{ heading() }}
      <span class="count">{{ count() }}</span>
    </h2>
    <ul>
      <ng-content />
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }

    h2 {
      display: flex;
      align-items: baseline;
      gap: var(--space-2);
      margin: 0 0 var(--space-3);
      font-size: 1.125rem;
      font-weight: 600;
    }

    .count {
      font-size: 0.875rem;
      font-weight: 400;
      color: var(--text-color);
    }

    ul {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
})
export class CategorySection {
  readonly heading = input.required<string>();
  readonly count = input.required<number>();
}
