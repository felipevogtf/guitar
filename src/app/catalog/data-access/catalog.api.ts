import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Catalog, TabEntry } from '../models/tab-entry';

/** Acceso al catálogo incluido. Las rutas son relativas al `<base href>` (GitHub Pages sirve bajo /guitar/). */
@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);

  list(): Observable<Catalog> {
    return this.http.get<Catalog>(new URL('catalog.json', this.document.baseURI).href);
  }

  fileUrl(entry: TabEntry): string {
    return new URL(encodeURI(entry.file), this.document.baseURI).href;
  }

  async fetchFile(entry: TabEntry): Promise<ArrayBuffer> {
    const response = await fetch(this.fileUrl(entry));
    if (!response.ok) throw new Error(`No se pudo cargar "${entry.title}" (${response.status})`);
    return response.arrayBuffer();
  }
}
