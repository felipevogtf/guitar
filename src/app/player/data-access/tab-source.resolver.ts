import { Injectable, inject } from '@angular/core';
import { CatalogStore } from '@catalog/index';
import { LocalTabsStore } from '@my-tabs/index';
import { TabRef } from '@shared/util/tab-ref';

export interface ResolvedTab {
  title: string;
  data: ArrayBuffer;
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
      return { title: tab.name, data: tab.data };
    }

    await this.catalog.ensureLoaded();
    const entry = this.catalog.find(ref.id);
    if (!entry) throw new Error('No se encontró esta tab en el catálogo.');
    return { title: entry.title, data: await this.catalog.fetchFile(entry) };
  }
}
