import { Injectable, computed, inject, signal } from '@angular/core';
import { PracticeStore } from '@practice/index';
import { Toast } from '@shared/ui/toast/toast';
import { errorMessage } from '@shared/util/error-message';
import { MAX_FILE_BYTES, isSupportedTab, titleFromFileName } from '../domain/file-name';
import { LocalTab, LocalTabMeta } from '../models/local-tab';
import { LocalTabsRepository } from './local-tabs.repository';

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

@Injectable({ providedIn: 'root' })
export class LocalTabsStore {
  private readonly repository = inject(LocalTabsRepository);
  private readonly toast = inject(Toast);
  private readonly practice = inject(PracticeStore);

  private readonly items = signal<LocalTabMeta[]>([]);
  private readonly loadingState = signal(false);
  private readonly loadedState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private pending?: Promise<void>;

  readonly loading = this.loadingState.asReadonly();
  readonly loaded = this.loadedState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly tabs = computed(() =>
    [...this.items()].sort((a, b) => collator.compare(a.name, b.name)),
  );

  /** Carga la biblioteca una vez. Si ya hay una carga en curso, devuelve esa misma promesa. */
  load(force = false): Promise<void> {
    if (this.pending) return this.pending;
    if (this.loadedState() && !force) return Promise.resolve();
    this.pending = this.fetch().finally(() => (this.pending = undefined));
    return this.pending;
  }

  private async fetch(): Promise<void> {
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      this.items.set(await this.repository.list());
      this.loadedState.set(true);
    } catch (error) {
      this.errorState.set(errorMessage(error));
    } finally {
      this.loadingState.set(false);
    }
  }

  /** Guarda los archivos válidos y avisa de los rechazados. Devuelve el id de la última tab guardada. */
  async addFiles(files: readonly File[]): Promise<string | undefined> {
    let lastId: string | undefined;
    let rejected = 0;

    for (const file of files) {
      if (!isSupportedTab(file.name) || file.size > MAX_FILE_BYTES) {
        rejected++;
        continue;
      }
      try {
        const tab: LocalTab = {
          id: crypto.randomUUID(),
          name: titleFromFileName(file.name),
          addedAt: Date.now(),
          data: await file.arrayBuffer(),
        };
        await this.repository.save(tab);
        this.items.update((list) => [
          ...list,
          { id: tab.id, name: tab.name, addedAt: tab.addedAt, size: tab.data.byteLength },
        ]);
        lastId = tab.id;
      } catch (error) {
        this.toast.error(`No se pudo guardar "${file.name}": ${errorMessage(error)}`);
      }
    }

    if (rejected > 0) {
      this.toast.error(
        rejected === 1
          ? 'Un archivo no es una tab válida (.gp, .gp3, .gp4, .gp5, .gpx de hasta 20 MB).'
          : `${rejected} archivos no son tabs válidas (.gp, .gp3, .gp4, .gp5, .gpx de hasta 20 MB).`,
      );
    }
    return lastId;
  }

  async remove(id: string): Promise<void> {
    try {
      await this.repository.remove(id);
      this.items.update((list) => list.filter((tab) => tab.id !== id));
      this.practice.forget({ source: 'local', id });
    } catch (error) {
      this.toast.error(`No se pudo eliminar: ${errorMessage(error)}`);
    }
  }

  /** Contenido completo de una tab (para el reproductor). */
  get(id: string): Promise<LocalTab | undefined> {
    return this.repository.get(id);
  }
}
