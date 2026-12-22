import { describe, expect, it } from 'vitest';
import { TabEntry, TabKind } from '../models/tab-entry';
import { neighbors } from './neighbors';

const entry = (id: string, kind: TabKind, category?: string): TabEntry => ({
  id,
  kind,
  title: id,
  category,
  file: `tabs/${id}.gp5`,
});

const entries = [
  entry('a1', 'exercise', 'legato'),
  entry('b1', 'exercise', 'sweep'),
  entry('a2', 'exercise', 'legato'),
  entry('a3', 'exercise', 'legato'),
];

describe('neighbors', () => {
  it('devuelve anterior y siguiente dentro de la misma categoría', () => {
    const result = neighbors(entries, 'a2');
    expect(result.prev?.id).toBe('a1');
    expect(result.next?.id).toBe('a3');
  });

  it('no tiene anterior en la primera ni siguiente en la última', () => {
    expect(neighbors(entries, 'a1').prev).toBeUndefined();
    expect(neighbors(entries, 'a3').next).toBeUndefined();
  });

  it('no mezcla tipos', () => {
    const mixed = [entry('s1', 'song'), entry('e1', 'exercise'), entry('s2', 'song')];
    expect(neighbors(mixed, 's1').next?.id).toBe('s2');
  });

  it('devuelve vacío si el id no existe', () => {
    expect(neighbors(entries, 'zzz')).toEqual({});
  });
});
