import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PracticeStore } from './practice.store';

const a = { source: 'catalog', id: 'a' } as const;
const b = { source: 'local', id: 'b' } as const;

describe('PracticeStore', () => {
  let store: PracticeStore;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 22, 10));
    store = TestBed.inject(PracticeStore);
  });

  afterEach(() => vi.useRealTimers());

  it('acumula el tiempo y guarda cuándo se tocó', () => {
    store.record(a, 60_000, 100);
    store.record(a, 30_000, 100);

    expect(store.get(a)).toMatchObject({ totalMs: 90_000, lastPlayedAt: Date.now() });
    expect(store.get(b)).toBeUndefined();
  });

  it('ignora las sesiones de menos de 1 s', () => {
    store.record(a, 999, 100);

    expect(store.get(a)).toBeUndefined();
    expect(store.streak()).toBe(0);
  });

  it('conserva la velocidad máxima y la redondea', () => {
    store.record(a, 5000, 90);
    store.record(a, 5000, 60);
    expect(store.get(a)?.maxSpeed).toBe(90);

    store.record(a, 5000, 74.6);
    expect(store.get(a)?.maxSpeed).toBe(90);
    store.record(b, 5000, 74.6);
    expect(store.get(b)?.maxSpeed).toBe(75);
  });

  it('marca y desmarca favoritos sin perder lo practicado', () => {
    store.record(a, 5000, 80);
    store.toggleFavorite(a);
    expect(store.isFavorite(a)).toBe(true);
    expect(store.favorites()).toEqual(['catalog:a']);
    expect(store.get(a)?.totalMs).toBe(5000);

    store.toggleFavorite(a);
    expect(store.isFavorite(a)).toBe(false);
    expect(store.favorites()).toEqual([]);
  });

  it('olvida una tab pero conserva los días de práctica', () => {
    store.record(a, 5000, 80);
    store.forget(a);

    expect(store.get(a)).toBeUndefined();
    expect(store.streak()).toBe(1);
  });

  it('lista las recientes de la más nueva a la más vieja, solo las tocadas', () => {
    store.record(a, 5000, 100);
    vi.setSystemTime(new Date(2026, 11, 22, 11));
    store.record(b, 5000, 100);
    store.toggleFavorite({ source: 'catalog', id: 'sin-tocar' });

    expect(store.recent(5)).toEqual(['local:b', 'catalog:a']);
    expect(store.recent(1)).toEqual(['local:b']);
  });

  it('cuenta la racha de días seguidos', () => {
    store.record(a, 5000, 100);
    vi.setSystemTime(new Date(2026, 11, 23, 9));
    store.record(a, 5000, 100);
    expect(store.streak()).toBe(2);

    // Practicar dos veces el mismo día no suma.
    store.record(a, 5000, 100);
    expect(store.streak()).toBe(2);

    // Un día en blanco corta la racha.
    vi.setSystemTime(new Date(2026, 11, 26, 9));
    store.record(a, 5000, 100);
    expect(store.streak()).toBe(1);
  });

  it('resume lo practicado y no dice nada si no hay datos', () => {
    expect(store.summary(a)).toBe('');

    store.record(a, 12 * 60_000, 90);
    expect(store.summary(a)).toBe('hoy · 12 min · máx. 90 %');

    vi.setSystemTime(new Date(2026, 11, 24, 10));
    expect(store.summary(a)).toBe('hace 2 días · 12 min · máx. 90 %');

    store.toggleFavorite(b);
    expect(store.summary(b)).toBe('');
  });

  it('se guarda en localStorage y se recupera al volver', () => {
    store.record(a, 5000, 80);
    store.toggleFavorite(b);
    TestBed.tick();

    TestBed.resetTestingModule();
    const next = TestBed.inject(PracticeStore);
    expect(next.get(a)).toMatchObject({ totalMs: 5000, maxSpeed: 80 });
    expect(next.isFavorite(b)).toBe(true);
    expect(next.streak()).toBe(1);
  });

  it('ignora datos guardados corruptos', () => {
    localStorage.setItem('guitar.practice', '{"tabs":3,"days":"x"}');
    TestBed.resetTestingModule();
    const next = TestBed.inject(PracticeStore);

    expect(next.favorites()).toEqual([]);
    expect(next.streak()).toBe(0);
  });

  it('descarta registros dañados y campos que no son números', () => {
    localStorage.setItem(
      'guitar.practice',
      '{"tabs":{"catalog:x":null,"catalog:a":{"totalMs":"60000","maxSpeed":90,"favorite":true}}}',
    );
    TestBed.resetTestingModule();
    const next = TestBed.inject(PracticeStore);

    expect(next.favorites()).toEqual(['catalog:a']);
    expect(next.get(a)).toMatchObject({ maxSpeed: 90, totalMs: undefined });
    next.record(a, 5000, 80);
    expect(next.get(a)?.totalMs).toBe(5000);
  });
});
