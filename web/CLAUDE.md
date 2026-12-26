# fragrance-catalog / web

Frontend en Angular del catálogo: el catálogo público que ven las clientas y el panel de administración. Consume la API de `src/FragranceCatalog.Api`.

- Especificación funcional del frontend: `../docs/frontend-spec.md`
- Plan por fases: `../docs/frontend-plan.md`
- Contrato de la API: `../docs/spec.md` y el OpenAPI de la API en Development (`/openapi/v1.json`).

Lee los tres antes de empezar cualquier fase.

## Forma de trabajo

- Trabaja **solo en la fase que se te pida**. No adelantes trabajo de fases siguientes.
- Al terminar cada cambio: `npm run lint`, `npm test`, `npm run build` y `npm run e2e` (todas las e2e, las públicas y las del panel) sin errores ni warnings. Si alguna e2e se omite o no se puede correr, se dice en el resumen.
- Las e2e necesitan la API local corriendo. Las del panel leen la cuenta de `web/.env.e2e.local` (ver "Pruebas e2e" en el `README.md` de la raíz), que git ignora. **La contraseña nunca va en código, commits ni resúmenes.**
- Al terminar una fase, además, un resumen corto con archivos creados o modificados y decisiones que tomaste. Luego **detente** y espera revisión.
- Si algo del spec es ambiguo o contradictorio, pregunta antes de inventar.
- No agregues paquetes npm fuera de la lista de abajo sin preguntar.
- Un commit por fase, mensaje en inglés con Conventional Commits y scope `web` (`feat(web): add design system`).
- Si un cambio requiere modificar la API, **no la toques**: descríbelo en el resumen y espera.

## Stack

- Angular, la versión estable más reciente al crear el proyecto. Standalone components, sin NgModules.
- Zoneless change detection y `ChangeDetectionStrategy.OnPush` en todos los componentes.
- Signals para el estado: `signal`, `computed`, `linkedSignal`, `input()`, `output()`, `model()`. RxJS solo donde aporta (streams, polling, cancelación), convertido a signals con `toSignal` en el borde.
- Para leer datos: `httpResource` / `resource` si son estables en la versión instalada; si están marcados como experimentales, `HttpClient` en servicios y `toSignal`.
- Formularios: Signal Forms si son estables en la versión instalada; si no, Reactive Forms tipados (`FormBuilder.nonNullable`).
- Angular SSR (`@angular/ssr`) con render híbrido: rutas públicas en el servidor, rutas de admin solo en el cliente.
- Tailwind CSS v4. Los tokens de diseño viven en un solo archivo de tema.
- Pruebas: Vitest (el runner por defecto de Angular) y Angular Testing Library. E2E con Playwright (fase final).
- Calidad: angular-eslint, eslint-plugin-jsdoc y Prettier.
- Tipos de la API: `openapi-typescript` (solo genera tipos, sin cliente en runtime).

Paquetes permitidos: los anteriores y sus dependencias. **No usar** NgRx ni otras librerías de estado, Angular Material, PrimeNG, Bootstrap, jQuery, Moment ni librerías de componentes de terceros.

## Estructura

```
web/src/app/
  core/                 Una sola instancia en toda la app: configuración, cliente HTTP, interceptores,
                        manejo de errores de la API, autenticación, tipos generados de la API.
  shared/
    ui/                 Sistema de diseño: componentes de presentación reutilizables (botón, input,
                        tarjeta, diálogo, toast...). No conocen la API ni el negocio.
    util/               Pipes y funciones puras (formato de precio, etc.).
  layout/               Cascarones: layout público y layout de admin.
  features/
    catalog/            Catálogo público.
    admin/
      auth/  products/  pricing/  alerts/  sync/  settings/
```

Dentro de cada feature:

```
features/<feature>/
  data-access/   <feature>.api.ts (llamadas HTTP tipadas) y <feature>.store.ts (estado con signals)
  pages/         Componentes de ruta ("smart"): inyectan el store, no tienen lógica de presentación.
  components/    Componentes de presentación ("dumb"): solo input()/output(), sin inyectar servicios.
  <feature>.routes.ts
```

Reglas de dependencias:

- `shared/` no importa nada de `core/`, `layout/` ni `features/`.
- Una feature no importa de otra feature. Lo compartido sube a `shared/` o `core/`.
- Los componentes de `components/` y `shared/ui/` no inyectan servicios de datos.
- Solo los archivos `*.api.ts` usan `HttpClient`.

## Reglas de código

### Comentarios y documentación

- **Prohibidos los comentarios dentro del código**: nada de `//`, tampoco código comentado ni `TODO`. Tampoco comentarios HTML `<!-- -->` en templates.
- **Solo TSDoc** (`/** ... */`) en lo exportado: clases, servicios, funciones, tipos, y los `input()`/`output()` de los componentes de `shared/ui/`. Explican el qué y el porqué de negocio, no repiten el nombre.
- Si sientes la necesidad de un comentario, extrae una función o una variable con nombre explicativo.
- `npm run lint` debe fallar si hay comentarios prohibidos o TSDoc faltante en lo exportado.

### Nombres

