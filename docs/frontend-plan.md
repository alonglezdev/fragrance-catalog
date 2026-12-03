# Plan del frontend por fases

Mismo flujo que el backend: una fase por prompt, lint + pruebas + build en verde, resumen, revisión y un commit por fase en su propia rama. Los prompts están listos para pegar en Claude Code.

| Fase | Qué sale | Depende de |
| --- | --- | --- |
| 0 | Esqueleto del proyecto | - |
| 1 | Core: tipos de la API, HTTP, errores, precio, imágenes | 0 |
| 2 | Sistema de diseño | 0 |
| 3 | Catálogo público | 1, 2 |
| 4 | Admin: acceso y layout | 1, 2 |
| 5 | Admin: productos y alertas | 4 |
| 6 | Admin: reglas de precio | 4 |
| 7 | Admin: sincronización y ajustes | 4 |
| 8 | Pulido: e2e, accesibilidad, rendimiento, README | 3 a 7 |

Las fases 1 y 2 se pueden hacer en cualquier orden, igual que 5, 6 y 7.

---

## Fase 0: Esqueleto

**Prompt**

```
Lee web/CLAUDE.md, docs/frontend-spec.md y docs/frontend-plan.md. Haz solo la Fase 0 del frontend.

Crea el proyecto Angular en web/ con la versión estable más reciente del CLI:
- Standalone, zoneless, SSR con render híbrido, estilos en CSS, sin NgModules.
- web/ ya existe y contiene CLAUDE.md: si el CLI no acepta generar ahí, genera en una carpeta
  temporal y mueve el contenido, sin perder web/CLAUDE.md.
- Tailwind CSS v4 con un archivo de tema (src/styles/theme.css o similar) con los tokens
  provisionales de la sección 5 del spec, con nombres semánticos.
- ESLint (angular-eslint) + eslint-plugin-jsdoc + Prettier. El lint debe fallar con:
  comentarios // o /* */ que no sean TSDoc, comentarios HTML en templates, TSDoc faltante en
  lo exportado, any, y *ngIf/*ngFor. Si alguna regla no existe como regla de ESLint, crea un
  script pequeño en web/tools/ que lo revise y súmalo a npm run lint.
- Vitest como runner de pruebas y @testing-library/angular.
- tsconfig estricto con las opciones estrictas de Angular.
- proxy.conf.json para que /api vaya a la API local (toma el puerto https de
  src/FragranceCatalog.Api/Properties/launchSettings.json), aceptando el certificado de dev.
- La estructura de carpetas de web/CLAUDE.md, con un archivo .gitkeep donde aún no haya código.
- Rutas vacías: un placeholder público en / y uno en /admin cargado con lazy loading, con
  /admin configurado como render solo en el cliente.
- Scripts: start, build, test, lint, format.
- .gitignore para node_modules, dist y .angular.

En el CLAUDE.md de la raíz agrega una sección corta "Frontend" que diga que el frontend vive
en web/ y que sus reglas están en web/CLAUDE.md.

Sin código de negocio. Una prueba trivial que confirme que el runner funciona.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] `npm run lint` falla si agregas un `// hola` a cualquier archivo (pruébalo).
- [ ] No hay colores ni fuentes fuera del archivo de tema.
- [ ] `/admin` está en render de cliente y con lazy loading.
- [ ] Con la API corriendo, `npm start` y una petición a `/api/catalog/store` desde el navegador funcionan por el proxy.

---

## Fase 1: Core

**Prompt**

