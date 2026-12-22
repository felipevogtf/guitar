# Guitar Practice — Plan

Plataforma personal para practicar guitarra a diario reproduciendo tablaturas (Guitar Pro).
Parte del prototipo `C:\Users\felip\guitar-exercises\index.html` (alphaTab + .gp5) y lo convierte en una app Angular 21
con el mismo estilo y estructura que `workbench-app` y `minimalist-portfolio`.

## 1. Alcance

| Sección | Qué contiene |
|---|---|
| **Ejercicios** | Tabs agrupadas por categoría (sweep picking, alternate picking, legato, tapping…). |
| **Canciones** | Tabs de canciones, en **una sola lista** (sin agrupar por artista). |
| **Mis tabs** | El usuario sube sus propios archivos y los reproduce. **Solo local**: nunca se envían a un servidor. |
| **Reproductor** | Pantalla común a las tres secciones. |

### ¿Backend?

**No. Es 100 % frontend** (SPA estática). Razones:

- alphaTab parsea, dibuja y sintetiza audio en el navegador.
- Las tabs subidas se guardan en **IndexedDB**; las preferencias y el progreso en **localStorage**.
- El contenido incluido (ejercicios/canciones) son archivos en `public/tabs/`; un script genera `catalog.json` a partir de las carpetas (ver §6).
- Se publica en **GitHub Pages** (hosting estático, ver §8).

NestJS solo se añadiría si algún día se quieren cuentas, sincronización entre dispositivos o compartir tabs.
La arquitectura deja ese cambio aislado en la capa `data-access` (ver §6).

> **Derechos de autor:** GitHub Pages es público: las canciones comerciales no deben ir en el repo. En el catálogo público
> van solo ejercicios propios; las canciones de terceros se cargan por *Mis tabs* (local).

## 2. Funcionalidades

### MVP (v1)
- Menú lateral: Ejercicios · Canciones · Mis tabs.
- Catálogo por categorías, con búsqueda por texto.
- Reproductor: play/pausa, barra de progreso, velocidad (presets 50/75/90/100 % + paso fino), loop, metrónomo,
  cuenta previa, volumen. (Todo lo que ya tiene el prototipo.)
- Subir .gp3/.gp4/.gp5/.gpx/.gp (arrastrar y soltar o selector), listar y eliminar. Guardado en IndexedDB.
- Responsive (móvil primero, el sidebar es *drawer* en pantallas pequeñas).

### v2 (hecho)
- **Selector de pista** (pastillas: clic para ver, botón de volumen para silenciar).

> Se probaron y se quitaron el loop por compases y el entrenador de velocidad: el reproductor queda
> como el prototipo (velocidad, loop, metrónomo, cuenta previa y volumen).

### Fuera de alcance (por ahora)
- Exportar / importar respaldo, afinador, modo zurdo y PWA offline.

## 3. Stack y buenas prácticas

- **Angular 21**, zoneless (por defecto en v21, sin `zone.js`), **standalone** (sin NgModules).
- **Signals** para todo el estado: `signal`, `computed`, `effect` (con moderación), `input()`, `output()`,
  `input.required()`, `toSignal`. Nada de `@Input()/@Output()` ni `BehaviorSubject` para estado.
- `ChangeDetectionStrategy.OnPush` en todos los componentes.
- Control flow nuevo (`@if`, `@for` con `track`, `@switch`), nunca `*ngIf/*ngFor`.
- `inject()` en vez de constructor injection; `host: {}` en vez de `@HostBinding/@HostListener`.
- Rutas **lazy** por módulo (`loadChildren` / `loadComponent`), `withComponentInputBinding()`, `withViewTransitions()`.
- Estado en **stores** (`@Injectable` con signals), efectos secundarios (IndexedDB, alphaTab) fuera de los componentes.
- Lógica pura en `domain/` con tests unitarios (Vitest).
- **TypeScript estricto** y `strictTemplates`.
- ESLint (`angular-eslint`) + Prettier (`printWidth: 100`, `singleQuote`), igual que workbench.
- Tests con **Vitest** (`ng test`), como workbench.
- Dependencias previstas: `@coderline/alphatab`, `@angular/cdk` (diálogos/menús), `@fontsource-variable/figtree`,
  `idb-keyval` (IndexedDB mínimo). Nada más.

