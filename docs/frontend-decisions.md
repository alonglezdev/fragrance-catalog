# Decisiones del frontend

Registro de lo que se decidió al construir `web/` sin supervisión: decisiones donde el spec o el plan no decían nada, desviaciones, lo que falta revisar a ojo y bloqueos. Una sección por fase y un resumen al final.

## Fase 0: Esqueleto

- **Estado:** completa con pendientes.
- **Commit:** `3514af8`.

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

## Fase 1: Core

- **Estado:** completa.
- **Commit:** `0287f7f`.

**Decisiones**

- `httpResource` y Signal Forms son `@publicApi 22.0` (estables) en Angular 22.3: se usan los dos, como permite `web/CLAUDE.md`.
- `npm run api:types` corre `tools/generate-api-types.mjs` (la API de Node de `openapi-typescript`) en vez del CLI. El OpenAPI de .NET describe cada número como `number | string` (por `AllowReadingFromString`), pero la API responde números reales; el script los genera como `number` (y `number | null`). Lee el OpenAPI por el puerto HTTP de la API (`http://localhost:59146`) para no lidiar con el certificado de desarrollo; se puede cambiar con `API_OPENAPI_URL`.
- Alias legibles para todos los DTOs en `core/api/api-models.ts` (`CatalogProduct`, `AdminProduct`, `SyncRun`...).
- La URL base de la API no se aplica en un interceptor sino en un `HttpBackend` (`ApiBaseUrlBackend`, envuelve a `FetchBackend`): la caché de transferencia de SSR corre después de los interceptores y arma su clave con la URL, así que reescribirla antes haría que la clave del servidor (absoluta) no coincidiera con la del navegador (relativa).
- En el navegador la URL base es vacía (mismo sitio). En SSR sale de la variable `API_BASE_URL` del proceso; en desarrollo, por defecto `http://localhost:59146`. Archivos de entorno con `fileReplacements` para la configuración `development`.
- La caché de transferencia solo guarda peticiones a `/api/catalog/`; nada del admin viaja en el HTML.
- Interceptores, en orden: errores (más externo, ve todo) y credenciales. El de credenciales compara la ruta (`/api/admin/`, `/api/auth/`) aunque la URL sea absoluta.
- `ApiError` es una clase (para usar `instanceof`); los items sin `code` se descartan. Las respuestas sin lista de errores se traducen por status (401, 404, 409, 429; status 0 = sin conexión).
- El precio se formatea con `Intl.NumberFormat('es-MX', MXN)` en una función pura (`formatPrice`) que usa el pipe `price`, redondeando antes a centavos (1197.999 -> `$1,198`; -50 -> `-$50`).
- Locale `es-MX` registrado y como `LOCALE_ID`.
- El loader de imágenes solo reemplaza el primer segmento `/{número}w/` y deja igual la URL si no se pide ancho.

**Códigos de error encontrados en el backend (46)**

- Rangos: `NoRanges`, `RangesDoNotStartAtZero`, `RangesHaveGap`, `RangesOverlap`, `OpenRangeNotLast`, `LastRangeNotOpen`, `NegativeMinCost`, `MaxCostNotAboveMinCost`, `FixedPriceNotAllowedInRange`, `UnknownPriceAction`, `NegativeAmount`, `PercentOutOfRange`.
- Reglas: `UnknownRuleScope`, `RuleTargetRequired`, `FixedPriceNotAboveZero`, `EndsNotAfterStart`, `PricingRuleNotFound`, `BrandNotFound`, `ProductNotFound`, `DuplicateActiveRule`.
- Ajustes de precio: `UnknownBaseStrategy`, `BasePercentOutOfRange`, `UnknownRoundingMode`, `NegativeMinProfit`, `CostChangeAlertPercentOutOfRange`.
- Tienda: `StoreNameRequired`, `StoreNameTooLong`, `InvalidWhatsAppNumber`, `MessageTemplateRequired`, `MessageTemplateTooLong`, `UnknownPlaceholder`.
- Sync: `DailySyncTimeNotWholeMinute`, `UnknownTimeZone`, `FailureThresholdPercentOutOfRange`, `DelayBetweenRequestsOutOfRange`, `RequestTimeoutOutOfRange`, `SyncAlreadyRunning`, `SyncRunNotFound`.
- Catálogo y paginación: `InvalidPage`, `InvalidPageSize`, `InvalidPriceRange`, `InvalidBrandSlug`, `UnknownGender`, `UnknownSort`.
- Acceso: `InvalidCredentials`, `TooManyLoginAttempts`.

**Desviaciones**