- Código en inglés: archivos, clases, funciones, variables, selectores, clases CSS propias.
- **Textos de la interfaz en español de México**, tuteando a la clienta, sin emojis.
- Archivos en kebab-case con sufijo de tipo cuando aplique: `product-card.component.ts`, `catalog.store.ts`, `catalog.api.ts`, `price.pipe.ts`.
- Selectores con prefijo `app-`.
- Booleanos como pregunta: `isLoading`, `hasError`, `canSave`.

### TypeScript

- `strict` y las opciones estrictas de Angular activadas. Prohibido `any`; usa `unknown` y estrecha el tipo.
- `inject()` en lugar de inyección por constructor.
- `readonly` por defecto. Funciones cortas, early returns.
- Sin números ni strings mágicos: constantes con nombre.
- Los tipos que vienen de la API se importan de los tipos generados; no se escriben a mano. Si hace falta un tipo de vista distinto, se mapea en el store.

### Componentes y templates

- Control flow nuevo (`@if`, `@for` con `track`, `@switch`, `@defer`). Nada de `*ngIf` / `*ngFor`.
- Template y estilos en archivos separados salvo componentes muy pequeños.
- Nada de lógica en los templates más allá de leer signals y llamar métodos: lo derivado va en `computed`.
- `NgOptimizedImage` para todas las imágenes de producto.
- HTML semántico y accesible (WCAG 2.1 AA): etiquetas en todos los campos, foco visible, navegación por teclado, `alt` en imágenes, contraste suficiente, mensajes de error asociados al campo.

### Estilos

- Tailwind con los tokens del tema. **Ningún color, fuente ni tamaño fijo fuera del archivo de tema**: nada de `#7a1f2b` ni `text-[13px]` en los componentes.
- Tokens con nombres semánticos (`primary`, `surface`, `ink`, `muted`, `danger`), no de color (`burgundy`). La marca todavía puede cambiar, y debe bastar con editar el tema.
- Mobile first.
- **Sin separadores `·` ni `|` en la interfaz**, en el panel y en el sitio público, sin excepciones. Lo que separarían se resuelve con layout: renglones distintos, grupos, columnas o etiquetas. `npm run lint` lo revisa.

### Estado y datos

- Cada feature tiene su store con signals. El store expone signals de solo lectura y métodos con intención (`hideProduct(id)`, `savePriceRanges(ranges)`).
- Lecturas con `httpResource`: el `*.api.ts` devuelve el `HttpResourceRef` y el store lo expone como signals. Un cambio local, como un cambio optimista, se aplica con `resource.value.update`, sin volver a pedir los datos.
- Escrituras (guardar, crear, ocultar...) como métodos del `*.api.ts` que devuelven `Promise` (`firstValueFrom`). El store las espera con `async`/`await` y maneja el error en un `try`/`catch`.
- `Observable` solo para streams, como el polling del sync o los parámetros de la ruta, y se convierte a signals con `toSignal` en el borde.
- Los textos de la interfaz que arma el código (toasts, títulos, conteos, mensajes de validación) viven en el `*-labels.ts` de su feature, no en stores ni páginas. Los mensajes de error de la API viven en `core/errors`.
- Los filtros, la búsqueda, el orden y la página del catálogo viven en los query params de la URL, para que se puedan compartir y el botón Atrás funcione.
- Errores de la API: llegan como ProblemDetails con `errors: [{ code, value, position }]`. Se traducen a mensajes en español en **un solo lugar** de `core/`, y los formularios usan `position` para marcar la fila o el campo.

### Pruebas

- Componentes con Angular Testing Library, probando lo que ve y hace la usuaria (texto, roles, clics), no detalles internos.
- Stores y pipes con pruebas unitarias.
- Nombres de pruebas en inglés y descriptivos (`shows the WhatsApp button only when the store has a number`).
- Nada de llamadas reales a la API en pruebas unitarias.

## Diseño con Impeccable

`PRODUCT.md` y `DESIGN.md` (en la raíz) son el contexto de diseño. La identidad visual (logo, paleta y fuentes) viene de la entrega de un diseñador de branding; hasta que llegue:

- No se usan `typeset`, `colorize`, `bolder` ni `delight`, ni se deciden colores, fuentes o logo.
- Sí se usan `layout`, `distill`, `clarify`, `adapt`, `harden`, `audit`, `optimize` y `polish`, con los tokens actuales del tema.
- El hook de diseño está apagado. Antes de cada commit de diseño se corre el detector a mano contra los archivos cambiados (y contra la URL del dev server si aplica), y su resultado va en el resumen.
- `deslop-ui` (`.claude/skills/deslop-ui/`) se usa como lista de revisión junto con Impeccable: cada pantalla nueva o cambiada se revisa contra sus secciones. Excepciones de este proyecto, que mandan sobre la skill:
  - Nada importante va en tooltips, porque el panel se usa en celular. Si un texto secundario sobra, se borra.
  - Las marcas se muestran con su nombre, nunca con logo.
- Para que el detector y las capturas entren al panel, `npx playwright test --project=setup` inicia sesión con la cuenta de `web/.env.e2e.local` y guarda la sesión en `web/e2e/.auth/admin.json`, que git ignora. Las credenciales no se copian a ningún otro lado.

## Comandos

```
npm start                 # dev server con proxy a la API
npm test
npm run lint
npm run build
npm run e2e               # todas las e2e; requiere la API corriendo en local
npm run api:types         # regenera los tipos desde el OpenAPI de la API corriendo en local
```
