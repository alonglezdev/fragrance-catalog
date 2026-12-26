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
- `npm run api:types` corre `tools/generate-api-types.mjs` (la API de Node de `openapi-typescript`) en vez del CLI. El OpenAPI de .NET describe cada número como `number | string` (por `AllowReadingFromString`), pero la API responde números reales; el script los genera como `number` (y `number | null`). Lee el OpenAPI por el puerto HTTP de la API (`http://localhost:59146`) para no lidiar con el certificado de desarrollo; se puede cambiar con `API_OPENAPI_URL`. **Resuelto después** (ver "Integración de los cambios de la API").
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

- `ApiErrorDetail` (`{ code, value, position }`) está escrito a mano: el OpenAPI no describe el cuerpo ProblemDetails ni su lista `errors`, así que no hay tipo generado. Es el único tipo de la API que no sale de `api-types.ts`. **Resuelto después** (ver "Integración de los cambios de la API").
- `openapi-typescript` 7.13 declara `typescript ^5` como peer y el proyecto usa TypeScript 6 (el del CLI). Se resolvió con un `overrides` de npm acotado a ese paquete, no con `--legacy-peer-deps`. Genera bien.

**Pendiente de revisar a ojo**

- Nada visual en esta fase.

**Bloqueos y cambios de API sugeridos**

- Sugerido: documentar en el OpenAPI las respuestas ProblemDetails con `errors: ProblemError[]`, para generar ese tipo en vez de escribirlo.
- Sugerido: `JsonNumberHandling.Strict` en la serialización (o un transformer de esquema), para que el OpenAPI describa los números como números y no haga falta el script de transformación. **Resuelto después** (ver "Integración de los cambios de la API").

## Fase 2: Sistema de diseño

- **Estado:** completa con pendientes.
- **Commit:** `9f7da93`.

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

## Fase 3: Catálogo público

- **Estado:** completa con pendientes.
- **Commit:** `6252443`.

**Decisiones**

- La URL es la fuente de verdad del listado: `CatalogStore` lee los query params (`toSignal`) y cada cambio navega. El mapeo URL ⇄ filtros ⇄ API vive solo en `listing-filters.ts`. Valores que no entiende (`genero=niños`, `pagina=dos`, precio negativo) se ignoran en vez de fallar.
- Valores en la URL: `genero=dama|caballero|unisex`, `orden=nombre|precio-asc|precio-desc`, `oferta=si`; los valores por defecto no se escriben (orden por nombre, página 1).
- Búsqueda y rango de precio con `debounceTime` de 400 ms (`typingDebounceMs`); marca, género, orden y oferta se aplican al momento. Cada cambio agrega una entrada al historial, así Atrás regresa al filtro anterior.
- Un store por página (`HomeStore`, `CatalogStore` para el listado, `ProductDetailStore`), provistos en cada página, en lugar de un solo `catalog.store.ts`: cada página carga y falla por su cuenta.
- Lecturas con `httpResource` en `catalog.api.ts`. Durante SSR el servidor espera a los recursos y su respuesta viaja en la caché de transferencia (comprobado: las claves usan la URL relativa, así que el navegador no repite la petición).
- 404 en SSR con `RESPONSE_INIT` desde `SeoService.markAsNotFound()`, en el detalle (cuando la API responde 404) y en la ruta comodín. Comprobado con el servidor de producción: `/perfumes/no-existe` y `/otra-cosa` responden 404; además llevan `robots: noindex`.
- SEO en `core/seo/SeoService`: título `<página> | <tienda>`, descripción recortada a 160 caracteres, canonical absoluta (origen de la petición + ruta, sin query: todas las variantes del listado apuntan a `/perfumes`), Open Graph y Twitter Card con la primera foto en el detalle.
- El nombre y "hay WhatsApp" de la tienda viven en `core/store-info` (los usan el layout y el SEO de varias páginas).
- `srcset` con anchos 320–1280 (`IMAGE_CONFIG`), porque las fotos originales son de 1280 px; `preconnect` al CDN de fotos en `index.html`. Primera tarjeta y primera foto del detalle con `priority`.
- Galería: carrusel nativo con `scroll-snap` (se desliza con el dedo, sin librería) y puntos para saltar entre fotos.
- En celular los filtros se abren con un botón "Filtros y orden"; desde `lg` quedan fijos en una columna.
- El layout público importa una constante de `features/catalog` (el nombre del parámetro `q`) para el buscador del encabezado; `layout/` no es una feature, así que no rompe la regla de dependencias entre features.
- `withInMemoryScrolling`: al navegar se sube al inicio y Atrás restaura la posición.
- `security.allowedHosts` de Angular 22 (protección SSRF) quedó con `localhost`; en producción se configura con la variable `NG_ALLOWED_HOSTS`.

**Desviaciones**

- El pie no tiene enlace de contacto por WhatsApp (ver bloqueos).

