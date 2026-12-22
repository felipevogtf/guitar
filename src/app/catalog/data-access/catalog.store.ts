import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { errorMessage } from '@shared/util/error-message';
import { filterEntries } from '../domain/filter-entries';
import { groupByCategory } from '../domain/group-by-category';
import { neighbors } from '../domain/neighbors';
import { Catalog, TabEntry } from '../models/tab-entry';
import { CatalogApi } from './catalog.api';

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private readonly api = inject(CatalogApi);

  private readonly data = signal<Catalog>({ categories: [], entries: [] });
  private readonly loadingState = signal(false);
  private readonly loadedState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private pending?: Promise<void>;

  readonly loading = this.loadingState.asReadonly();
  readonly loaded = this.loadedState.asReadonly();
  readonly error = this.errorState.asReadonly();

  /** Texto del buscador (compartido por las páginas de ejercicios y canciones). */
  readonly query = signal('');

  readonly exercises = computed(() => this.data().entries.filter((e) => e.kind === 'exercise'));
  readonly songs = computed(() =>
    this.data()
      .entries.filter((e) => e.kind === 'song')
      .sort((a, b) => collator.compare(a.title, b.title)),
  );

  readonly exerciseGroups = computed(() =>
    groupByCategory(filterEntries(this.exercises(), this.query()), this.data().categories),
  );
  readonly filteredSongs = computed(() => filterEntries(this.songs(), this.query()));

  /** Carga el catálogo una vez. Si ya hay una carga en curso, devuelve esa misma promesa. */
  load(force = false): Promise<void> {
    if (this.pending) return this.pending;
    if (this.loadedState() && !force) return Promise.resolve();
    this.pending = this.fetch().finally(() => (this.pending = undefined));
    return this.pending;
  }

  /** Como `load`, pero lanza un `Error` con el motivo si el catálogo no se pudo cargar. */
  async ensureLoaded(): Promise<void> {
    await this.load();
    if (!this.loadedState()) throw new Error(this.errorState() ?? 'No se pudo cargar el catálogo');
  }

  private async fetch(): Promise<void> {
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      this.data.set(await firstValueFrom(this.api.list()));
      this.loadedState.set(true);
    } catch (error) {
      this.errorState.set(errorMessage(error));
    } finally {
      this.loadingState.set(false);
    }
  }

  find(id: string): TabEntry | undefined {
    return this.data().entries.find((entry) => entry.id === id);
  }

  /** Tab anterior y siguiente en el orden en que las lista la app (mismo tipo y categoría). */
  neighbors(id: string): { prev?: TabEntry; next?: TabEntry } {
    const entry = this.find(id);
    // El mismo orden que la lista: categorías en su orden y, dentro, por título.
    const ordered =
      entry?.kind === 'song'
        ? this.songs()
        : groupByCategory(this.exercises(), this.data().categories).flatMap((g) => g.entries);
    return neighbors(ordered, id);
  }

  fetchFile(entry: TabEntry): Promise<ArrayBuffer> {
    return this.api.fetchFile(entry);
  }
}
