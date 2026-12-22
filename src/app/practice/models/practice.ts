/** Lo que se recuerda de una tab: cuándo se tocó, cuánto y a qué velocidad máxima. */
export interface PracticeRecord {
  /** Marca de tiempo (ms) de la última vez que se tocó. */
  lastPlayedAt?: number;
  /** Tiempo total tocando (ms). */
  totalMs?: number;
  /** Velocidad más alta usada, en %. */
  maxSpeed?: number;
  /** Velocidad con que terminó la última práctica, en %: es la que se ofrece retomar. */
  lastSpeed?: number;
  favorite?: boolean;
}

export interface PracticeData {
  /** Por clave de tab (`catalog:<id>` / `local:<id>`). */
  tabs: Record<string, PracticeRecord>;
  /** Días con práctica (`YYYY-MM-DD`, hora local), sin repetir y en orden. */
  days: string[];
}