```
Haz solo la Fase 1 de docs/frontend-plan.md.

Tipos de la API:
- Agrega openapi-typescript y el script npm run api:types, que genera
  src/app/core/api/api-types.ts desde el OpenAPI de la API local. Genera el archivo y
  versiónalo. Exporta alias legibles para los DTOs que se usan (CatalogProduct, etc.).

Configuración y HTTP:
- Un InjectionToken para la URL base de la API, con valores por entorno; en SSR puede ser
  distinta a la del navegador.
- Interceptor que agrega withCredentials a /api/admin y /api/auth.
- Interceptor de errores que convierte las respuestas ProblemDetails en un tipo ApiError
  { status, errors: { code, value, position }[] } y deja pasar el resto.
- provideHttpClient con fetch y la caché de transferencia de SSR para las peticiones públicas.

Errores:
- Un mapa único código -> mensaje en español para todos los códigos de error que hoy puede
  devolver la API (revisa los enums de error del backend en src/). Código desconocido ->
  mensaje genérico. Una función que convierte un ApiError en mensajes listos para mostrar,
  conservando position.
- Prueba que falle si el backend tiene un código que el mapa no conoce no es posible desde
  aquí: en su lugar, lista en el resumen los códigos que encontraste.

Utilidades:
- Locale es-MX registrado.
- Pipe price: MXN en es-MX, sin decimales si el monto es entero y con dos si no
  (1390 -> $1,390; 1197.9 -> $1,197.90).
- Loader de imágenes para NgOptimizedImage que reemplaza el segmento /{ancho}w/ de las URLs
  del CDN por el ancho pedido, y deja intactas las URLs que no lo tengan.

Pruebas de los interceptores, el mapa de errores, el pipe y el loader.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Ningún DTO de la API está escrito a mano.
- [ ] Solo hay un lugar con mensajes de error.
- [ ] El pipe y el loader tienen casos raros cubiertos (cero, centavos, URL sin ancho).

---

## Fase 2: Sistema de diseño

**Prompt**

```
Haz solo la Fase 2 de docs/frontend-plan.md.

En src/app/shared/ui/ crea los componentes de presentación del sistema de diseño, usando
solo los tokens del tema:
- Button (variantes primary, secondary, ghost, danger; tamaños; estado loading y disabled;
  funciona como button o como enlace).
- Campos: text input, number input, select, checkbox, toggle, textarea. Todos con label,
  texto de ayuda y mensaje de error asociado (aria-describedby), y compatibles con el sistema
  de formularios elegido en web/CLAUDE.md.
- Card, Badge (neutral, success, warning, danger, sale), Spinner, Skeleton, EmptyState,
  Pagination, Dialog (con el elemento <dialog> nativo, foco atrapado y cierre con Esc),
  ConfirmDialog y Toast (un servicio en core/ para mostrarlos, el componente en shared/ui/).
- Tipografía y espaciado base en el tema: escala de títulos y texto.

Crea una ruta de desarrollo /dev/ui, disponible solo en desarrollo, que muestre todos los
componentes en sus variantes y estados, en fondo claro y oscuro, para revisarlos a ojo.

Pruebas con Testing Library de lo que se ve y se hace: roles, labels, estados disabled,
cierre del diálogo con Esc, errores asociados a su campo.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Abre `/dev/ui` en el celular (o modo responsive) y en fondo oscuro: todo se lee bien.
- [ ] Navega `/dev/ui` solo con el teclado: siempre se ve dónde está el foco.
- [ ] Ningún componente de `shared/ui/` inyecta servicios de datos.
- [ ] Cambiar `primary` en el tema cambia todos los botones, sin tocar componentes.

---

## Fase 3: Catálogo público

**Prompt**

