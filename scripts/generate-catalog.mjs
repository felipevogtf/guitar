// Recorre public/tabs/ y genera public/catalog.json.
//
//   public/tabs/exercises/<categoria>/<archivo>.gp5   → ejercicio de esa categoría (la carpeta ES la categoría)
//   public/tabs/songs/<archivo>.gp5                    → canción (una sola lista)
//   public/categories.json (opcional)                  → { "<carpeta>": { "label": "Nombre", "order": 1 } }
//
// Para agregar contenido solo hay que copiar el archivo en su carpeta: no hay rutas que mantener.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const TABS = join(PUBLIC, 'tabs');
const EXTENSIONS = new Set(['.gp', '.gp3', '.gp4', '.gp5', '.gpx']);

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

/** Archivos de tablatura (no recursivo) de una carpeta, ordenados por nombre. */
function tabFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isFile() && EXTENSIONS.has(extname(item.name).toLowerCase()))
    .map((item) => item.name)
    .sort(collator.compare);
}

function subdirectories(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isDirectory() && !item.name.startsWith('.'))
    .map((item) => item.name)
    .sort(collator.compare);
}

/** `arpegio-am_3-cuerdas.gp5` → "Arpegio am 3 cuerdas". */
function titleFromFile(fileName) {
  const text = fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function labelFromId(id) {
  return titleFromFile(id);
}

/** Id estable a partir de la ruta (sin "/", para poder usarlo como parámetro de la URL). */
function entryId(path) {
  return path.replace(/\.[^.]+$/, '').split('/').join('__');
}

function readCategoryOverrides() {
  const file = join(PUBLIC, 'categories.json');
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    console.warn(`[catalog] No se pudo leer categories.json: ${error.message}`);
    return {};
  }
}

const toPublicPath = (absolute) => relative(PUBLIC, absolute).split(sep).join('/');

const overrides = readCategoryOverrides();
const entries = [];
const usedCategories = new Set();

for (const category of subdirectories(join(TABS, 'exercises'))) {
  for (const fileName of tabFiles(join(TABS, 'exercises', category))) {
    const file = toPublicPath(join(TABS, 'exercises', category, fileName));
    entries.push({
      id: entryId(file.replace(/^tabs\//, '')),
      kind: 'exercise',
      title: titleFromFile(fileName),
      category,
      file,
    });
    usedCategories.add(category);
  }
}

for (const fileName of tabFiles(join(TABS, 'songs'))) {
  const file = toPublicPath(join(TABS, 'songs', fileName));
  entries.push({
    id: entryId(file.replace(/^tabs\//, '')),
    kind: 'song',
    title: titleFromFile(fileName),
    file,
  });
}

// Las categorías con `order` van primero (de menor a mayor); el resto, alfabéticamente.
const categories = [...usedCategories]
  .map((id) => ({
    id,
    label: overrides[id]?.label ?? labelFromId(id),
    order: typeof overrides[id]?.order === 'number' ? overrides[id].order : Infinity,
  }))
  .sort((a, b) => a.order - b.order || collator.compare(a.label, b.label))
  .map(({ id, label }) => ({ id, label }));

writeFileSync(join(PUBLIC, 'catalog.json'), JSON.stringify({ categories, entries }, null, 2) + '\n');

const exercises = entries.filter((entry) => entry.kind === 'exercise').length;
console.log(
  `[catalog] ${exercises} ejercicios en ${categories.length} categorías, ` +
    `${entries.length - exercises} canciones → public/catalog.json`,
);