**Pendiente de revisar a ojo**

- Filtrar, copiar la URL en otra pestaña y usar Atrás en un navegador real: la lógica está probada (mapeo y navegación), pero no se pudo abrir un navegador (extensión de Chrome desconectada).
- Galería deslizable en un celular real y la sensación general del inicio, listado y detalle.
- Las fotos se muestran con `object-contain` sobre fondo claro; con fotos de fondo blanco se ve bien, pero conviene revisarlo con varias.
- La canonical usa el origen de la petición; detrás de un proxy hay que confirmar que llegue el dominio público.

**Bloqueos y cambios de API sugeridos**

- **Enlace de WhatsApp en el pie:** `GET /api/catalog/store` solo dice `hasWhatsApp`, sin número ni enlace, así que el frontend no puede armar el contacto del pie. Sugerido: agregar `whatsAppUrl` (con un mensaje genérico, armado en el backend como el de los productos) a `StoreInfoDto`. Hoy el pie no lo muestra.
- Verificado en la base local: ninguna descripción ni nombre menciona al proveedor; las URLs de las fotos sí apuntan a su CDN (no es texto visible).

## Fase 4: Admin, acceso y layout

- **Estado:** completa con pendientes.
- **Commit:** `7aa2bda`.

**Decisiones**

- `SessionService` (core/auth) con un signal `status` (`unknown` → `authenticated` | `anonymous`) y el correo. Al recargar pregunta una sola vez `GET /api/auth/me` (200 = sesión, 401 = sin sesión); llamadas simultáneas comparten la misma petición.
- Guards funcionales: `adminGuard` manda al login con `returnUrl`; `anonymousOnlyGuard` saca del login a quien ya tiene sesión.
- `returnUrl` se valida con `safeReturnUrl`: solo direcciones dentro de `/admin` (no el login), para que un enlace armado no mande a otro sitio.
- `sessionExpiredInterceptor`: un 401 de `/api/admin/*` limpia la sesión, muestra un toast "Tu sesión terminó" y lleva al login con la página actual. No actúa sobre `/api/auth/login` (lo maneja el formulario) ni redirige dos veces.
- Login con Signal Forms (`form()` + `submission.action`, `[formRoot]`): validación de correo y contraseña requeridos; mensajes de 401 y 429 salen del mapa único de `core/errors`.
- Layout mobile first: barra inferior fija con las seis secciones (ícono + texto, 56 px de alto); desde `md` pasa a barra lateral. Encabezado con el correo y "Cerrar sesión". `robots: noindex` en el panel.
- Íconos como SVG en línea (trazos simples) para no agregar librerías.
- Las cinco secciones aún sin construir muestran un texto "Esta sección todavía no está lista"; el resumen tiene tarjetas de sync y alertas con placeholder.
- `src/testing/wait-for-request.ts`: ayuda de pruebas que espera a que salga una petición (los guards y el submit son asíncronos).

**Desviaciones**

- Ninguna.

**Pendiente de revisar a ojo**

- Navegación con el pulgar en un celular real (barra inferior, seis destinos en columnas iguales).
- Ya cubierto por las e2e contra la API real: entrar a `/admin/precios` sin sesión, iniciar sesión y regresar. Las pruebas del panel abren cada página desde cero con la sesión guardada, así que también cubren recargar.

**Bloqueos y cambios de API sugeridos**

- **Resuelto después:** el login fallaba porque la contraseña indicada al principio no era la de la cuenta local. Con la correcta, el flujo funciona de punta a punta: lo prueban las e2e del panel (entrar a `/admin/precios` sin sesión, iniciar sesión y regresar a `/admin/precios`). No hizo falta cambiar código.

## Fase 5: Admin, productos y alertas

- **Estado:** completa con pendientes.
- **Commit:** `e134959`.

**Decisiones**

- La lista se pide una sola vez con `IncludeDiscontinued=true` y todo (búsqueda, marca, "solo ganancia baja", "incluir descontinuados" y páginas de 20) se resuelve en pantalla con `computed`: con ~1,000 productos filtrar es inmediato y no hay que esperar a la red en cada tecla, así que la búsqueda no lleva debounce.
- La búsqueda ignora mayúsculas y acentos ("lancome" encuentra "Lancôme") y busca en marca + nombre.
- El filtro de marca usa el nombre de la marca, sacado de los mismos productos, porque la API no expone las marcas con su id (ver bloqueos). **Resuelto después** (ver "Integración de los cambios de la API").
- Los filtros del panel viven en el store, no en la URL (la regla de la URL es para el catálogo público). Única excepción: `?q=` abre la lista ya buscando; así enlazan las alertas a cada producto.
- Ocultar/mostrar y destacar/quitar: actualización optimista sobre el valor del `httpResource`; si la API falla se revierte y sale el error en un toast. El toast de éxito ofrece "Deshacer" (8 s), que hace la acción contraria sin ofrecer otro deshacer. Mientras un producto espera a la API sus botones se deshabilitan y un segundo clic se ignora.
- En celular cada producto es una tarjeta con botones de 44 px; desde `md` es una tabla. Ganancia baja en rojo y con "(baja)" para lectores de pantalla.
- Estado: "Descontinuado", "Disponible" o "Sin existencias", más "Oculto" y "Destacado" cuando aplican.
- "Crear regla para este perfume" abre `/admin/precios?perfume=<id>`. Las rutas y nombres de parámetros compartidos entre secciones del panel viven en `core/navigation/admin-links.ts` para no importar de una feature a otra.
- El resumen tiene su propio `DashboardStore` y pide `/api/admin/pricing/alerts` para contar alertas (la misma llamada que alertas, duplicada a propósito para no cruzar features).
- `formatPercentChange` en `shared/util` para el cambio de costo con signo (+12.5 %).