```
Haz solo la Fase 3 de docs/frontend-plan.md, siguiendo la sección 3 de docs/frontend-spec.md.

- features/catalog con data-access (catalog.api.ts y catalog.store.ts), pages y components.
- Layout público con encabezado y pie; el nombre de la tienda y el WhatsApp vienen de
  /api/catalog/store.
- Páginas: inicio, listado y detalle, más la página no encontrada.
- El listado lee y escribe filtros, búsqueda, orden y página en los query params. Usa nombres
  en español en la URL (marca, genero, orden, pagina, q, oferta, precio-min, precio-max) y
  mapéalos a los parámetros de la API en un solo lugar. Cambiar un filtro regresa a la
  página 1. Debounce en la búsqueda.
- Estados de carga (skeletons), vacío y error con reintento en cada página.
- Detalle: galería deslizable, botón "Lo quiero" con whatsAppUrl (oculto si es null),
  404 de la API -> página no encontrada con status 404 también en SSR.
- SEO: Title y Meta por página, URL canónica, Open Graph y Twitter Card con la primera foto
  en el detalle.
- Imágenes con NgOptimizedImage y el loader de la Fase 1; la primera imagen visible con
  priority.

Pruebas: el store (mapeo de query params, regreso a página 1), las tarjetas, el botón de
WhatsApp oculto sin número, los estados vacío y error.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Filtra, comparte la URL en otra pestaña y se ve igual; Atrás regresa al filtro anterior.
- [ ] "Ver código fuente" del detalle muestra el HTML ya renderizado con título, precio y etiquetas Open Graph.
- [ ] Un slug que no existe responde 404, no 200.
- [ ] Ningún texto menciona al proveedor.

---

## Fase 4: Admin, acceso y layout

**Prompt**

```
Haz solo la Fase 4 de docs/frontend-plan.md, siguiendo la sección 4 ("Acceso" y "Rutas")
de docs/frontend-spec.md.

- features/admin/auth: página de login con correo, contraseña y Recordarme; mensajes para
  credenciales incorrectas y para 429.
- Servicio de sesión en core/auth con un signal de estado. Como la cookie es HttpOnly, el
  frontend no puede leerla: el estado de sesión se infiere de las respuestas (login exitoso,
  401). Si para saber si hay sesión al recargar hace falta un endpoint en la API (por ejemplo
  GET /api/auth/me), no lo agregues: descríbelo en el resumen y propón cómo seguir.
- Guard funcional para /admin que manda al login con returnUrl; interceptor que ante un 401
  en /api/admin limpia la sesión y redirige al login.
- Layout de admin mobile first con navegación a las seis secciones y cerrar sesión.
- Página de resumen (/admin) con placeholders para estado del sync y alertas; se llenan en
  las fases 5 y 7.

Pruebas: guard, interceptor de 401, formulario de login (validaciones, mensajes, Recordarme).
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Entrar directo a `/admin/precios` sin sesión lleva al login y, al entrar, regresa a `/admin/precios`.
- [ ] Recargar la página estando dentro no te saca del panel (o queda claro qué falta en la API).
- [ ] La navegación se usa bien con el pulgar en el celular.

---

## Fase 5: Admin, productos y alertas

**Prompt**

```
Haz solo la Fase 5 de docs/frontend-plan.md ("Productos" y "Alertas" en la sección 4 del spec).

- features/admin/products: lista con búsqueda, filtros, paginación en pantalla, costo,
  precio, ganancia, regla aplicada y estado. Acciones ocultar/mostrar y destacar/quitar
  destacado con actualización optimista y opción de deshacer en el toast; si la API falla,
  se revierte y se muestra el error.
- "Crear regla para este perfume" navega a /admin/precios con el perfume preseleccionado
  (query param); la página de precios lo usará en la Fase 6.
- features/admin/alerts: las dos listas de alertas con enlace al producto.
- En el resumen (/admin), el número de alertas con enlace.
- En celular, cada producto se ve como tarjeta compacta, no como tabla ancha.

Pruebas: filtros del store, actualización optimista y su reversión, render de alertas.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Con ~1,000 productos la lista sigue fluida al buscar y paginar.
- [ ] Ocultar un perfume se refleja de inmediato y en el catálogo público desaparece.

---

## Fase 6: Admin, reglas de precio

**Prompt**

```
Haz solo la Fase 6 de docs/frontend-plan.md ("Reglas de precio" en la sección 4 del spec).

- features/admin/pricing con tres bloques: configuración general, editor de rangos y
  excepciones (reglas por marca y por perfume).
