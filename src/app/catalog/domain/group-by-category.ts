import { Category, CategoryGroup, TabEntry } from '../models/tab-entry';

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

/** `legato-trinos` → "Legato trinos" (cuando una categoría no tiene nombre en `categories.json`). */
export function labelFromId(id: string): string {
  const text = id.replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Agrupa por categoría respetando el orden de `categories` (que ya viene ordenado). Las entradas
 * con una categoría desconocida van al final, ordenadas por id. Los grupos vacíos se omiten.
 */
export function groupByCategory(
  entries: readonly TabEntry[],
  categories: readonly Category[],
): CategoryGroup[] {
  const known = new Set(categories.map((category) => category.id));
  const buckets = new Map<string, TabEntry[]>();

  for (const entry of entries) {
    const id = entry.category ?? '';
    const bucket = buckets.get(id);
    if (bucket) bucket.push(entry);
    else buckets.set(id, [entry]);
  }

  const ordered: Category[] = [
    ...categories.filter((category) => buckets.has(category.id)),
    ...[...buckets.keys()]
      .filter((id) => !known.has(id))
      .sort(collator.compare)
      .map((id) => ({ id, label: labelFromId(id || 'sin categoría') })),
  ];

  return ordered.map((category) => ({
    category,
    entries: [...(buckets.get(category.id) ?? [])].sort((a, b) =>
      collator.compare(a.title, b.title),
    ),
  }));
}