- `ApiErrorDetail` (`{ code, value, position }`) está escrito a mano: el OpenAPI no describe el cuerpo ProblemDetails ni su lista `errors`, así que no hay tipo generado. Es el único tipo de la API que no sale de `api-types.ts`.
- `openapi-typescript` 7.13 declara `typescript ^5` como peer y el proyecto usa TypeScript 6 (el del CLI). Se resolvió con un `overrides` de npm acotado a ese paquete, no con `--legacy-peer-deps`. Genera bien.

**Pendiente de revisar a ojo**

- Nada visual en esta fase.

**Bloqueos y cambios de API sugeridos**

- Sugerido: documentar en el OpenAPI las respuestas ProblemDetails con `errors: ProblemError[]`, para generar ese tipo en vez de escribirlo.
- Sugerido: `JsonNumberHandling.Strict` en la serialización (o un transformer de esquema), para que el OpenAPI describa los números como números y no haga falta el script de transformación.

## Fase 2: Sistema de diseño

- **Estado:** completa con pendientes.
- **Commit:** se anota en el commit de la fase siguiente.

**Decisiones**

- El tema define, además de colores, la escala tipográfica semántica (`text-display`, `title`, `subtitle`, `body`, `small`, `caption`; los títulos crecen desde `md`), radios (`control`, `card`, `pill`), sombras (`card`, `overlay`) y animaciones. También anula las escalas por defecto de Tailwind de texto, radios y sombras, para que nada fuera del tema se cuele.
- Fondo oscuro con una utilidad `theme-inverse` en el archivo de tema: redefine las variables semánticas (`ink`, `muted`, `surface-raised`, `border`, `primary`...) dentro de la sección, así que los mismos componentes sirven sobre claro y oscuro sin variantes. En oscuro el `primary` es un vino muy claro con texto vino oscuro, porque el vino original casi no se distingue sobre `#141112` (1.5:1).
- Contrastes calculados (WCAG): texto entre 5.4:1 y 17:1 en todos los pares de claro y oscuro; bordes de controles 3.7:1.
- Foco visible global con `:focus-visible` (contorno de 2 px en `--color-focus`). Animaciones reducidas con `prefers-reduced-motion`.
- Botón como componente con selector de atributo (`<button appButton>`, `<a appButton>`): conserva el comportamiento nativo (submit, `routerLink`, teclado). Requirió una excepción de `component-selector` en ESLint solo para ese archivo. En `<button>`, cargando = `disabled` real; en `<a>`, `aria-disabled`, `tabindex=-1` y se cancela el clic.
- Campos con Signal Forms: implementan `FormValueControl` (texto, número, select, textarea) o `FormCheckboxControl` (checkbox, toggle), así que funcionan con `[formField]` y con `[(value)]`/`[(checked)]`. Una clase base (`FormFieldBase`) concentra label, ayuda, error y `aria-describedby`. El error de validación aparece al salir del campo; el input `error` (errores de la API) se muestra siempre y tiene prioridad.
- El número vacío es `null`. El toggle es un checkbox nativo con `role="switch"`.
- Diálogo sobre `<dialog>` con `showModal()`: el resto de la página queda inerte (eso atrapa el foco), Esc y el botón cerrar lo cierran, y el foco regresa al elemento que lo abrió.
- Toasts: `ToastService` en `core/toast` (signal con la lista, temporizadores solo en el navegador; 4 s, 8 s si tiene acción) y `ToastRegionComponent` en `shared/ui` (solo inputs/outputs). Los errores se anuncian con `role="alert"`, el resto con `status`. La región vive en el componente raíz.
- La paginación emite la página elegida; no navega por su cuenta (el catálogo la traduce a query params).
- `/dev/ui` se registra con `fileReplacements` (`dev.routes.ts` vacío en producción, `dev.routes.development.ts` en desarrollo): el build de producción no contiene la galería (verificado en `dist/`). Vive en `src/app/dev/`, fuera de `features/`, porque no es parte del producto.
- Sin `@testing-library/user-event` (no está en la lista de paquetes): las pruebas usan `fireEvent`.

**Desviaciones**

- `@testing-library/angular` 19.6 declara peers de Angular más viejos, pero se instaló sin conflicto y funciona con Angular 22.

**Pendiente de revisar a ojo**

- `/dev/ui` en el celular (o modo responsive) y la sección de fondo oscuro: la extensión de Chrome no estaba conectada, así que solo se comprobó que la página renderiza en SSR con las dos superficies.
- Navegar `/dev/ui` solo con teclado: que el contorno de foco se vea en todo, sobre todo en el toggle y sobre fondo oscuro.
- El vino claro de `primary` en fondo oscuro: decisión estética provisional.
- Fuentes: siguen siendo las del sistema; Didot/Bodoni solo aparecen en Mac/iOS, en Windows y Android cae a Georgia o la serif del sistema.

**Bloqueos y cambios de API sugeridos**

- Ninguno.

## Resumen para la revisión

- Se completa al terminar todas las fases.