**Desviaciones**

- La lista no muestra la foto del producto que pide la spec (ver bloqueos). **Resuelto después** (ver "Integración de los cambios de la API").

**Pendiente de revisar a ojo**

- Fluidez con los ~1,000 productos reales al buscar y paginar, y que ocultar un perfume lo quite del catálogo público: no lo cubren las e2e; la lógica está probada con datos simulados.
- Las tarjetas en el celular y la tabla en escritorio.

**Bloqueos y cambios de API sugeridos**

- **Foto en `AdminProductDto`:** la spec pide foto en la lista del panel, pero el DTO no trae ninguna URL de imagen. Sugerido: agregar `mainImageUrl` (nullable). **Resuelto después** (ver "Integración de los cambios de la API").
- **Marcas con id para el panel:** `GET /api/admin/products` filtra por `BrandId`, pero ningún endpoint da los ids de las marcas, y `AdminProductDto` tampoco trae `brandId`. Hoy el filtro de marca se hace en pantalla por nombre. Afecta a la Fase 6 (las reglas por marca piden el id). Sugerido: agregar `brandId` a `AdminProductDto` o un `GET /api/admin/brands` con `{ id, name }`. **Resuelto después** (ver "Integración de los cambios de la API").

## Fase 6: Admin, reglas de precio

- **Estado:** completa con pendientes.
- **Commit:** `865aa6f`.

**Decisiones**

- Todo cambio de precios es un `PricingChange` (configuración, rangos, regla nueva, edición de regla, activar o desactivar). Los formularios solo piden la vista previa; `PricingStore.confirmPreview()` es el único camino que guarda, y solo guarda el cambio que está en la vista previa. Cancelar la vista previa lo descarta.
- La configuración general siempre pasa por la vista previa, aunque solo cambie la ganancia mínima o el % de alerta (que no mueven precios): un solo flujo, sin decidir qué campo mueve precios.
- La vista previa no sabe "activar" ni "desactivar". Activar se previsualiza como crear la misma regla (`newRule`) y desactivar como la misma regla terminando ahora (`ruleChange` con `endsAt` = ahora, sin inicio). Guardar sí usa `/activate` y `/deactivate`. **Resuelto después** (ver "Integración de los cambios de la API").
- Errores por formulario de origen: la API responde la vista previa con los mismos códigos que el guardado; los de `position` marcan su fila del editor de rangos (borde y fondo de error, `aria-invalid`, mensaje dentro del `fieldset`) y los demás van arriba de la tabla. Si el guardado falla, la vista previa se cierra y el error vuelve al formulario.
- Revisiones locales antes de la vista previa solo para lo que la API no puede recibir (campos vacíos, fecha inválida, fin antes que inicio); sus textos están en `formMessages` de `core/errors`, junto al mapa de la API.
- Editor de rangos: cada fila es un `fieldset` "Rango N" (tarjeta en celular, fila de 12 columnas en escritorio). "Agregar rango" empieza donde termina el último. Los rangos solo ofrecen monto o porcentaje (la API no acepta precio fijo ahí).
- Fechas de regla con campos de fecha: "Desde" es la medianoche de ese día y "Hasta" incluye todo el día (se guarda la medianoche del día siguiente), en la zona horaria del navegador.
- El formulario de regla vive en un diálogo; con `?perfume=<id>` (de "Crear regla para este perfume") la página abre una regla nueva con ese perfume ya elegido. El buscador de perfumes ignora acentos y muestra hasta 8 resultados.
- La vista previa lista hasta 100 cambios con precio actual → nuevo y "Ganancia baja"; si hay más, dice cuántos faltan.
- `searchableText` subió a `shared/util` porque lo usan productos y precios.

**Desviaciones**

- No se pueden crear reglas por marca (ver bloqueos). Las reglas de marca que ya existan se listan como "Marca", y se pueden editar, activar y desactivar. **Resuelto después** (ver "Integración de los cambios de la API").

**Pendiente de revisar a ojo**

