/** Formatos de Guitar Pro que lee alphaTab. */
export const SUPPORTED_EXTENSIONS = ['gp', 'gp3', 'gp4', 'gp5', 'gpx'] as const;

/** Atributo `accept` del selector de archivos. */
export const ACCEPT = SUPPORTED_EXTENSIONS.map((ext) => `.${ext}`).join(',');

/** Límite por archivo: una tab de Guitar Pro pesa kilobytes; esto frena archivos equivocados. */
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

export function isSupportedTab(fileName: string): boolean {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
  return fileName.includes('.') && (SUPPORTED_EXTENSIONS as readonly string[]).includes(extension);
}

/** `Arpegio Am.gp5` → `Arpegio Am`. */
export function titleFromFileName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '').trim() || fileName;
}
