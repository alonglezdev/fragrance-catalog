# Spec: fragrance-catalog (frontend, fase 1)

Una sola app de Angular con dos partes: el **catálogo público** para las clientas y el **panel de administración** para la dueña (y un segundo admin). La API ya existe; este documento describe solo el frontend. El contrato exacto de cada endpoint sale del OpenAPI de la API.

## 1. Principios

- **Voz:** español de México, tuteando, cálido y elegante, sin emojis. Nunca se menciona al proveedor.
- **Mobile first:** la mayoría de las clientas llegan desde WhatsApp e Instagram en el celular, y la dueña administra desde su teléfono.
- **Marca configurable:** la identidad visual todavía puede cambiar. Colores, fuentes, radios y sombras viven en un solo archivo de tema; el nombre de la tienda viene de la API (`/api/catalog/store`), nunca escrito en el código.
- **Accesible:** WCAG 2.1 AA.
- **Rápido:** el catálogo debe sentirse inmediato en datos móviles. Meta: Lighthouse 90+ en rendimiento, accesibilidad y SEO en las páginas públicas.

## 2. Arquitectura y despliegue

- Rutas públicas con SSR (mejor SEO y vistas previas al compartir enlaces). Rutas de `/admin` solo en el cliente: no necesitan SEO y así la cookie de sesión nunca pasa por el servidor de SSR.
- El frontend y la API se publican en el **mismo sitio** (mismo dominio o subdominios del mismo dominio), porque la cookie del admin es `SameSite=Lax` (ver `docs/spec.md`, sección 4).
- En desarrollo, el dev server de Angular hace proxy de `/api` a la API local, así el navegador ve un solo origen y no hace falta CORS.
- La URL base de la API es configurable por entorno. En el servidor de SSR puede ser distinta a la del navegador (por ejemplo, una dirección interna).
- Todas las peticiones a `/api/admin` y `/api/auth` van con credenciales (cookie).

## 3. Catálogo público

### Rutas

| Ruta | Página |
| --- | --- |
| `/` | Inicio |
| `/perfumes` | Listado con búsqueda y filtros |
| `/perfumes/:slug` | Detalle de un perfume |
| cualquier otra | Página no encontrada |

### Layout

- Encabezado con el nombre de la tienda (de la API), enlace al listado y buscador.
- Pie con el nombre de la tienda y enlace de contacto por WhatsApp si hay número configurado.

### Inicio

- Destacados (`/api/catalog/products/featured`). Si no hay destacados, la sección no se muestra.
- Marcas (`/api/catalog/brands`): cada una lleva al listado filtrado por esa marca.
- Acceso directo a "Dama", "Caballero" y "Unisex" (listado filtrado por género).

### Listado

- Búsqueda por texto (nombre y marca), filtros por marca, género, rango de precio y "en oferta", orden (nombre, precio menor a mayor, precio mayor a menor) y paginación de 24.
- **Todo vive en los query params** (`/perfumes?marca=lattafa&genero=caballero&orden=precio-asc&pagina=2`), para poder compartir el enlace y que Atrás funcione. Cambiar un filtro regresa a la página 1.
- La búsqueda espera a que la usuaria deje de escribir (debounce) antes de consultar.
- Tarjeta de producto: foto, marca, nombre, tamaño, precio y la etiqueta "En oferta" si aplica.
- Estados: cargando (esqueletos con la forma de las tarjetas), sin resultados (mensaje y botón para limpiar filtros), error (mensaje y botón para reintentar).

### Detalle

- Galería de fotos (deslizable en celular), marca, nombre, género, tamaño, descripción y precio.
- Botón principal "Lo quiero" que abre el `whatsAppUrl` del producto en una pestaña nueva. Si `whatsAppUrl` es null, el botón no se muestra.
- Perfume inexistente o no visible: página no encontrada (la API responde 404).
- SEO: título, meta descripción, URL canónica, y etiquetas Open Graph / Twitter con la primera foto, para que el enlace se vea bien al compartirlo por WhatsApp o Instagram.

### Precios

- Formato `es-MX` en MXN: `$1,390`, y con centavos solo si los tiene (`$1,197.90`). Un solo pipe para todo el sitio.

### Imágenes

- `NgOptimizedImage` con un loader propio para el CDN de las fotos: las URLs llevan el ancho en la ruta (`/stencil/1280w/`), así que el loader genera cada ancho del `srcset` reemplazando ese segmento.
- La primera foto visible de cada página es prioritaria (LCP); las demás cargan en diferido.

## 4. Panel de administración

### Acceso

