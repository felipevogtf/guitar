import { TabEntry } from '../models/tab-entry';

/** Minúsculas y sin tildes, para que "arpegio" encuentre "Arpégio". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Entradas cuyo título (o categoría) contiene todas las palabras de la búsqueda. */
export function filterEntries(entries: readonly TabEntry[], query: string): TabEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...entries];

  return entries.filter((entry) => {
    const haystack = normalize(`${entry.title} ${entry.category ?? ''}`);
    return words.every((word) => haystack.includes(word));
  });
}
