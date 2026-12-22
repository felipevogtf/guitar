import { describe, expect, it } from 'vitest';
import { TabEntry } from '../models/tab-entry';
import { filterEntries, normalize } from './filter-entries';

const entry = (title: string, category?: string): TabEntry => ({
  id: title,
  title,
  category,
  kind: 'exercise',
  file: 'tabs/x.gp5',
});

const entries = [
  entry('Arpégio Am 5 cuerdas', 'sweep-picking'),
  entry('Cromático 1-2-3-4', 'alternate-picking'),
];

describe('normalize', () => {
  it('quita tildes y pasa a minúsculas', () => {
    expect(normalize('  Arpégio ÁÉ ')).toBe('arpegio ae');
  });
});

describe('filterEntries', () => {
  it('sin búsqueda devuelve todo', () => {
    expect(filterEntries(entries, '  ')).toHaveLength(2);
  });

  it('ignora tildes y mayúsculas', () => {
    expect(filterEntries(entries, 'ARPEGIO').map((e) => e.title)).toEqual(['Arpégio Am 5 cuerdas']);
  });

  it('exige todas las palabras, en cualquier orden', () => {
    expect(filterEntries(entries, 'cuerdas am')).toHaveLength(1);
    expect(filterEntries(entries, 'cuerdas cromatico')).toHaveLength(0);
  });

  it('también busca en la categoría', () => {
    expect(filterEntries(entries, 'sweep').map((e) => e.title)).toEqual(['Arpégio Am 5 cuerdas']);
  });
});
