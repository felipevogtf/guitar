import { Injectable } from '@angular/core';
import { createStore, del, get, set, values } from 'idb-keyval';
import { LocalTab, LocalTabMeta } from '../models/local-tab';

/** Persistencia de las tabs subidas en IndexedDB. Es el único código que conoce el almacenamiento. */
@Injectable({ providedIn: 'root' })
export class LocalTabsRepository {
  // Se crea al primer uso: `indexedDB` no existe en el entorno de pruebas.
  private db?: ReturnType<typeof createStore>;

  async list(): Promise<LocalTabMeta[]> {
    const tabs = await values<LocalTab>(this.store());
    return tabs.map(({ id, name, addedAt, data }) => ({
      id,
      name,
      addedAt,
      size: data.byteLength,
    }));
  }

  get(id: string): Promise<LocalTab | undefined> {
    return get<LocalTab>(id, this.store());
  }

  save(tab: LocalTab): Promise<void> {
    return set(tab.id, tab, this.store());
  }

  remove(id: string): Promise<void> {
    return del(id, this.store());
  }

  private store() {
    return (this.db ??= createStore('guitar-local-tabs', 'tabs'));
  }
}
