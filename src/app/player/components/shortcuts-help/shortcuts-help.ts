import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { Dialog } from '@shared/ui/dialog/dialog';

const SHORTCUTS: readonly { keys: string; action: string }[] = [
  { keys: 'Espacio', action: 'Reproducir / pausar' },
  { keys: '← / →', action: 'Tempo −1 / +1 bpm' },
  { keys: '↑ / ↓', action: 'Volumen +5 / −5 %' },
  { keys: 'M', action: 'Silenciar' },
  { keys: '- / +', action: 'Velocidad −5 / +5 %' },
  { keys: 'L', action: 'Repetir en bucle' },
  { keys: '[ / ]', action: 'Tab anterior / siguiente' },
  { keys: '?', action: 'Esta ayuda' },
  { keys: 'Esc', action: 'Cerrar' },
];

/** Ventana con la lista de atajos de teclado del reproductor. */
@Component({
  selector: 'app-shortcuts-help',
  imports: [Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog [(open)]="open" heading="Atajos de teclado">
      <dl>
        @for (item of shortcuts; track item.keys) {
          <dt>
            <kbd>{{ item.keys }}</kbd>
          </dt>
          <dd>{{ item.action }}</dd>
        }
      </dl>
    </app-dialog>
  `,
  styles: `
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: var(--space-2) var(--space-4);
      margin: 0;
    }

    dd {
      margin: 0;
    }

    kbd {
      padding: 2px var(--space-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      font: inherit;
      font-size: 0.8125rem;
    }
  `,
})
export class ShortcutsHelp {
  readonly open = model(false);
  protected readonly shortcuts = SHORTCUTS;
}