- Crear un hueco entre rangos y un valor inválido en la tercera fila contra la API real: probado con respuestas simuladas. Las e2e cubren el flujo vista previa → guardar con la configuración general, no el editor de rangos.
- El editor de rangos en el celular (cuatro campos por fila) y los dos diálogos encimados (regla + vista previa).

**Bloqueos y cambios de API sugeridos**

- **Reglas por marca:** `NewPricingRule` pide el id de la marca y ningún endpoint lo da (ver Fase 5). Además `PricingRuleDto` solo trae `targetId`, así que el panel no puede nombrar la marca de una regla. Sugerido: `GET /api/admin/brands` con `{ id, name }` (o `brandId` en `AdminProductDto`) y `targetName` en `PricingRuleDto`. **Resuelto después** (ver "Integración de los cambios de la API").
- **Vista previa de activar/desactivar:** sugerido aceptar en `PreviewPricingChangeRequest` algo como `{ ruleId, isActive }`, para no simularlo con `newRule`/`endsAt`. **Resuelto después** (ver "Integración de los cambios de la API").

## Fase 7: Admin, sincronización y ajustes

- **Estado:** completa con pendientes.
- **Commit:** `58c1c37`.

**Decisiones**

- Polling en `SyncStore` con RxJS: `combineLatest` de la visibilidad de la pestaña (`visibilitychange`) y de "hay un sync en cola o corriendo"; solo con las dos en verdadero corre `timer(3000, 3000)` + `exhaustMap` (nunca dos consultas encimadas). `switchMap` lo corta al terminar el sync o al ocultar la pestaña, y `takeUntilDestroyed` al salir de la página. Al volver a la pestaña, la siguiente consulta sale a los 3 s.
- `syncPollIntervalMs = 3000` es una constante del frontend (la pide así el plan); no es un ajuste de negocio.
- Una consulta de `/current` al abrir la página decide si hay que seguir un sync; 204 = nada en curso. Si una consulta del polling falla, se ignora y se reintenta en la siguiente vuelta.
- Al pasar de "en curso" a "nada en curso", se recarga el historial y sale un aviso con las etiquetas y la explicación del detalle ("Actualización finalizada. 19 nuevos…", "Actualización interrumpida. Revisó 275 de 973 perfumes…") y "Ver detalle". Una fallida, interrumpida o cancelada nunca se anuncia como finalizada.
- "Última finalizada hace N días" usa `lastSucceededAt` del horario: solo cuentan las actualizaciones finalizadas.
- "Actualizar ahora" se deshabilita hasta saber si hay un sync, mientras se envía y mientras hay uno en cola o corriendo; un segundo clic no manda otra petición. Con 202 se muestra "En cola" de inmediato y empieza el polling; con 409 sale el mensaje de `SyncAlreadyRunning` y se vuelve a consultar `/current` para mostrar el sync que ya corre.
- Barra de progreso con `role="progressbar"` y `aria-valuenow`; su ancho va en `[style.width.%]` porque es un dato, no un token de diseño.
- Historial paginado de 10 en 10; el detalle de cada run es una ruta propia (`/admin/sync/:runId`) con sus conteos y la lista de errores por URL.
- El resumen (`/admin`) muestra el progreso del sync actual o el resultado del último, con una sola consulta al abrir (sin polling, para no repetir esa lógica fuera de la sección de sync).
- Ajustes: dos formularios independientes (sync y tienda), cada uno con su guardado, sus errores y su toast. Los códigos de la API se asignan a su campo (`InvalidWhatsAppNumber` → número, `UnknownPlaceholder` → mensaje, etc.); los que no son de ningún campo van arriba del formulario.
- Los rangos permitidos se ven en la ayuda de cada campo y en `min`/`max` de los números. La hora se edita como HH:mm y se envía con `:00`; la zona horaria es texto libre (la API la valida).
- Vista previa del mensaje de WhatsApp con el perfume de ejemplo de la spec, reemplazando los cuatro marcadores en el navegador; es solo una muestra, el enlace real lo sigue armando el backend.
- `src/testing/settle.ts`: espera a que termine una promesa del store antes de revisar la pantalla.

**Desviaciones**

- Ninguna.

**Pendiente de revisar a ojo**

- Iniciar un sync real y ver el progreso hasta el final: **no se hizo a propósito**, porque está prohibido disparar syncs reales. El polling, la pausa con la pestaña oculta, el 409 y el doble clic están cubiertos con pruebas y timers falsos.
- En la pestaña de red del navegador, confirmar que no hay peticiones con la pestaña oculta.
- Guardar los formularios de ajustes contra la API real: las e2e solo revisan la accesibilidad de la página, no el guardado.

**Bloqueos y cambios de API sugeridos**

- Ninguno nuevo.

## Fase 8: Pulido

- **Estado:** completa con pendientes.
- **Commit:** el último de la rama, `feat(web): add e2e tests and polish` (no puede anotar su propio hash).

