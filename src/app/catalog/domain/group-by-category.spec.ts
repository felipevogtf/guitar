import { describe, expect, it } from 'vitest';
import { Category, TabEntry } from '../models/tab-entry';
import { groupByCategory, labelFromId } from './group-by-category';

const entry = (id: string, title: string, category?: string): TabEntry => ({
  id,
  title,
  category,
  kind: 'exercise',
  file: `tabs/${id}.gp5`,
});

const categories: Category[] = [
  { id: 'sweep-picking', label: 'Sweep picking' },
  { id: 'legato', label: 'Legato' },
];

describe('groupByCategory', () => {
  it('respeta el orden de las categorías y ordena los ejercicios por título', () => {
    const groups = groupByCategory(
      [
        entry('1', 'Trino 10', 'legato'),
        entry('2', 'Arpegio', 'sweep-picking'),
        entry('3', 'Trino 2', 'legato'),
      ],
      categories,
    );

    expect(groups.map((g) => g.category.id)).toEqual(['sweep-picking', 'legato']);
    expect(groups[1].entries.map((e) => e.title)).toEqual(['Trino 2', 'Trino 10']);
  });

  it('omite las categorías sin ejercicios', () => {
    const groups = groupByCategory([entry('1', 'Arpegio', 'sweep-picking')], categories);
    expect(groups.map((g) => g.category.id)).toEqual(['sweep-picking']);
  });

  it('manda al final las categorías desconocidas, con nombre derivado de la carpeta', () => {
    const groups = groupByCategory(
      [entry('1', 'A', 'tapping'), entry('2', 'B', 'legato'), entry('3', 'C', 'economy-picking')],
      categories,
    );

    expect(groups.map((g) => g.category)).toEqual([
      { id: 'legato', label: 'Legato' },
      { id: 'economy-picking', label: 'Economy picking' },
      { id: 'tapping', label: 'Tapping' },
    ]);
  });
});

describe('labelFromId', () => {
  it('convierte guiones en espacios y pone mayúscula inicial', () => {
    expect(labelFromId('alternate-picking')).toBe('Alternate picking');
    expect(labelFromId('hybrid_picking')).toBe('Hybrid picking');
  });
});
