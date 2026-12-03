# Decisiones del frontend

Registro de lo que se decidió al construir `web/` sin supervisión: decisiones donde el spec o el plan no decían nada, desviaciones, lo que falta revisar a ojo y bloqueos. Una sección por fase y un resumen al final.

## Fase 0: Esqueleto

- **Estado:** completa con pendientes.
- **Commit:** se anota en el commit de la fase siguiente (un commit no puede contener su propio hash).

**Decisiones**

- Angular 22.3 (CLI estable más reciente), TypeScript 6, Vitest 5 y Tailwind 4 vía `ng new --style=tailwind` (CSS + PostCSS).
- Nombres de archivo con sufijo de tipo (`--file-name-style-guide=2016`), como pide `web/CLAUDE.md` (`product-card.component.ts`). Las clases no llevan sufijo (`HomePage`, no `HomePageComponent`), que es el default del CLI.
- Las reglas que ESLint no cubre las revisa `web/tools/check-source-rules.mjs`, dentro de `npm run lint`: comentarios que no son TSDoc (con el parser de TypeScript, en `src/`, `tools/`, `e2e/` y configuración), comentarios HTML y CSS, colores en hex/`rgb()`/`oklch()` y `font-family` fuera de `src/styles/theme.css`, y valores arbitrarios de Tailwind (`text-[13px]`).
- El tema anula la paleta y las fuentes por defecto de Tailwind (`--color-*: initial`, `--font-*: initial`): solo existen los tokens semánticos, así que `bg-red-500` ni siquiera compila a una clase.
- TSDoc obligatorio con `jsdoc/require-jsdoc` sobre todo lo exportado (clases, funciones, constantes, interfaces, tipos, enums) y, en `shared/ui/`, sobre cada `input()`/`output()`/`model()`. Apagado en `*.spec.ts`, `src/testing/` y `e2e/`.
- Además de lo pedido: `prefer-on-push-component-change-detection`, `prefer-ngsrc` (obliga a `NgOptimizedImage`) y `prefer-self-closing-tags`.
- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `strictTemplates`, `strictStandalone`, `typeCheckHostBindings` y los diagnósticos extendidos de Angular como error.
- `npm test` corre una vez (`--watch=false`) para que sirva en scripts; `npm run test:watch` para el modo continuo. También `format:check` y `serve:ssr`.
- El proxy va a `https://localhost:59145` con `secure: false` y quedó en `angular.json` (`serve.options.proxyConfig`), así que `npm start` y `ng serve` lo usan.
- `/admin` y `/admin/**` en `RenderMode.Client`; el resto en `RenderMode.Server` (no prerender: los datos del catálogo cambian con cada sync).
- Fuentes provisionales con pilas del sistema (serif tipo Didot/Georgia para títulos, `system-ui` para texto). Cero peticiones de fuentes mientras no haya fuentes de marca.
- Colores de estado (`danger`, `success`, `warning`) y tokens auxiliares (`muted`, `border`, `surface-raised`, variantes `-soft`) definidos con contraste AA sobre `surface-light`; se revisan en la Fase 2.
- Se borró `.vscode/` generado por el CLI (traía configuración de Karma y comentarios).

**Desviaciones**

- Ninguna.

**Pendiente de revisar a ojo**

- El proxy se comprobó con `curl` a través del dev server (`/api/catalog/store` respondió 200 con los datos de la tienda), no desde un navegador.

**Bloqueos y cambios de API sugeridos**

- Ninguno.

## Resumen para la revisión

- Se completa al terminar todas las fases.
