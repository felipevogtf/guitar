export type TabKind = 'exercise' | 'song';

/** Una tab incluida en la app (archivo en `public/tabs/`). */
export interface TabEntry {
  id: string;
  kind: TabKind;
  title: string;
  /** Tempo leído del archivo Guitar Pro, si lo tiene. */
  bpm?: number;
  /** Id de la carpeta (`sweep-picking`…). Solo en ejercicios. */
  category?: string;
  /** Ruta del archivo relativa a la raíz de la app, ej. `tabs/exercises/legato/trinos.gp5`. */
  file: string;
}

export interface Category {
  id: string;
  label: string;
}

/** Contenido de `catalog.json`, generado por `scripts/generate-catalog.mjs`. */
export interface Catalog {
  categories: Category[];
  entries: TabEntry[];
}

export interface CategoryGroup {
  category: Category;
  entries: TabEntry[];
}