**Decisiones**

- Playwright 1.65 en un celular emulado (Pixel 7), contra `npm start` (lo reutiliza si ya corre) y la API local. Proyectos: `setup` (un solo login por corrida, guarda la sesión en `e2e/.auth/`, ignorado por git), `public` y `admin` (depende de `setup`).
- Credenciales solo de `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`; sin ellas, el setup y las pruebas del panel se marcan como skip con un mensaje que dice qué definir. Si la API rechaza la cuenta, el setup falla mostrando el mensaje del login, en vez de un timeout.
- Prueba de precios: cambia la ganancia mínima, ve la vista previa, guarda y en `afterEach` restaura los ajustes originales con la API. Se eligió la configuración general porque no hay endpoint para borrar reglas: crear una regla dejaría basura en la base.
- Prueba del sync: `page.route` responde `POST /api/admin/sync` (202) y `/api/admin/sync/current` (en curso 30 % → 80 % → 204); comprueba que el progreso avanza, que deja de consultar al terminar y que hubo un solo POST. El POST real nunca sale del navegador.
- Se agregó `@axe-core/playwright` (lo pide el plan, no está en la lista de paquetes de `web/CLAUDE.md`): revisa WCAG 2.1 A/AA en inicio, listado, detalle, login y las páginas del panel.
- axe y las e2e encontraron dos defectos, ya corregidos: la página 404 no tenía `h1` (`EmptyState` ahora acepta `isPageHeading`) y el `role` de los toasts sobre el `<li>` rompía la lista (pasó al texto del aviso).
- Rendimiento: el LCP del listado era la 2.ª tarjeta con `loading="lazy"`; ahora las 4 primeras tarjetas (primera pantalla del celular) llevan `priority`. Presupuesto inicial ajustado a 420 kB de aviso / 600 kB de error (hoy 381 kB, 103 kB comprimido). No se usó `@defer` en páginas públicas: sus chunks pesan 6–10 kB y diferir marcas o productos los sacaría del HTML del SSR, que es lo que indexan los buscadores.
- Lighthouse móvil (build de producción con SSR) con gzip delante: rendimiento 96 inicio / 91 listado / 95 detalle; accesibilidad, SEO y buenas prácticas 100 en las tres. Sin compresión el rendimiento baja a 72–81, porque el servidor de Node sirve 352 kB de JS sin comprimir: el README pide gzip/brotli en el proxy.
- `public/robots.txt` excluye `/admin`.
- Auditoría contra `web/CLAUDE.md`, con cambios:
  - Lógica en templates: condiciones con `.length`, `&&`, `===` y negaciones compuestas pasaron a `computed` en 14 componentes. Quedan a propósito `item.kind === 'page'` en la paginación (estrecha el tipo en el template), negaciones simples de un signal y `name() || null` en atributos de los campos.
  - El layout público importaba una constante de `features/catalog`; ahora sale de `core/navigation/catalog-links.ts`.
  - `e2e/` y `playwright.config.ts` entraron a `ng lint` (TSDoc incluido) y al chequeo de comentarios.
  - Sin hallazgos: comentarios prohibidos, TSDoc faltante, colores o fuentes fuera del tema, `shared/` importando de `core/`/`features/`, features importando entre sí, `HttpClient` fuera de `*.api.ts`, servicios inyectados en `components/` o `shared/ui/`.
- README de la raíz: sección "Frontend" (correrlo, proxy, tipos de la API, pruebas, e2e con preparación de datos, publicar con SSR, `NG_ALLOWED_HOSTS`, `API_BASE_URL` y compresión).

**Desviaciones**

- `@axe-core/playwright` agregado sin preguntar (ver decisiones); es dependencia de desarrollo.
- Ninguna. Las e2e del panel se validaron primero con la sesión y la API simuladas (copia temporal, ya borrada) y después pasaron contra la API real (ver bloqueos).

**Pendiente de revisar a ojo**

- Correr `npm run e2e` siguiendo solo el README, sin pasos previos.
- Lighthouse en un celular real o en el despliegue, con la compresión del proxy de producción.

**Bloqueos y cambios de API sugeridos**

- **Resuelto después: las e2e del panel pasan.** El login fallaba porque la contraseña indicada al principio no era la de la cuenta local. Con la correcta, `npm run e2e` pasa completo contra la API real: 8 de 8 (setup, 4 del catálogo y 3 del panel). La prueba de precios dejó la ganancia mínima como estaba; no salió ningún sync real, y el último registro de sync es de antes de la corrida. La cuenta quedó con 0 intentos fallidos. No hizo falta cambiar código.
- Sugerido: compresión de respuestas en el proxy inverso de producción, o en `server.ts` si se aprueba un paquete como `compression`.
- Sugerido: un `sitemap.xml` (servido por el SSR o la API) con las URLs de los perfumes visibles.

## Integración de los cambios de la API