- `/admin/login`: correo, contraseña y "Recordarme". Mensajes claros para credenciales incorrectas y para demasiados intentos (429).
- Todas las demás rutas de `/admin` requieren sesión. Sin sesión, o si la API responde 401, se redirige al login conservando la ruta a la que se quería ir.
- Cerrar sesión desde el menú.
- Layout de admin pensado para celular: navegación inferior o menú, encabezados cortos, acciones grandes.

### Rutas

| Ruta | Página |
| --- | --- |
| `/admin` | Resumen: estado del sync y alertas |
| `/admin/productos` | Productos |
| `/admin/precios` | Reglas de precio |
| `/admin/alertas` | Alertas |
| `/admin/sync` | Sincronización e historial |
| `/admin/ajustes` | Ajustes del sync y de la tienda |

### Resumen

- Estado del último sync (o el progreso del actual) y cuántas alertas hay, con enlaces a cada sección.

### Productos

- Lista con búsqueda, filtro por marca, "solo ganancia baja" e "incluir descontinuados".
- Cada producto muestra foto, nombre, marca, costo, precio de venta, ganancia, qué regla aplica y estado (disponible, oculto, destacado, descontinuado).
- Acciones: ocultar / mostrar, destacar / quitar destacado, y "crear regla para este perfume" (lleva a precios con el perfume ya elegido).
- La API devuelve todos los productos (~1,000): la paginación es en pantalla.
- Ganancia baja o negativa resaltada.

### Reglas de precio

- **Configuración general:** estrategia base (rangos o porcentaje), porcentaje global, redondeo, ganancia mínima y % de cambio de costo para alertas.
- **Editor de rangos:** tabla editable (agregar, quitar y editar filas). Los errores de la API marcan la fila exacta con `position`; los errores de la tabla completa (huecos, traslapes) se muestran arriba de la tabla.
- **Excepciones:** lista de reglas por marca y por perfume, con su acción, valor, fechas y estado. Crear, editar, activar y desactivar.
- **Vista previa obligatoria:** antes de guardar cualquier cambio de precios, se muestra cuántos perfumes cambian y la lista con precio actual y nuevo (`/api/admin/pricing/preview`). Se guarda solo al confirmar.

### Alertas

- Perfumes con ganancia menor al mínimo y perfumes cuyo costo cambió más del % configurado en el último sync, con enlace al producto.

### Sincronización

- Botón "Actualizar ahora". Se deshabilita mientras hay un sync en cola o corriendo; si la API responde 409, se explica que ya hay uno en curso.
- Progreso del sync actual (`/api/admin/sync/current`): en cola, o corriendo con etapa, barra de progreso, errores y tiempo estimado. Se consulta cada 3 segundos solo mientras hay algo en cola o corriendo, y se deja de consultar al terminar o al salir de la página.
- Historial paginado y detalle de cada run con sus conteos y la lista de errores por URL.

### Ajustes

- **Sync:** encendido, hora, zona horaria, % de fallas, pausa entre peticiones y timeout, con los rangos permitidos visibles en cada campo.
- **Tienda:** nombre, número de WhatsApp y plantilla del mensaje. Ayuda con los marcadores disponibles (`{product}`, `{brand}`, `{size}`, `{price}`) y una vista previa del mensaje con un perfume de ejemplo.

### Errores y confirmaciones

- Cada código de error de la API tiene su mensaje en español en un solo lugar. Un código desconocido muestra un mensaje genérico.
- Acciones que cambian precios públicos piden confirmación. Ocultar o destacar no, pero se pueden deshacer de inmediato.
- Los guardados exitosos muestran un aviso breve (toast).

## 5. Tema provisional

Valores iniciales del tema mientras se termina la identidad de Noreli. Se cambian solo en el archivo de tema.

| Token | Valor provisional | Uso |
| --- | --- | --- |
| `primary` | vino `#6B1E2E` | botones principales, acentos |
| `surface-dark` | `#141112` | secciones oscuras |
| `surface-light` | `#F7F3EF` | secciones claras |
| `ink` / `ink-inverse` | `#1C1718` / `#F7F3EF` | texto sobre claro / sobre oscuro |
| `accent` | plata `#B8B8BC` | detalles, bordes finos |
| `danger`, `success`, `warning` | por definir con contraste AA | estados |
| fuente display | por definir (serif elegante) | títulos |
| fuente de texto | por definir (sans legible) | todo lo demás |

El diseño alterna secciones oscuras y claras, y la foto del producto es la protagonista.

## 6. Preguntas abiertas

- ¿Se muestra la etiqueta "En oferta"? Por ahora sí, cuando la API dice `isOnSale`.
- Fuentes definitivas de la marca.
- ¿El inicio necesita algo más (texto de bienvenida, enlace a Instagram)?
