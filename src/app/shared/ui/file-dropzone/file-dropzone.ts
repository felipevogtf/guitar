import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Zona para soltar o elegir archivos. No lee ni sube nada: solo emite los `File` elegidos.
 * El texto de ayuda va como contenido proyectado.
 */
@Component({
  selector: 'app-file-dropzone',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-over]': 'over() ? "" : null',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'over.set(false)',
    '(drop)': 'onDrop($event)',
  },
  template: `
    <label>
      <input
        class="visually-hidden"
        type="file"
        [accept]="accept()"
        [multiple]="multiple()"
        (change)="onPick($event)"
      />
      <app-icon name="upload" size="1.75rem" />
      <span class="dropzone__title">{{ heading() }}</span>
      <span class="dropzone__hint"><ng-content /></span>
    </label>
  `,
  styles: `
    :host {
      display: block;
      border: 1px dashed var(--border);
      border-radius: var(--border-radius);
      transition:
        border-color 0.15s ease,
        background-color 0.15s ease;
    }

    :host(:hover),
    :host([data-over]),
    :host(:focus-within) {
      border-color: var(--primary);
      background: var(--tone-neutral-bg);
    }

    label {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-6) var(--space-4);
      text-align: center;
      color: var(--text-color);
      cursor: pointer;
    }

    .dropzone__title {
      font-weight: 600;
      color: var(--primary);
    }

    .dropzone__hint {
      font-size: 0.875rem;
    }
  `,
})
export class FileDropzone {
  readonly heading = input('Arrastra tus archivos aquí o haz clic para elegirlos');
  /** Extensiones o tipos MIME aceptados, como en `<input accept>`. */
  readonly accept = input('');
  readonly multiple = input(true);
  readonly filesSelected = output<File[]>();

  protected readonly over = signal(false);

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.emit(input.files);
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.over.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.over.set(false);
    this.emit(event.dataTransfer?.files ?? null);
  }

  private emit(files: FileList | null): void {
    if (files && files.length > 0) this.filesSelected.emit(Array.from(files));
  }
}
