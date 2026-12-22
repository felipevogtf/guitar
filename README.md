# Guitar

Plataforma para practicar guitarra a diario reproduciendo tablaturas de Guitar Pro. Angular 21 (zoneless, signals,
standalone) y [alphaTab](https://www.alphatab.net). Es **solo frontend**: las tabs que subes se guardan en tu
navegador (IndexedDB) y nunca se envían a un servidor.

El plan y las decisiones están en [PLAN.md](PLAN.md).

## Secciones

- **Ejercicios**: tabs agrupadas por categoría (sweep picking, alternate picking…).
- **Canciones**: una sola lista.
- **Mis tabs**: sube tus `.gp`, `.gp3`, `.gp4`, `.gp5` o `.gpx` y tócalos.
- **Reproductor**: velocidad (−/+ de 5 % y atajos 50/75/90/100), loop, metrónomo, cuenta previa, volumen y
  selección de pistas. Atajos: `Espacio` reproduce/pausa, `←` / `→` cambian el tempo de 1 en 1 bpm, `↑` / `↓` el volumen, `M` silencia, `-` / `+` la velocidad de 5 en 5 %, `L` el loop.

## Desarrollo

```bash
npm install
npm start          # http://localhost:4200 (genera el catálogo antes de arrancar)
npm test           # Vitest
npm run lint
npm run format
```

## Agregar ejercicios y canciones

La estructura de carpetas es la fuente de verdad: copia el archivo y listo, no hay rutas que mantener.

```
public/tabs/
├── exercises/
│   ├── sweep-picking/arpegio-am-5-cuerdas.gp5     # la carpeta es la categoría
│   ├── alternate-picking/cromatico-1-2-3-4.gp5
│   └── legato/trinos.gp5                           # una carpeta nueva = una categoría nueva
└── songs/
    └── mi-cancion.gp5
```

`npm run catalog` (se ejecuta solo antes de `start` y `build`) genera `public/catalog.json`. El título y el tempo
(se muestra como "100 bpm") se leen del propio archivo Guitar Pro; el título solo si no se repite en su carpeta. Si
el archivo no tiene título útil (o no se puede leer), se usa el nombre del archivo (`arpegio-am-5-cuerdas` →
"Arpegio am 5 cuerdas").

Para darle nombre y orden a las categorías, crea `public/categories.json` (opcional):

```json
{
  "alternate-picking": { "label": "Alternate picking", "order": 1 },
  "sweep-picking": { "label": "Sweep picking", "order": 2 }
}
```

Las categorías sin entrada van al final, en orden alfabético y con el nombre de la carpeta.

Los ejercicios que vienen en `public/tabs/exercises/` son ejemplos: bórralos cuando quieras.

> GitHub Pages es público: no subas al repo canciones con derechos de autor. Esas se cargan desde **Mis tabs**.

## Estructura

```
src/app/
  core/        shell, sidebar, registro de módulos del menú, acceso a localStorage
  shared/      kit de UI reutilizable, utilidades
  catalog/     Ejercicios y Canciones
  my-tabs/     tabs subidas por el usuario (IndexedDB)
  player/      reproductor (alphaTab)
```

Cada módulo tiene `pages/`, `components/`, `data-access/` (api, stores, repositorios), `domain/` (lógica pura con tests)
y `models/`. Imports con alias por módulo (`@core/*`, `@shared/*`, `@catalog/*`, `@my-tabs/*`, `@player/*`);
un módulo solo importa a otro por su `index.ts` (lo hace cumplir ESLint). Para sumar un módulo: carpeta
en `src/app/`, su alias en `tsconfig.json`, sus rutas lazy y un `*.nav.ts` registrado en `app.config.ts`.

alphaTab no se empaqueta: `npm run assets` genera el catálogo y copia su script a `public/alphatab/` con un pequeño parche de maquetación (`scripts/prepare-alphatab.mjs`: evita que marcadores como "Verse I" y las indicaciones P.M./vibrato se monten unos sobre otros); `angular.json` copia además la fuente y el soundfont, y el reproductor lo
carga como script clásico.

## Despliegue en GitHub Pages

1. Sube el repo a GitHub (el nombre del repo define la URL: `https://<usuario>.github.io/<repo>/`).
2. *Settings → Pages → Source: GitHub Actions*.
3. Cada push a `main` ejecuta `.github/workflows/deploy.yml`: lint, tests, build con el base href del repo y publicación.

Build local equivalente: `npm run build:pages` (base `/guitar/`) → `dist/guitar/browser`.
