/** Tab subida por el usuario. Vive solo en IndexedDB del navegador, nunca se envía a un servidor. */
export interface LocalTab {
  id: string;
  /** Nombre para mostrar (el del archivo sin extensión). */
  name: string;
  addedAt: number;
  /** Contenido completo del archivo Guitar Pro. */
  data: ArrayBuffer;
}

/** Lo necesario para listar una tab sin cargar su contenido en memoria. */
export type LocalTabMeta = Pick<LocalTab, 'id' | 'name' | 'addedAt'> & { size: number };