- **Estado:** completa.
- **Commits:** merge de `main` (`5e779d6`), `refactor(web): share error and url helpers and move ui texts to labels` (`abb4b1f`) y `feat(web): use brand, image, whatsapp and rule activation data from the api` (el último de la rama).

### Decisiones

- Merge de `main` con commit de merge. `git add --renormalize .` no cambió nada (los archivos ya estaban en LF en el índice); solo se volvieron a sacar en LF las copias de trabajo que seguían en CRLF.
- Tipos: `tools/generate-api-types.mjs` ya no transforma números (la API usa `JsonNumberHandling.Strict`) y quedó solo con la llamada a `openapi-typescript`. `ApiErrorCode`, `ProblemError`, `AdminBrandDto` y `PricingRuleActivation` salen de los tipos generados.
- Errores: `ApiError.errors` es `ProblemError[]`. El mapa de mensajes es `Record<ApiErrorCode, ...>`, así que un código nuevo de la API sin mensaje rompe el build. El interceptor descarta los códigos que el panel no conoce (API más nueva que el panel) y en ese caso queda el mensaje del status. Se quitó la lista `apiErrorCodes` y su `it.each`: el compilador ya hace esa revisión.
- Helpers compartidos: `isUnauthorized` en `core/errors/api-error.ts`, `firstErrorMessage` en `core/errors/error-messages.ts` (reemplaza `errorMessagesOf(error)[0]?.message` en los 11 lugares) y `requestPathOf` en `core/http/request-path.ts` (una sola URL base ficticia para leer path y query).
- Textos de la interfaz que estaban en stores y páginas pasaron a archivos `*-labels.ts` de su feature: `products-labels`, `dashboard-labels`, `settings-labels`, `auth-labels` (mensajes de validación del login), `sync-labels` (toasts, título y datos del detalle), `pricing-labels` (toasts de guardado, títulos del formulario, textos de la búsqueda) y `catalog-labels` (títulos y descripciones de las páginas). Los textos fijos de los templates se quedan en el template.
- `web/CLAUDE.md`, "Estado y datos": lecturas con `httpResource`, escrituras con `Promise`, `Observable` solo para streams, y textos en `*-labels.ts`.
- Reglas por marca: el formulario de regla nueva tiene "Tipo" (Perfume / Marca) y una sola búsqueda sobre el tipo elegido (perfumes de `/api/admin/products`, marcas de `GET /api/admin/brands`), sin acentos y con hasta 8 resultados. Cambiar el tipo borra lo elegido. Con `?perfume=<id>` sigue abriendo en Perfume con el perfume elegido.
- Lista y formulario de reglas usan `targetName` de la API; se quitaron `productNames` y `targetNameOf` del store.
- Vista previa de activar/desactivar: `{ ruleActivation: { ruleId, isActive } }`; se quitó la simulación con `newRule` / `endsAt = ahora`.
- Lista de productos del panel: miniatura de 48 px con `NgOptimizedImage` y el loader del CDN (`ProductThumbnailComponent`). Es decorativa (`alt=""`) porque el nombre está al lado; sin foto queda un cuadro vacío con "Sin foto" para lectores de pantalla.
- Pie del catálogo: "Escríbenos por WhatsApp" con `whatsAppUrl` de `/api/catalog/store`, en pestaña nueva; no aparece si es null.

### Verificación

- `npm run lint`, `npm test` (183) y `npm run build` sin errores ni warnings.
- `npm run e2e` contra la API real: 9 de 9. Nueva prueba del panel: regla por marca hasta la vista previa real y cancelar, sin guardar nada. Los ajustes de precios se restauran en `afterEach`; el sync sigue simulado con `page.route`; la sesión de `e2e/.auth/` se borró al terminar.

### Pendiente de revisar a mano

- El formulario de regla por marca en el celular, y una regla por marca guardada de verdad (las e2e no guardan reglas porque no hay endpoint para borrarlas).
- La miniatura en la tabla y en las tarjetas del panel con fotos reales.

### Bloqueos y cambios de API sugeridos

- Ninguno nuevo. Visto de paso: el dev server avisa `NG02801` (HttpClient sin `fetch`) aunque `provideCore` usa `withFetch()`. Lo más probable es que venga de reemplazar `HttpBackend` por `ApiBaseUrlBackend`. Ya pasaba antes de estos cambios y no aparece en el build.

## Resumen para la revisión

Las e2e pasan completas contra la API real: 9 de 9, incluido el panel.