## 4. Diseño (mismo lenguaje que workbench y minimalist-portfolio)

Se copian los tokens de `workbench-app/src/styles/` para que las apps de la suite se vean iguales.

| Token | Valor |
|---|---|
| `--primary` | `#141414` |
| `--text-color` | `#666666` |
| `--background` | `#fbfbfb` |
| `--border` | `#3333333f` |
| `--border-radius` / `--radius-sm` | `24px` / `12px` |
| Acentos | `--success #06d6a0` · `--danger #ef476f` · `--warning #ffc43d` |
| Espaciado | `--space-1…7` = 4, 8, 12, 16, 24, 32, 48 px |
| Tipografía | **Figtree Variable** (`@fontsource-variable/figtree`) |
| Layout | `--sidebar-width: 250px`, `--content-max-width: 1200px`, `--touch-target: 44px` |

Principios: minimalista, claro, bordes finos y muy redondeados, sombras casi nulas, foco visible
(`--focus-ring`), áreas táctiles ≥ 44 px, tamaños fluidos con `clamp()`.

**Cambio respecto al prototipo:** el prototipo usa tema oscuro; la app nuevo usa el tema claro de la suite.
alphaTab se configura con colores de score oscuros sobre fondo claro (`display.resources`) leídos de los tokens CSS.

Los estilos globales viven en `src/styles/` (`_tokens`, `_normalize`, `_base`, `_forms`, `_utilities`, `_cdk`),
importados desde `styles.scss`. Cada componente tiene su `.scss` con tokens, sin colores hardcodeados.

## 5. Estructura de carpetas

Misma organización que `workbench-app`: **módulos por funcionalidad** (`core`, `shared` + una carpeta por feature),
cada uno con las mismas subcarpetas, y aliases `@core/*`, `@shared/*`, `@catalog/*`, `@my-tabs/*`, `@player/*`, `@practice/*`.

```
guitar/                              # raíz del repo = raíz del proyecto Angular (sin subcarpeta)
├── angular.json · package.json · tsconfig.json · eslint.config.js · .prettierrc
├── .github/workflows/deploy.yml     # lint + tests + build + despliegue a GitHub Pages
├── scripts/
│   ├── generate-catalog.mjs         # recorre public/tabs/ y escribe public/catalog.json
│   └── spa-fallback.mjs             # copia index.html a 404.html tras el build
├── public/
│   ├── tabs/
│   │   ├── exercises/<categoria>/*.gp5   # la carpeta ES la categoría (.gp, .gp3, .gp4, .gp5, .gpx)
│   │   └── songs/*.gp5                   # una sola lista
│   ├── categories.json              # opcional: nombre y orden de cada categoría
│   ├── catalog.json                 # GENERADO (no se edita a mano ni se versiona)
│   └── textures/ · favicon.svg
├── src/
│   ├── styles/                      # _tokens, _normalize, _base, _forms, _utilities, _cdk, _alphatab
│   ├── styles.scss
│   ├── main.ts
│   └── app/
│       ├── app.ts · app.config.ts · app.routes.ts
│       ├── core/
│       │   ├── layout/{shell,sidebar}/
│       │   ├── navigation/nav-item.ts        # NAV_ITEMS + provideNavItem (igual que workbench)
│       │   ├── storage/local-storage.ts      # readJson / writeJson con try/catch
│       │   └── pages/not-found-page/
│       ├── shared/
│       │   ├── ui/                  # kit reutilizable (ver tabla abajo)
│       │   └── util/{error-message,tab-ref}.ts
│       ├── catalog/                 # Ejercicios y Canciones (misma feature, dos vistas)
│       │   ├── catalog.nav.ts · exercises.routes.ts · songs.routes.ts · index.ts
│       │   ├── models/tab-entry.ts           # TabEntry, Category
│       │   ├── data-access/{catalog.api.ts,catalog.store.ts}
│       │   ├── domain/{group-by-category.ts,filter-entries.ts}   # + .spec.ts
│       │   ├── components/{category-section,tab-list-item}/
│       │   └── pages/{exercises-page,songs-page}/
│       ├── my-tabs/                 # Subida local (IndexedDB)
│       │   ├── my-tabs.nav.ts · my-tabs.routes.ts · index.ts
│       │   ├── models/local-tab.ts
│       │   ├── data-access/{local-tabs.repository.ts,local-tabs.store.ts}
│       │   ├── domain/file-name.ts           # extensiones válidas, título   # + .spec.ts
│       │   ├── components/local-tab-item/
│       │   └── pages/my-tabs-page/
│       ├── player/                  # Reproductor (alphaTab)
│       │   ├── player.routes.ts
│       │   ├── models/player.ts
│       │   ├── data-access/{alphatab-loader.ts,alphatab.service.ts,player.store.ts,tab-source.resolver.ts}
│       │   ├── domain/{speed,format-time}.ts       # + .spec.ts
│       │   ├── components/{score-view,progress-bar,transport-bar,speed-control,
│       │   │               practice-toggles,play-button,volume-control,track-picker}/
│       │   └── pages/player-page/
│       └── practice/                # Práctica: favoritos, tiempo, velocidad máxima y racha (localStorage)
│           ├── index.ts             # PracticeStore, practiceKey, providePracticeStatus (racha en el sidebar)
│           ├── models/practice.ts
│           ├── data-access/practice.store.ts     # + .spec.ts
│           └── domain/{practice-key,streak,format-ago}.ts   # + .spec.ts
```

