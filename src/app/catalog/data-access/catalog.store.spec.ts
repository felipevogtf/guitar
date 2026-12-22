import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Catalog } from '../models/tab-entry';
import { CatalogApi } from './catalog.api';
import { CatalogStore } from './catalog.store';

const CATALOG: Catalog = {
  categories: [{ id: 'legato', label: 'Legato' }],
  entries: [{ id: 'a', kind: 'exercise', title: 'A', category: 'legato', file: 'tabs/a.gp' }],
};

describe('CatalogStore', () => {
  let api: { list: ReturnType<typeof vi.fn> };
  let store: CatalogStore;

  beforeEach(() => {
    api = { list: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: CatalogApi, useValue: api }] });
    store = TestBed.inject(CatalogStore);
  });

  it('dos cargas a la vez hacen un solo pedido y ambas esperan el resultado', async () => {
    const response = new Subject<Catalog>();
    api.list.mockReturnValue(response);

    const first = store.load();
    const second = store.load();
    response.next(CATALOG);
    response.complete();
    await Promise.all([first, second]);

    expect(api.list).toHaveBeenCalledTimes(1);
    expect(store.find('a')?.title).toBe('A');
  });

  it('no vuelve a pedir el catálogo ya cargado, salvo con force', async () => {
    api.list.mockReturnValue(new Subject<Catalog>());
    const response = new Subject<Catalog>();
    api.list.mockReturnValueOnce(response);
    const loading = store.load();
    response.next(CATALOG);
    response.complete();
    await loading;

    await store.load();
    expect(api.list).toHaveBeenCalledTimes(1);

    void store.load(true);
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('anterior y siguiente siguen el orden de la lista (por título), no el de los archivos', async () => {
    const response = new Subject<Catalog>();
    api.list.mockReturnValue(response);
    const loading = store.load();
    response.next({
      categories: [{ id: 'legato', label: 'Legato' }],
      entries: [
        { id: 'a', kind: 'exercise', title: 'Zeta', category: 'legato', file: 'tabs/a.gp' },
        { id: 'b', kind: 'exercise', title: 'Alfa', category: 'legato', file: 'tabs/b.gp' },
      ],
    });
    response.complete();
    await loading;

    expect(store.neighbors('b').next?.id).toBe('a');
    expect(store.neighbors('a').prev?.id).toBe('b');
  });

  it('ensureLoaded lanza el motivo real del fallo', async () => {
    api.list.mockReturnValue(throwError(() => new Error('Sin conexión')));

    await expect(store.ensureLoaded()).rejects.toThrow('Sin conexión');
    expect(store.error()).toBe('Sin conexión');
  });
});
