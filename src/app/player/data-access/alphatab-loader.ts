export type AlphaTabLib = typeof import('@coderline/alphatab');

let pending: Promise<AlphaTabLib> | undefined;

/**
 * Carga alphaTab como script clásico desde `alphatab/alphaTab.min.js` (copiado de node_modules por
 * angular.json). No se empaqueta porque alphaTab crea sus workers y el worklet de audio a partir de
 * la URL de su propio script, y un bundler la rompe. Se carga una sola vez por sesión.
 */
export function loadAlphaTab(baseUri: string): Promise<AlphaTabLib> {
  const existing = (globalThis as { alphaTab?: AlphaTabLib }).alphaTab;
  if (existing) return Promise.resolve(existing);

  pending ??= new Promise<AlphaTabLib>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl(baseUri);
    script.async = true;
    script.onload = () => {
      const lib = (globalThis as { alphaTab?: AlphaTabLib }).alphaTab;
      if (lib) resolve(lib);
      else reject(new Error('alphaTab se cargó pero no está disponible'));
    };
    script.onerror = () => {
      pending = undefined;
      reject(new Error('No se pudo cargar el motor de tablaturas (alphaTab)'));
    };
    document.head.appendChild(script);
  });
  return pending;
}

export function scriptUrl(baseUri: string): string {
  return new URL('alphatab/alphaTab.min.js', baseUri).href;
}