Convenciones (las de workbench):

- Un componente = una carpeta con `.ts`, `.html`, `.scss`, `.spec.ts` (los muy pequeños pueden usar `template`/`styles` inline).
- Selectores `app-*`; atributos para primitivas nativas (`button[app-button]`).
- Un módulo **solo** importa a otro por su `index.ts` (regla ESLint `no-restricted-imports`, como en workbench).
  `catalog` y `my-tabs` abren el reproductor mediante rutas, no importando componentes.
- Cada módulo registra su entrada de menú con `provideNavItem(...)` en `app.config.ts`; el sidebar no conoce a los módulos.
- Los *stores* no tocan el DOM; los componentes no hacen I/O.
- `*.api.ts` aísla el origen de datos (hoy `fetch` de `catalog.json`; mañana HTTP a NestJS si hiciera falta).

### Componentes reutilizables (`shared/ui`)

Se **copian de workbench** (ya tienen el estilo correcto) y se adaptan solo si hace falta. Los que necesita esta app:

| Componente | Uso aquí |
|---|---|
| `button`, `icon-button` | Acciones, controles del reproductor |
| `icon` (+ `icons.ts`) | Iconos; se añadieron pause, repeat, metronome, upload, music, star, volume, flame, skip-back, minus |
| `page-header` | Título + acciones de cada página |
| `segmented-control` | Atajos de velocidad (50/75/90/100) |
| `text-input`, `select`, `form-field` | Búsqueda |
| `empty-state`, `skeleton`, `spinner` | Estados vacío y de carga |
| `dialog`, `confirm-dialog`, `menu` | Confirmar el borrado de una tab |
| `toast`, `alert`, `tag`, `badge`, `chip-picker` | Avisos de error y estados |

Nuevos, genéricos y reutilizables (también viven en `shared/ui`): `slider` (volumen y progreso), `file-dropzone`,
`toggle-button` y `list-row` (fila de lista con enlace y acciones).

## 6. Datos

```ts
// catalog/models/tab-entry.ts
export type TabKind = 'exercise' | 'song';

export interface TabEntry {
  id: string;
  kind: TabKind;
  title: string;
  category?: string;      // id de la carpeta ('sweep-picking'…); solo ejercicios
  file: string;           // ruta relativa en public/tabs/
  bpm?: number;
  difficulty?: 1 | 2 | 3;
}

// my-tabs/models/local-tab.ts
export interface LocalTab {
  id: string;             // uuid
  name: string;
  addedAt: number;
  data: ArrayBuffer;      // archivo completo, en IndexedDB
}
```