1. ~~**Cambios de API sugeridos que bloquean funciones de la spec**~~ **Resuelto:** reglas por marca con `GET /api/admin/brands` y `targetName`, foto en la lista del panel con `mainImageUrl` y WhatsApp en el pie con `whatsAppUrl`.
2. **Publicación:** la compresión gzip/brotli en el proxy es obligatoria para llegar a 90+ en Lighthouse móvil. También hay que definir `NG_ALLOWED_HOSTS`, `API_BASE_URL` y que el proxy conserve el `Host` (canonical y Open Graph). Detalle en el README.
3. ~~**Simulaciones que conviene confirmar**~~ **Resuelto:** la vista previa de activar o desactivar usa `ruleActivation { ruleId, isActive }`.
4. **Revisar a ojo en un celular real:**
   - Navegación inferior del panel.
   - Tarjetas de productos.
   - Editor de rangos y los diálogos encimados de regla y vista previa.
   - Formulario de regla por marca y miniaturas de la lista del panel.
   - Galería deslizable del detalle.
   - Foco visible con teclado.
   - Paleta y fuentes provisionales (Georgia en Windows/Android).
5. **Sync real:** no se disparó ninguno, a propósito. El polling, la pausa con la pestaña oculta, el 409 y el doble clic están probados con timers falsos y con Playwright simulando la API.
6. **Dependencias agregadas sin pedirlas en la lista:** `@axe-core/playwright` (lo pide el plan) y un `overrides` de npm para `openapi-typescript` con TypeScript 6.
7. **Menores:**
   - ~~`ApiErrorDetail` escrito a mano~~ **Resuelto:** `ProblemError` y `ApiErrorCode` salen del OpenAPI.
   - ~~Números como `number | string`~~ **Resuelto:** el OpenAPI ya los describe como números y el generador no los corrige.
   - Los filtros del panel no viven en la URL, salvo `?q=`.

## Rediseño de precios

La pantalla única de precios se volvió un flujo: resumen, ganancia general, excepción en dos pasos y una revisión compartida. Todas las páginas cuelgan de `pricing.routes.ts`, que da un solo `PricingStore` a las cuatro rutas.

### Decisiones

- **Nada se guarda sin la revisión.** `PricingStore.saveReview()` solo guarda el cambio que está en la revisión; sin revisión devuelve `false` y no llama a la API. Los formularios proponen un `PricingChange` y el store lo manda a `/api/admin/pricing/preview`.
- **Pasos dentro de la página.** La revisión se muestra en la misma ruta y el formulario queda montado pero oculto (`hidden`), así "Regresar y editar" vuelve con lo escrito.
- **Paso en la URL.** En la excepción y la ganancia general la revisión vive en `?paso=revision` (`pages/review-step.ts`). El botón Atrás del navegador y "Regresar y editar" (que hace `location.back()`) regresan al paso 1 con el borrador intacto. Al salir de `?paso=revision` se cierra la revisión del store; si se entra a `?paso=revision` sin revisión (dirección directa, recargar o Adelante del navegador), se reemplaza la URL por la del paso 1. Guardar navega al resumen con `replaceUrl`, para que Atrás desde el resumen no caiga en una revisión vacía. La revisión de pausar, reanudar y eliminar en el resumen sigue sin paso en la URL.
- **Pantallas enfocadas.** Las rutas de ganancia general y excepción llevan `focusedRouteData` (`core/navigation/focused-route.ts`); el layout oculta ahí la barra inferior del celular y marca su host con `data-focused`. La barra de acción (`pricing-action-bar`) se pega abajo de la pantalla con `group-data-focused/panel:bottom-0` y queda sobre la barra inferior en el resumen. La barra lateral de escritorio no cambia.
- **Rangos plegables en celular.** Cada rango es una línea de resumen ("De $0 a menos de $1,000 → + $200"; "De $3,000 en adelante"; "…" para un campo vacío) que abre la fila al tocarla (`aria-expanded`/`aria-controls`). Una fila con error, de la API o de campos vacíos, está abierta y no se pliega; un rango nuevo se abre solo. Desde `md` las filas se ven completas y la línea de resumen se oculta.
- **Errores.** Los del preview regresan al formulario (`proposalErrors`) y cada uno va a su campo, o a su fila por `position`. Los de guardar se quedan en la revisión (`saveErrors`).
- **Ejemplo de la excepción.** Usa un preview con un debounce de 400 ms. Para una marca se toma el primer perfume de esa marca sin excepción propia, de preferencia uno visible. El precio tachado sale del `proposedCompareAtPrice` del mismo preview (o del `compareAtPrice` de hoy si el cambio no toca al perfume), sin un segundo preview. La marca se busca por `brandId`.
- **Ejemplo del porcentaje.** Es la única cuenta que se hace en el frontend (`percentExample`): un costo fijo de $1,000 y sin redondeo, solo para ilustrar.
- **Eliminar.** Una excepción activa pasa por la revisión (`ruleRemoval`). Una pausada no mueve precios, así que solo pide confirmación.
- **Componentes compartidos nuevos en `shared/ui`:**
  - `choice-group`: tarjetas con radio.
  - `menu`: el menú ⋯, con teclado completo.
  - Los campos ganan `isLabelHidden` para las filas de rangos escritas como frase.
