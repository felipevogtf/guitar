import { ChangeDetectionStrategy, Component, model } from '@angular/core';

/** Botón de dos estados (activado / desactivado). Se usa sobre `<button>`: `<button app-toggle-button [(pressed)]="on">`. */
@Component({
  selector: 'button[app-toggle-button]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[attr.aria-pressed]': 'pressed()',
    '(click)': 'pressed.set(!pressed())',
  },
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      min-height: var(--toggle-min-height, var(--touch-target));
      padding: 0 var(--toggle-padding-x, var(--space-4));
      min-width: var(--toggle-min-width, auto);
      border: 1px solid var(--border);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--text-color);
      font: inherit;
      font-size: var(--toggle-font-size, inherit);
      font-weight: 500;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
    }

    :host(:hover) {
      border-color: var(--primary);
      color: var(--primary);
    }

    :host([aria-pressed='true']) {
      border-color: var(--primary);
      background: var(--primary);
      color: var(--background);
    }

    :host(:disabled) {
      opacity: 0.5;
      pointer-events: none;
    }
  `,
})
export class ToggleButton {
  readonly pressed = model(false);
}