- `localStorage` `guitar.practice` (módulo `practice`): `{ tabs: Record<"catalog:<id>" | "local:<id>", { lastPlayedAt?, totalMs?, maxSpeed?, lastSpeed?, favorite? }>, days: string[] }`;
  `days` son los días locales (`YYYY-MM-DD`) con práctica, hasta 400, y de ahí sale la racha. Todo queda en el navegador.
- `public/catalog.json` (generado): `{ categories: [{ id, label }], entries: TabEntry[] }`.

### Cómo se agrupan los ejercicios (sin mantener rutas a mano)

**La estructura de carpetas es la fuente de verdad.** Para agregar un ejercicio solo copias el archivo:

```
public/tabs/exercises/
├── sweep-picking/
│   ├── arpegio-am-3-cuerdas.gp5
│   └── arpegio-em-5-cuerdas.gp5
├── alternate-picking/
│   └── escala-cromatica.gp5
└── legato/
    └── trinos-1-2-3-4.gp5
public/tabs/songs/
└── mi-cancion.gp5
```

`npm run catalog` (`scripts/generate-catalog.mjs`) recorre `public/tabs/` y genera `catalog.json`:

- Carpeta de `exercises/` → categoría nueva (aparece sola, sin tocar código).
- Nombre del archivo → título (`arpegio-am-3-cuerdas` → "Arpegio am 3 cuerdas").
- Se ejecuta automáticamente antes de `start` y `build` (`prestart` / `prebuild`).
- `categories.json` es **opcional** y solo para pulir: `{ "sweep-picking": { "label": "Sweep picking", "order": 1 } }`.
  Si una categoría no figura, se muestra con el nombre de la carpeta, al final y en orden alfabético.
- Sin base de datos ni lista de rutas que mantener. Si más adelante quieres BPM o dificultad por ejercicio, se puede
  leer del propio .gp5 (tempo) o añadir un `<archivo>.json` al lado.
- localStorage: `guitar.player-prefs`, `guitar.sidebar.open-groups`.
- IndexedDB: store `local-tabs`. Todo acceso envuelto en `try/catch` (modo privado, cuota llena).

### Rutas

| Ruta | Página |
|---|---|
| `/exercises` | Lista por categoría |
| `/songs` | Lista de canciones |
| `/my-tabs` | Subida y lista local |
| `/play/:source/:id` | Reproductor (`source` = `catalog` \| `local`) |

El reproductor usa `data: { immersive: true }` como el tablero en workbench: ancho completo y menú como panel flotante.

## 7. Reproductor (alphaTab)

- `AlphaTabService` (provisto **por página**, no global) encapsula `AlphaTabApi`: crea la instancia, expone el estado como
  signals (`ready`, `playing`, `currentTime`, `tracks`, `finishCount`…) y comandos (`playPause`, `setSpeed`, `setPlaybackRange`…).
  El resto de la app **nunca** importa alphaTab directamente (solo `import type` dentro del servicio).
- alphaTab **no se empaqueta**: se carga como script clásico desde `alphatab/alphaTab.min.js` (`alphatab-loader.ts`).
  Crea sus workers y el worklet de audio a partir de la URL de su propio script y un bundler la rompe.
  `scripts/prepare-alphatab.mjs` copia el script (con un parche de maquetación para que las indicaciones no se monten) a `public/alphatab/` y `angular.json` copia la fuente Bravura y el soundfont desde `node_modules` (nada de CDN).
  alphaTab va con versión exacta en `package.json`: en CI (`CI=1`) el script falla si algún parche no se aplica, así que actualizarlo es un cambio deliberado.
- `ScoreView` solo aporta el contenedor del DOM; `PlayerStore` guarda velocidad, loop, metrónomo, volumen y estado de
  pistas con signals.
- Preferencias persistidas (`guitar.player-prefs`): volumen, metrónomo y cuenta previa.
  La velocidad y el loop siempre arrancan en 100 % y apagado.