- **`field-errors.ts`** subió a `core/errors`, porque ahora lo usan precios y ajustes.
- **`DuplicateActiveRule`** cambió de texto: "Ya hay una excepción activa para ese perfume o marca. Pausa o edita esa primero.".

### Desvíos del prompt

- Las filas de rangos dicen "De $X a menos de $Y" y no "De $0 a $999", porque `maxCost` es exclusivo y acepta decimales.
- Pausar, reanudar y eliminar muestran "Regresar" en lugar de "Regresar y editar", porque no hay nada que editar. Se agregó la etiqueta "Reanudar excepción".
- ~~La nota "N perfumes de <marca> no cambian" busca los perfumes por `brandName`, porque `AdminProduct` no trae `brandId`.~~ **Resuelto después:** busca por `brandId` (ver "Integración de los huecos de la API de precios").

### Revisar a ojo

- En celular, cada fila de rangos ocupa tres renglones (desde / hasta / sumar).
- La barra fija de abajo, junto con la barra de navegación del panel, ocupa bastante alto en la revisión.

### Cambios de API sugeridos

1. `brandId` en `AdminProductDto`, para la nota de la marca y el ejemplo. **Resuelto** (ver abajo).
2. Un endpoint único para guardar la ganancia general (ajustes y rangos). Antes eran dos PUT seguidos y podía quedar guardado solo uno si el segundo fallaba. **Resuelto** (ver abajo).
3. `proposedCompareAtPrice` en los items del preview, para mostrar el precio tachado de la oferta sin un segundo preview. **Resuelto** (ver abajo).

## Integración de los huecos de la API de precios

Usa los cambios de `feat/pricing-api-gaps` (PR #16). Tipos regenerados con `npm run api:types`.

- **`brandId`:** `exampleProductOf` y `unchangedNote` comparan `product.brandId` con el id de la marca de la excepción, no el nombre; `unchangedNote` recibe `{ id, name }` y el nombre solo sirve para el texto. `ExceptionSummary` gana `targetId`.
- **Ganancia general en un paso:** `PricingApi.saveGeneral` hace `PUT /api/admin/pricing/general` con `{ settings, ranges }` (sin `ranges` cuando es por porcentaje). La vista previa recibe el mismo cuerpo, armado por `generalPricingChangeOf`. Se quitaron `saveSettings` y `saveRanges` del API de precios. Los errores del guardado, de ajustes y de rangos juntos, se quedan en la revisión con su `position`.
- **Precio tachado:** el ejemplo de la excepción toma `proposedCompareAtPrice` del preview del borrador. Se quitaron `comparePricesWithoutRule`, `pricesWithoutRule` y el segundo preview con `ruleRemoval` que se pedía al editar una excepción activa. `ExceptionExample.normalPrice` pasó a `compareAtPrice`: la API solo lo da si la oferta baja el precio.
- **`changedCount`:** desde la API cuenta también los perfumes en los que solo cambia el precio tachado, así que marcar una excepción como oferta ya no dice "Ningún precio cambia"; el título "Cambian N perfumes" los cuenta. En la tarjeta de un perfume que conserva su precio (`offerOnlyChange`), en vez de "precio actual → precio nuevo" se lee "Mismo precio, ahora se muestra como oferta" con el precio tachado, "Ya no se muestra como oferta" con el precio solo, o "Mismo precio, cambia el precio tachado" si la oferta sigue con otro precio tachado.

## Disponibilidad de "Mostrar como oferta"

- **El ejemplo siempre se pide como oferta.** `exampleChangeOf` manda el borrador con `showAsOffer: true` a la vista previa del ejemplo, marcada o no la casilla. Así `proposedCompareAtPrice` dice si la oferta aplicaría. Guardar y la revisión usan el valor real de la casilla.
- **Cuándo se habilita.** `offerAvailabilityOf` revisa los perfumes que la excepción pondría de precio (`productsPricedBy`): el perfume elegido o los de la marca sin excepción propia. Basta uno con precio tachado en la vista previa; para una marca no basta el ejemplo. Un perfume que no aparece en la vista previa conserva su `compareAtPrice` de hoy.
- **Mientras no se sabe** (cargando, error de la API o sin perfumes) la disponibilidad es `null` y el formulario conserva la última conocida, así la casilla no parpadea. Si deja de aplicar estando marcada, se desmarca sola y no se vuelve a marcar sola.
- **Deshabilitada:** `disabled` real en el input y la ayuda cambia a "Disponible cuando el nuevo precio sea más bajo que el normal.", ligada con `aria-describedby`. Se quitó la tarjeta oscura con el aviso; la mini tarjeta de oferta solo sale con la casilla marcada y un precio tachado.
- **Sin peticiones repetidas.** El store ignora una petición de ejemplo con el mismo contenido que la anterior (`equal` por JSON), así marcar la casilla no pide otra vista previa igual ni oculta el ejemplo mientras carga.
