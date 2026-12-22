// Copia el script de alphaTab a public/alphatab/ aplicándole un pequeño parche de maquetación.
//
// Problema: alphaTab reparte las indicaciones sobre la tab (P.M., Let Ring, vibrato, marcadores como
// "Verse I"…) en filas, y deja que dos compartan fila cuando una termina en el mismo pulso donde empieza
// la otra. Pero un marcador o una onda de vibrato son más anchos que ese pulso y se montan sobre el P.M.
//
// Parche (sobre el código minificado, que se distribuye con licencia MPL-2.0; este script es la fuente
// de la modificación):
//   1. Una indicación no comparte fila con otra que termina en su mismo pulso.
//   2. Los marcadores de sección tienen siempre una fila propia.
//
// Si una versión nueva de alphaTab cambia ese código, el parche no se aplica: se avisa y se copia el
// script original (la app sigue funcionando, solo vuelven a montarse las indicaciones).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'node_modules', '@coderline', 'alphatab', 'dist', 'alphaTab.min.js');
const TARGET = join(ROOT, 'public', 'alphatab', 'alphaTab.min.js');

const patches = [
  {
    name: 'las indicaciones no comparten fila si se tocan en un pulso',
    pattern: /this\.shared\.lastBeat===([\w$]+)\.firstBeat\|\|/,
    replacement: '$1.firstBeat===null||',
  },
  {
    name: 'los marcadores de sección tienen fila propia',
    pattern: /(get notationElement\(\)\{return [\w$]+\.EffectMarker\}get hideOnMultiTrack\(\)\{return!0\}get canShareBand\(\)\{return)!0/,
    replacement: '$1!1',
  },
];

let code = readFileSync(SOURCE, 'utf8');
let applied = 0;

for (const { name, pattern, replacement } of patches) {
  if (pattern.test(code)) {
    code = code.replace(pattern, replacement);
    applied++;
  } else {
    console.warn(`[alphatab] No se pudo aplicar el parche "${name}" (¿cambió la versión de alphaTab?)`);
  }
}

mkdirSync(dirname(TARGET), { recursive: true });
writeFileSync(TARGET, code);
console.log(`[alphatab] ${applied}/${patches.length} parches aplicados → public/alphatab/alphaTab.min.js`);

// En CI no se publica sin el parche: obliga a revisarlo al actualizar alphaTab.
if (process.env.CI && applied < patches.length) process.exit(1);