- Los eventos de alphaTab corren fuera de Angular; al estar zoneless, basta con escribir en signals.
- Limpieza: `destroy()` al salir de la página (`DestroyRef`).
- Atajos: espacio = reproducir/pausar, ←/→ = tempo de 1 en 1 bpm, ↑/↓ = volumen, M = silencio, `-` / `+` = velocidad (5 %), `L` = loop. Valen aunque el foco esté en un botón.

## 8. Plan de implementación

1. **Base del proyecto** — `ng new guitar --directory .` (Angular 21, SCSS, zoneless; se crea **en la raíz**, no en una subcarpeta), aliases, ESLint/Prettier/Vitest,
   `.editorconfig`, `styles/` copiado de workbench, fuente Figtree.
2. **Kit UI** — copiar los componentes de `shared/ui` listados y sus iconos.
3. **Shell y navegación** — `core/layout/{shell,sidebar}`, `nav-item.ts`, página 404, rutas lazy vacías.
4. **Reproductor** — `AlphaTabService`, `PlayerPage`, controles del MVP; probar con un .gp5 de `public/tabs/`.
5. **Catálogo** — `generate-catalog.mjs`, `CatalogStore`, páginas Ejercicios y Canciones, navegación al reproductor.
6. **Mis tabs** — repositorio IndexedDB, dropzone, lista, borrar, abrir en el reproductor.
7. **Pulido del MVP** — estados vacío/carga/error, accesibilidad (foco, `aria-*`, teclado: espacio = play), responsive.
8. **v2** — selector de pista.
9. **Despliegue en GitHub Pages** — ver abajo.

### Despliegue en GitHub Pages

Un repo de proyecto se sirve en `https://<usuario>.github.io/<repo>/`, así que:

- Compilar con `ng build --base-href /<repo>/` (alphaTab, `catalog.json` y los .gp5 se piden con rutas **relativas** a esa base,
  nunca con `/ruta` absoluta).
- Una SPA da 404 al recargar `/exercises`: se copia `index.html` a `404.html` tras el build (paso en el workflow).
- Workflow `.github/workflows/deploy.yml`: `npm ci` → `npm run lint` → `npm test` → build (el base href sale del nombre del repo) →
  `actions/upload-pages-artifact` → `actions/deploy-pages`, al hacer push a `main`. En el repo: *Settings → Pages → Source: GitHub Actions*.
- Local: `npm run build:pages` genera `dist/guitar/browser` con base `/guitar/` (cambiar en `package.json` si el repo se llama distinto).
- El soundfont y las fuentes de alphaTab se sirven desde la propia app (no hay CDN).

## 9. Criterios de calidad

- `npm run lint` y `npm test` sin errores; tests para todo lo de `domain/` y los stores.
- Ningún `any`, ningún `@Input/@Output`, ningún NgModule, ningún `*ngIf/*ngFor`.
- Sin colores ni espaciados hardcodeados: solo tokens.
- Un archivo .gp5 subido nunca sale del navegador (sin llamadas de red al subir).
- Sin dependencias de CDN: fuentes, soundfont y alphaTab salen de la propia app (el modo offline completo con PWA queda fuera de alcance).

## 10. Decisiones tomadas

- Canciones: **una sola lista**.
- Ejercicios: agrupados por **carpeta**; el catálogo se genera con un script (§6).
- Hosting: **GitHub Pages**.
- Nombre de la app y del repo: **guitar**.
- Ubicación: `E:\Felipe Vogt\Proyectos\Personal\guitar`; el proyecto Angular va **en esa carpeta**, sin subcarpeta.
- v3 (respaldo exportable, afinador, PWA…): **fuera por ahora**.

## 11. Estado

MVP y v2 implementados y verificados: lint, 78 tests y build de producción pasan, y se probó en un navegador real
(carga de tab, audio, velocidad, loop, subida local, recarga directa de rutas, build bajo `/guitar/`).
Pendiente: subir el repo a GitHub y activar Pages (*Settings → Pages → Source: GitHub Actions*).
