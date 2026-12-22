import { Injectable, inject } from '@angular/core';
import { CatalogStore, TabEntry } from '@catalog/index';
import { LocalTabsStore } from '@my-tabs/index';
import { TabRef } from '@shared/util/tab-ref';

export interface ResolvedTab {
  title: string;
  data: ArrayBuffer;
  /** Lista a la que vuelve «Volver» si no hay historial dentro de la app. */
  back: string;
  prev?: TabRef;
  next?: TabRef;
}

/** Obtiene el contenido de una tab sea del catálogo incluido o de las subidas por el usuario. */
@Injectable({ providedIn: 'root' })
export class TabSourceResolver {
  private readonly catalog = inject(CatalogStore);
  private readonly localTabs = inject(LocalTabsStore);

  /** Lanza un `Error` con un mensaje legible si la tab no existe o no se puede leer. */
  async resolve(ref: TabRef): Promise<ResolvedTab> {
    if (ref.source === 'local') {
      const tab = await this.localTabs.get(ref.id);
      if (!tab) throw new Error('Esta tab ya no está en tu biblioteca.');
      await this.localTabs.load();
      const tabs = this.localTabs.tabs();
      const index = tabs.findIndex((t) => t.id === ref.id);
      const near = (i: number): TabRef | undefined =>
        tabs[i] ? { source: 'local', id: tabs[i].id } : undefined;
      return {
        title: tab.name,
        data: tab.data,
        back: '/my-tabs',
        prev: index > 0 ? near(index - 1) : undefined,
        next: index >= 0 ? near(index + 1) : undefined,
      };
    }

    await this.catalog.ensureLoaded();
    const entry = this.catalog.find(ref.id);
    if (!entry) throw new Error('No se encontró esta tab en el catálogo.');
    const { prev, next } = this.catalog.neighbors(entry.id);
    const catalogRef = (e?: TabEntry): TabRef | undefined =>
      e ? { source: 'catalog', id: e.id } : undefined;
    return {
      title: entry.title,
      data: await this.catalog.fetchFile(entry),
      back: entry.kind === 'song' ? '/songs' : '/exercises',
      prev: catalogRef(prev),
      next: catalogRef(next),
    };
  }
}
