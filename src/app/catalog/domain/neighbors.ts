import { TabEntry } from '../models/tab-entry';

/**
 * Tabs vecinas de `id` dentro de `entries` (ya en el orden que ve el usuario), limitadas a su mismo
 * tipo y, en los ejercicios, a su misma categoría.
 */
export function neighbors(
  entries: readonly TabEntry[],
  id: string,
): { prev?: TabEntry; next?: TabEntry } {
  const current = entries.find((entry) => entry.id === id);
  if (!current) return {};
  const group = entries.filter(
    (entry) => entry.kind === current.kind && entry.category === current.category,
  );
  const index = group.indexOf(current);
  return { prev: group[index - 1], next: group[index + 1] };
}
