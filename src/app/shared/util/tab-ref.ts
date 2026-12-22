/** De dónde sale una tab: el catálogo incluido en la app o los archivos subidos por el usuario. */
export type TabSource = 'catalog' | 'local';

export interface TabRef {
  source: TabSource;
  id: string;
}

export function isTabSource(value: unknown): value is TabSource {
  return value === 'catalog' || value === 'local';
}

/** Ruta del reproductor para una tab. */
export function playerLink(ref: TabRef): string[] {
  return ['/play', ref.source, ref.id];
}
