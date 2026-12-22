// GitHub Pages no sabe de rutas de SPA: al recargar /exercises responde 404. Con un 404.html idéntico
// al index.html, Pages lo sirve y Angular resuelve la ruta en el navegador.
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const browser = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'guitar', 'browser');
const index = join(browser, 'index.html');

if (!existsSync(index)) {
  console.error(`[spa-fallback] No existe ${index}. ¿Falló el build?`);
  process.exit(1);
}

copyFileSync(index, join(browser, '404.html'));
console.log('[spa-fallback] dist/guitar/browser/404.html creado');