- Editor de rangos como tabla editable; los errores de la API con position marcan su fila,
  los que no tienen position van arriba de la tabla.
- Formularios de regla: alcance (marca o perfume, con buscador), acción, valor, fechas
  opcionales y estado. Lee el query param de perfume preseleccionado de la Fase 5.
- Vista previa obligatoria: todo cambio que afecte precios llama a /api/admin/pricing/preview,
  muestra cuántos perfumes cambian y la lista (precio actual -> nuevo), y solo guarda al
  confirmar. Si la vista previa devuelve errores, se muestran en el formulario y no se
  puede confirmar.
- Mensajes de error del mapa de core/; nada de textos de error escritos en los componentes.

Pruebas: errores por fila en el editor de rangos, flujo vista previa -> confirmar -> guardar,
que no se pueda guardar sin vista previa, preselección del perfume.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Crea un hueco entre dos rangos: el error aparece arriba de la tabla, no en una fila.
- [ ] Pon un valor inválido en la tercera fila: se marca la tercera fila.
- [ ] No hay forma de cambiar precios sin ver antes la vista previa.

---

## Fase 7: Admin, sincronización y ajustes

**Prompt**

```
Haz solo la Fase 7 de docs/frontend-plan.md ("Sincronización" y "Ajustes" en la sección 4).

- features/admin/sync: botón Actualizar ahora (deshabilitado con un sync en cola o corriendo;
  mensaje claro ante 409), progreso del sync actual con etapa, barra, errores y tiempo
  estimado, historial paginado y detalle de cada run con sus errores.
- Polling de /api/admin/sync/current cada 3 segundos (constante) solo mientras hay algo en
  cola o corriendo; se detiene al terminar, al salir de la página y si la pestaña está oculta
  (se reanuda al volver). Al terminar, refresca el historial.
- En el resumen (/admin), el estado del último sync o el progreso del actual.
- features/admin/settings: formulario de ajustes del sync con los rangos permitidos visibles,
  y de la tienda con número de WhatsApp, plantilla, ayuda de marcadores y vista previa del
  mensaje con un perfume de ejemplo.

Pruebas: el polling (empieza, se detiene, se pausa con la pestaña oculta) con timers falsos,
el botón deshabilitado y el 409, los formularios de ajustes con errores de la API.
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Inicia un sync y deja la página abierta: el progreso avanza y el polling se detiene al terminar.
- [ ] Cambia de pestaña durante el sync: en la pestaña de red ya no hay peticiones hasta que regresas.
- [ ] Apretar dos veces "Actualizar ahora" no rompe nada.

---

## Fase 8: Pulido

**Prompt**

```
Haz solo la Fase 8 de docs/frontend-plan.md.

- Playwright con pruebas e2e de los flujos críticos contra la API local con datos de prueba:
  navegar el catálogo, filtrar, abrir un detalle y verificar el enlace de WhatsApp;
  login, cambiar una regla, ver la vista previa y guardar; iniciar un sync y ver el progreso.
  Documenta cómo preparar los datos y correrlas.
- Auditoría de accesibilidad con axe en las páginas principales (puede ir dentro de las
  pruebas de Playwright); corrige lo que encuentre.
- Revisa rendimiento y SEO de inicio, listado y detalle (presupuestos de tamaño en
  angular.json, imágenes, @defer donde convenga).
- Revisa todo web/ contra web/CLAUDE.md: comentarios, TSDoc, dependencias entre carpetas,
  lógica en templates, colores fuera del tema. Corrige y lista los cambios.
- Sección "Frontend" en el README de la raíz: cómo correrlo, el proxy, regenerar tipos de la
  API, pruebas, e2e y notas para publicar (mismo sitio que la API, SSR).
Al terminar: lint, test, build, resumen y detente.
```

**Revisa**

- [ ] Las pruebas e2e pasan siguiendo solo el README.
- [ ] Lighthouse en móvil: 90+ en rendimiento, accesibilidad y SEO en las páginas públicas.
