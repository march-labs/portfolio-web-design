# Skill `diseno-web` y Marès v3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax. Por `CLAUDE.md`, Codex escribe el código y Claude escribe la skill, revisa y hace los commits.

**Goal:** Crear la skill de diseño con tests que la respalden y aplicarla a Marès.

**Architecture:** Los tests recorren una lista de webs revisadas (`reviewed`), que empieza con `mares` y crece en cada tanda. Marès añade tres scripts pequeños y conserva los actuales.

**Tech Stack:** Astro 7, TypeScript, CSS, Vitest, Playwright. Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-12-28-mejora-webs-y-skill-design.md`

## Global Constraints
- Reglas duras de `AGENTS.md`. Única excepción: `clip-path` en la escena de mediodía.
- Colores: `--cal:#EEEAE3`, `--mares:#DCC7A1`, `--badia:#0E2A38`, `--carbon:#1A1A18`.
- Curva `cubic-bezier(.23,1,.32,1)`; pulsación `scale(.97)` en 160 ms.
- Sin scroll horizontal a 320, 375 y 1440 px.
- Hecho = `npm test && npx tsc --noEmit && npm run build && npm run e2e`.

## Review Focus
- Volver atrás desde una ficha abierta por enlace directo: no hay foto de origen y no debe fallar (Tarea 3).
- `?barrio=` desconocido: el selector queda vacío (Tarea 4).
- Sin JavaScript: las tres escenas y sus fotos se ven (Tarea 2).
- Pulsar rápido dos tarjetas: ningún `view-transition-name` duplicado (Tarea 3).
- Barra de visita a 375 px: no tapa el formulario ni el pie (Tarea 4).

### Task 0: Referencias
- [ ] Leer lo nuevo de `agent-hub/ideas/reels/`, anotar por imagen qué tomar y qué no, y ajustar la spec si cambia la dirección.

### Task 1: Skill y tests de diseño
**Files:** Create `.claude/skills/diseno-web/SKILL.md` (Claude), `tests/reviewed-sites.ts`, `tests/unit/design-rules.test.ts`, `tests/e2e/design-rules.spec.ts` (Codex). Modify `CLAUDE.md` (enlace a la skill).

**Interfaces:** Produces `export const reviewed: { name: string; paths: string[] }[]`; `mares` con `mares/`, `mares/propiedades/`, `mares/propiedades/villa-de-la-cornisa/`, `mares/vender/`, `mares/estudio/`.

- [ ] Escribir la skill con las 7 secciones de la spec, en menos de 200 líneas.
- [ ] Test unitario por web, sobre todo su CSS: `expect(css).not.toMatch(/transition:\s*all\b/)`, `not.toMatch(/\bease-in\b(?!-out)/)`, `not.toMatch(/scale\(0\)/)`, `toMatch(/:active/)`.
- [ ] Test e2e por ruta «ningún título lleva etiqueta decorativa»: para cada `h1,h2`, su hermano anterior no es un `p` o `span` de menos de 16 px con menos de 60 caracteres. Los avisos con `aria-live` y las migas con enlace quedan exentos.
- [ ] Test e2e por ruta «sin numeración decorativa»: ningún `p` o `span` visible cumple `/^0\d(\s*\/.*)?$/`, salvo dentro de `[data-gallery]`, `[data-index]` y `[data-live-plan]`.
- [ ] Ejecutar: fallan en Marès. Quedan en rojo hasta la Tarea 4, sin commit de código a medias.

### Task 2: Portada de Marès
**Files:** Modify `components/Home.astro`, `Layout.astro`, `scripts/main.ts`, `styles/base.css` en `src/examples/mares/`. Create `components/Day.astro`, `scripts/day.ts`. Test `tests/e2e/mares.spec.ts`.

**Interfaces:** Produces `initDay(root: HTMLElement, scope: { signal: AbortSignal; reduce: boolean }): void`, que escribe `document.body.dataset.light = 'manana' | 'tarde' | 'noche'`.

- [ ] Test «la portada recorre el día»: hay 3 `[data-scene]`; al llevar la tercera a la vista, `body` tiene `data-light="tarde"`; al llevar `[data-index]`, `data-light="noche"`.
- [ ] Test «sin JavaScript se ven las escenas» con `javaScriptEnabled: false`: las 3 `[data-scene] img` son visibles y su `clip-path` es `none`.
- [ ] Test «el barrio pasa al valorador»: elegir `genova` y pulsar «Estimar el precio» abre `/mares/vender/?barrio=genova`. Es un `<form method="get">`.
- [ ] Implementar hero, escenas, índice nocturno, venta y valoración según la spec. Los tests actuales del carrusel y del índice siguen pasando.

### Task 3: De la foto a la ficha
**Files:** Create `scripts/shared-photo.ts`. Modify `scripts/main.ts`, `components/Card.astro`, `components/Day.astro`, `components/Home.astro`, `components/Detail.astro`, `styles/base.css`. Test `tests/e2e/mares.spec.ts`.

**Interfaces:** Produces `initSharedPhoto(): void`, llamada una sola vez. Los orígenes llevan `data-shared-photo={slug}` y la ficha `data-shared-target={slug}`. Nombre de transición: `mares-photo`.

Usa `astro:before-preparation` para marcar el origen y `astro:after-swap` para marcar el destino. Limpia los nombres anteriores antes de asignar y al terminar.

- [ ] Test «la foto une listado y ficha»: tras navegar y volver, la URL es la del listado y ningún elemento conserva `view-transition-name: mares-photo`.
- [ ] Test «volver desde un enlace directo no falla»: abrir ficha, ir al listado, volver atrás, sin eventos `pageerror`.
- [ ] Test «nunca hay dos fotos con el mismo nombre»: dos clics seguidos en tarjetas distintas, sin `pageerror`.
- [ ] Implementar. Con movimiento reducido no se asigna ningún nombre.

### Task 4: Ficha, Vender y limpieza
**Files:** Modify `components/Detail.astro`, `DossierPlans.astro`, `Listings.astro`, `Sell.astro`, `Studio.astro`, `Card.astro`, `Contact.astro`, `scripts/interactions.ts`, `styles/base.css`. Create `scripts/visit-bar.ts`. Test `tests/e2e/mares.spec.ts`.

**Interfaces:** Produces `initVisitBar(bar: HTMLElement, signal: AbortSignal): void`; la barra es `[data-visit-bar]` y observa `#visita`.

- [ ] Test «la barra lleva a la visita» a 375 px: visible al cargar, enlaza a `#visita` y queda oculta y fuera del foco con el formulario o el pie en pantalla.
- [ ] Test «vender acepta el barrio por URL»: `?barrio=genova` deja `genova`; `?barrio=inventado` deja el valor vacío.
- [ ] Test «la foto de vender cambia con el barrio»: al elegir `genova`, la foto activa tiene `data-area="genova"`.
- [ ] Implementar y quitar los adornos restantes. Pasan los tests de la Tarea 1.

### Task 5: Revisión y cierre
- [ ] Cadena completa en verde.
- [ ] Hoja de contactos de portada, ficha y vender en escritorio y móvil. Claude la revisa con la skill.
- [ ] `node scripts/perf/scroll-jank.mjs`: comprobar si admite Marès; si no, añadir su ruta. Comparar con la versión anterior y no empeorar.
- [ ] Regenerar la captura de Marès con `scripts/qa/capture-previews.mjs`, sin tocar las demás.
- [ ] Corregir la skill con lo aprendido.
- [ ] Commit, push a la rama, fusión en `main` y comprobación del deploy.
