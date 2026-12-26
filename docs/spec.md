# Spec: fragrance-catalog (backend, fase 1)

Catálogo de solo consulta. Muestra todo lo que el proveedor tiene disponible, con el precio de venta definido por la administradora. Los clientes compran por WhatsApp; no hay carrito ni pagos en esta fase.

## 1. Proveedor: Magna Perfumes

- Sitio: `https://magnaperfumes.com` (BigCommerce, storefront Catalyst con Next.js, HTML renderizado en servidor).
- Hay permiso del proveedor para usar sus fotos y datos.
- Índice de sitemap: `https://magnaperfumes.com/sitemap.xml`. Contiene sub-sitemaps; el de productos es `sitemap.xml?type=products&page=N` (puede haber varias páginas; se leen todas las que liste el índice).
- Fotos en `https://cdn11.bigcommerce.com/s-2vt02okold/images/stencil/{ancho}w/products/{productId}/{imageId}/{archivo}`.
  - El número después de `/products/` es el ID del producto en el proveedor.
  - Se puede pedir otro ancho cambiando `{ancho}w` (ej. `640w`, `1280w`).
- Precio: si hay oferta aparecen dos montos (normal y oferta, ej. `$3,269` y `$2,949`); si no, uno solo. Moneda MXN.
- Nombre de ejemplo: `Hawas Private Dulce Extrait de Parfum 100ml Unisex`, marca `Rasasi`.
- Disponibilidad: confirmada en la fase 3. Cada página trae `offers.availability` en el JSON-LD (`InStock` / `OutOfStock`). No se encontró ningún agotado publicado: lo más probable es que Magna oculte los agotados y desaparezcan del sitemap, con lo que el sync los marca como descontinuados.

Cada página de producto trae dos fuentes de datos estructurados:

- **JSON-LD `schema.org/Product`** (el bloque que tiene `offers`): nombre, marca, SKU, descripción en texto plano, una imagen con la plantilla `{:size}`, precio (`offers.priceSpecification.price`) y disponibilidad.
- **Datos embebidos de Catalyst** (payload de Next.js en `self.__next_f.push`): objeto del producto con `entityId`, `prices.basePrice`, `prices.salePrice`, `inventory.isInStock` y el campo propio `Género` (`Dama`, `Caballero`, `Unisex`).

### Datos a extraer por producto

| Campo | Regla |
| --- | --- |
| SupplierProductId | `entityId` del producto en BigCommerce (datos de Catalyst; si faltan, el número de `/products/{id}/` en la URL de la foto). **No se usa el SKU**: el proveedor puede editarlo y el sync tomaría el producto como nuevo. |
| SourceUrl | URL de la página. |
| Name | `name` del JSON-LD. |
| Brand | `brand.name` del JSON-LD. |
| RegularPrice | `prices.basePrice` de Catalyst. Sin datos de Catalyst: el precio del JSON-LD. |
| SalePrice | `prices.salePrice` de Catalyst, o null. Sin datos de Catalyst: null. |
| Images | Galería del HTML (selector en configuración), URLs únicas en orden, al ancho configurado. Si la galería no da nada, la imagen del JSON-LD. |
| Description | `description` del JSON-LD (texto plano), sin espacios al inicio ni al final. |
| Gender | Campo `Género` de Catalyst; si no viene, del nombre. En ambos: `Dama`/`Mujer` -> Women, `Caballero`/`Hombre` -> Men, `Unisex` -> Unisex; si no -> Unspecified. |
| SizeMl | Del nombre, primer patrón `(\d+)\s?ml`. Null si no aparece. |

Los patrones de tamaño y de palabras de género viven en `ProductNamePatterns` (dominio), compartidos por el lector de Magna y por el nombre para mostrar (sección 5).
| IsAvailable | `offers.availability` del JSON-LD es `InStock`. |

Validación de precio: el precio del JSON-LD debe coincidir con `prices.salePrice` o con `prices.basePrice` de Catalyst; en ambos casos se usan los dos precios de Catalyst. Si no coincide con ninguno, la página se reporta como error del sync para esa URL.

**Forma de una oferta sin verificar:** Magna no tenía productos en oferta al construir el parser, así que no se ha visto cómo reporta el JSON-LD una oferta real (si muestra el precio de oferta o el normal); por eso la validación acepta ambos. La primera vez que aparezca una oferta, hay que guardar su página como `tests/FragranceCatalog.Infrastructure.Tests/Fixtures/Magna/product-on-sale.html`.

Selectores CSS, marcador del payload de Catalyst, nombre del campo de género y ancho de imagen: en configuración (`MagnaOptions`), no en código.

### Reglas de scraping

- Pausa entre peticiones y timeout por petición: se leen de `SyncSettings` (sección 4.1) al iniciar cada sync.
- Reintentos con backoff ante errores transitorios (5xx, timeouts).
- User-Agent, URL del sitemap y selectores CSS: en `appsettings` (`MagnaOptions`). Son ajustables sin tocar código, pero no desde el panel, porque un valor mal puesto rompe el sync completo y eso le toca al desarrollador.

## 2. Sincronización

- Corre automático una vez al día a la hora de `SyncSettings` (default 4:00 a.m.), siempre en hora de `America/Mexico_City` (zona fija, definida en un solo lugar: `SyncSettings.TimeZoneId`), y bajo demanda con un endpoint del admin. El sync automático se puede apagar.
- Nunca corren dos syncs al mismo tiempo.
- Pasos:
  1. Leer todas las URLs de productos del sitemap.
  2. Leer y parsear cada producto. Si uno falla, registrar el error y continuar.
  3. Comparar con el catálogo. Si el dominio rechaza un producto o su marca (por ejemplo, un nombre que no produce slug), ese producto queda fuera de los cambios y se registra como error de su URL. Los demás continúan.
  4. Si el porcentaje de productos que fallan (páginas que no se pudieron leer más productos rechazados) es **mayor** a `SyncSettings.FailureThresholdPercent` (default 20), el sync se marca `Failed` y **no se aplica ningún cambio** a la base de datos.
  5. Si no, aplicar en una transacción:
     - Producto nuevo -> crearlo (marca nueva -> crearla).
     - Producto existente -> actualizar datos; si cambió el precio, agregar fila a `SupplierPrice`.
     - Producto que ya no está en el sitemap -> `IsDiscontinued = true` (nunca se borra).
     - Producto descontinuado que vuelve a aparecer -> `IsDiscontinued = false`.
  6. `IsHidden` e `IsFeatured` los controla la administradora; el sync **nunca** los modifica.
- Cada ejecución guarda un `SyncRun` con: inicio, fin, disparador (Scheduled / Manual), estado (Running / Succeeded / Failed), conteos (creados, con cambio de precio, descontinuados, reactivados, errores) y log de errores por URL.
- Ciclo del `SyncRun`:
  - Se guarda como `Running` al empezar, para que el sync se vea mientras trabaja.
  - Al terminar se cierra en la misma fila como `Succeeded` o `Failed`; no se crea un run nuevo.
  - Un sync cancelado se cierra como `Failed`, con un error `sync` que lo indica.
  - Al empezar un sync, los runs que sigan en `Running` (por ejemplo, porque la API se reinició) se cierran como `Failed`, con un error que indica que se interrumpieron.
  - Lo mismo ocurre al arrancar la API, antes de que el servidor de jobs tome trabajo, para que "Actualizar ahora" no quede bloqueado tras un reinicio. Esto supone una sola instancia de la API.
  - "Actualizar ahora" con un run en `Running` responde 409 y no encola otro sync. El job no se reintenta solo y no corre dos veces a la vez.
- Progreso del sync:
  - El run pasa por tres etapas, siempre en este orden y sin volver atrás: `ReadingSitemap` (leer el sitemap), `DownloadingProducts` (descargar cada página) y `ApplyingChanges` (comparar y guardar).
  - Guarda el total de páginas de producto, cuántas lleva procesadas (leídas o fallidas), cuándo empezó la descarga y la hora del último avance. Los conteos solo crecen.
  - Un cambio de etapa se guarda en el momento. El avance de las descargas se guarda como máximo cada 5 segundos, para no escribir una fila por página.
  - Los errores por URL se guardan junto con cada guardado de progreso. Si la API se cae a mitad de un sync, el run interrumpido conserva los errores que llevaba.
  - El historial (lista y detalle) incluye la etapa y los conteos de cada run.
- `GET /api/admin/sync/current` (admin) muestra el sync en curso para el panel:
  - `Queued`: hay un sync encolado en el servidor de jobs y todavía no tiene run.
  - `Running`: id del run, etapa, total, procesados, errores, porcentaje, inicio y tiempo estimado restante.
  - `204 No Content`: no hay nada encolado ni corriendo.
  - El tiempo estimado sale del ritmo real (páginas procesadas entre el tiempo transcurrido desde que empezó la descarga), no de la pausa configurada. Es `null` con menos de 10 páginas procesadas y fuera de la etapa de descarga.

## 3. Precio de venta

El precio de venta **no se guarda**: se calcula con `PriceCalculator` cada vez, a partir del costo y las reglas vigentes.

### Costo

`Cost = SalePrice ?? RegularPrice` del precio más reciente del proveedor.

### Regla base (una activa a la vez)

- **Ranges**: lista de rangos de costo. Cada rango: `MinCost` (inclusivo), `MaxCost` (exclusivo, null = sin límite), `Action` (`AddAmount` o `AddPercent`), `Value`.
  - Validación al guardar: el primer rango empieza en 0, no hay huecos ni traslapes, solo el último tiene `MaxCost` null.
  - Config inicial: `[0, 1000) +$200` y `[1000, ∞) +$300`.
- **Percent**: un porcentaje para todo (`BasePercent`, ej. 10).
- Cambiar de estrategia no borra los rangos.

### Excepciones (`PricingRule`)

- `Scope`: `Brand` o `Product`.
- `Action`: `AddAmount`, `AddPercent` o `FixedPrice`.
- `Value`: monto o porcentaje (puede ser 0; no negativo).
- `StartsAt` / `EndsAt` opcionales (fecha y hora, UTC). Fuera de ese rango la regla no aplica.
- `IsActive`.
- `ShowAsOffer` (default `false`): la regla se muestra a las clientas como oferta propia de la tienda (ver "Ofertas").
- Máximo una regla **activa** por marca y una por producto.
- Desactivar una regla la conserva; también se puede **eliminar** de forma definitiva.

### Orden de cálculo

1. Buscar regla aplicable: Product, si no hay -> Brand, si no hay -> base. **Las reglas no se suman.**
2. Aplicar la acción. Los porcentajes se redondean a 2 decimales (`AwayFromZero`).
3. Aplicar redondeo (`RoundingMode` en settings):
   - `None`: sin cambio.
   - `UpToNearestTen`: hacia arriba al múltiplo de 10 (975 -> 980, 1070 -> 1070).
   - `EndsInNine`: el menor valor >= precio cuyo último dígito entero sea 9 (1372 -> 1379, 1389 -> 1389, 1390 -> 1399). Los decimales se descartan hacia arriba antes (1389.10 -> 1399).
   - `FixedPrice` **no** se redondea.
4. Resultado: precio final, ganancia (`precio - costo`), regla aplicada (tipo + id), bandera `IsLowProfit` cuando ganancia < `MinProfit` (default 100) y `CompareAtPrice` (ver "Ofertas"). Ganancia baja o negativa **no** bloquea nada.

### Ofertas

- Una oferta es una regla con `ShowAsOffer`. Las rebajas del proveedor **no** son ofertas para las clientas: solo bajan el costo.
- Cuando la regla aplicada tiene `ShowAsOffer`, `PriceCalculator` calcula también `CompareAtPrice`: el precio que tendría el perfume sin esa regla, con el mismo redondeo.
  - Si la regla aplicada es de perfume: el precio con la regla de su marca vigente; si no hay, con la regla base.
  - Si la regla aplicada es de marca: el precio con la regla base.
- `CompareAtPrice` solo existe si es **mayor** que el precio final; si no, es `null` (una "oferta" que no baja el precio no se muestra como oferta).
- Una regla vencida, inactiva o fuera de su ventana no aplica, así que tampoco da `CompareAtPrice`.

### Casos de prueba obligatorios (redondeo None salvo que se diga)

| Costo | Configuración | Precio esperado |
| --- | --- | --- |
| 775 | Rangos iniciales | 975 |
| 1089 | Rangos iniciales | 1389 |
| 1000 | Rangos iniciales | 1300 (límite inclusivo) |
| 999.99 | Rangos iniciales | 1199.99 |
| 1089 | Percent 10 | 1197.90 |
| 1089 | Percent 10, UpToNearestTen | 1200 |
| 775 | Rangos iniciales, UpToNearestTen | 980 |
| 2949 | Regla de producto FixedPrice 3299 + regla de marca | 3299 |
| 2500 | Regla de marca AddPercent 8 | 2700 |
| 2500 | Regla de marca vencida (EndsAt pasado) | 2800 (base) |
| 2500 | Regla de marca AddAmount 100 como oferta | 2600, `CompareAtPrice` 2800 |
| 2500 | Regla de producto FixedPrice 2600 como oferta + regla de marca AddPercent 8 | 2600, `CompareAtPrice` 2700 |
| 2500 | Regla de marca AddAmount 500 como oferta (no baja el precio) | 3000, `CompareAtPrice` null |
| 2500 | Regla de marca AddAmount 100 como oferta, vencida | 2800 (base), `CompareAtPrice` null |

## 4. Administración

- Dos usuarios admin, creados por seed desde configuración (no hay registro público). Cada cuenta tiene un nombre opcional (`Admin:Accounts:N:Name`): el seed lo guarda al crearla y lo actualiza al arrancar si cambió en la configuración; la contraseña de una cuenta existente nunca se toca.
- `GET /api/auth/me` devuelve `{ email, name }` de la sesión actual (`name` puede ser `null`).
- Sesión con cookie de Identity (`HttpOnly`, `Secure`, `SameSite=Lax`). "Recordarme" la hace persistente por 30 días, renovada con el uso; sin él, dura lo que la sesión del navegador. El login acepta 10 intentos por minuto por IP; el siguiente responde 429.
- El frontend y la API deben publicarse en el mismo sitio: el mismo dominio o subdominios del mismo dominio (por ejemplo `catalogo.ejemplo.com` y `api.ejemplo.com`). `SameSite` **no** se debe relajar a `None`: expondría los endpoints del admin a peticiones desde otros sitios (CSRF).
- Casos de uso:
  - Leer y guardar `PricingSettings` (estrategia activa, porcentaje, redondeo, ganancia mínima, % de alerta de costo) y rangos.
  - **Ganancia general**: `PUT /api/admin/pricing/general` con `{ settings, ranges }` guarda los ajustes y la tabla de rangos en una sola transacción. Valida lo mismo que guardarlos por separado y devuelve todos los errores juntos; si hay cualquier error, no guarda ninguno de los dos. `ranges` es opcional: si es `null`, la tabla actual no cambia. Responde `{ settings, ranges }` como quedaron. Los endpoints por separado (`PUT /api/admin/settings/pricing` y `PUT /api/admin/pricing/ranges`) se mantienen.
  - Crear, editar (incluido `ShowAsOffer`), activar/desactivar y eliminar reglas por marca o producto. Eliminar (`DELETE /api/admin/pricing/rules/{id}`) es definitivo y responde 404 si la regla no existe. Cada regla se devuelve con `TargetName`, el nombre de la marca o del perfume al que aplica, y `ShowAsOffer`.
  - Listar todas las marcas (id, nombre y slug, ordenadas por nombre), tengan o no productos visibles, para crear reglas por marca y filtrar productos (`GET /api/admin/brands`).
  - **Vista previa**: dado un cambio propuesto (settings, rangos, regla nueva, edición de una regla, o activar/desactivar una regla existente con `ruleActivation { ruleId, isActive }`, o eliminarla con `ruleRemoval { ruleId }`), devolver cuántos productos cambian y la lista con precio actual vs nuevo, y `CompareAtPrice` actual vs nuevo (`currentCompareAtPrice`, `proposedCompareAtPrice`), sin guardar. Un perfume cuenta como cambio si cambia su precio o su `CompareAtPrice`, porque la clienta ve los dos. El cuerpo de `PUT /api/admin/pricing/general` también es una vista previa válida, porque usa los mismos campos `settings` y `ranges`. Activar o desactivar en la vista previa pasa las mismas validaciones que hacerlo de verdad: la regla debe existir y, al activarla, su marca o producto no puede tener otra regla activa. Eliminar en la vista previa solo pide que la regla exista.
  - Listar productos para admin: nombre y `DisplayName` (ver sección 5), marca (`BrandId` y nombre), género, tamaño (`SizeMl`), costo, precio, `CompareAtPrice`, ganancia, regla aplicada, disponibilidad, oculto, destacado y foto principal (`MainImageUrl`, la primera foto o `null`). Filtros: búsqueda, marca, solo ganancia baja, incluir descontinuados.
  - Ocultar / mostrar y destacar / quitar destacado.
  - Disparar sync manual, ver historial de `SyncRun` y el detalle de uno.
  - Leer y guardar `SyncSettings` (sección 4.1).
  - Leer y guardar `StoreSettings` (sección 4.2).
  - Alertas: productos con ganancia menor a `PricingSettings.MinProfit`, y productos cuyo costo cambió (subió o bajó) más de `PricingSettings.CostChangeAlertPercent` (default 15) en el último sync.

### Errores de la API

- Los errores esperados responden ProblemDetails (`application/problem+json`) con una lista `errors`; cada elemento es `{ code, value, position }`. `code` es un nombre estable (`RangesHaveGap`, `DuplicateActiveRule`); `value`, el dato que lo causó, si hay; y `position`, la fila de la lista enviada a la que pertenece, o `null`.
- El status sigue al error más específico: 404 si algo no existe, 409 si choca con el estado actual y 400 si es de validación. Login: 401 por credenciales y 429 por demasiados intentos.
- El documento OpenAPI declara en cada endpoint las respuestas de error que puede dar, con el esquema `ApiProblemDetails`, y publica todos los códigos posibles como el enum `ApiErrorCode`. El frontend genera esos tipos en vez de escribirlos a mano.
- Las respuestas que no salen de las validaciones de la API (sin sesión, JSON inválido) también son ProblemDetails, pero sin `errors`.
- Los números del JSON son estrictos: un número enviado como texto (`"1390"`) se rechaza como JSON inválido.

### 4.1 Parámetros ajustables

Ningún número de negocio u operación vive fijo en el código. Los que ella puede cambiar desde el panel:

| Parámetro | Dónde | Default | Rango permitido |
| --- | --- | --- | --- |
| Estrategia base, % global, redondeo | PricingSettings | Ranges, 10%, None | % entre 0 y 500 |
| Ganancia mínima para alerta | PricingSettings | $100 | 0 o más |
| % de cambio de costo para alerta | PricingSettings | 15 | 1 a 100 |
| Sync automático encendido | SyncSettings | Sí | - |
| Hora del sync diario | SyncSettings | 04:00 | cualquier hora, en minutos exactos, siempre en hora de Ciudad de México |
| % máximo de fallas antes de cancelar | SyncSettings | 20 | 1 a 100 |
| Pausa entre peticiones | SyncSettings | 1000 ms | 250 a 10000 ms |
| Timeout por petición | SyncSettings | 30 s | 5 a 120 s |

- Al guardar `SyncSettings`, el job diario se reprograma (o se quita si se apagó) sin reiniciar la API.
- Un sync que ya está corriendo termina con los valores con los que empezó; los nuevos aplican desde el siguiente.
- Los valores fuera de rango se rechazan con un error claro.

### 4.2 Datos de la tienda y WhatsApp

Los clientes no compran en el catálogo: cada perfume tiene un botón que abre WhatsApp hacia el número de la tienda con un mensaje ya escrito. Todo se edita desde el panel en `StoreSettings`.

| Campo | Default | Validación |
| --- | --- | --- |
| StoreName | `Noreli` | 1 a 80 caracteres |
| WhatsAppNumber | vacío | Solo dígitos, con lada de país, 10 a 15 dígitos (ej. `523312345678`). Al guardar se quitan espacios, guiones, paréntesis y `+`. |
| WhatsAppMessageTemplate | `Hola, me interesa el {perfume} ({precio})` | 1 a 500 caracteres. Solo se permiten los marcadores de abajo; uno desconocido se rechaza. |
| InstagramUrl | vacío (null) | Opcional. URL absoluta con `https` y host `instagram.com` o `www.instagram.com`, hasta 200 caracteres. |
| FacebookUrl | vacío (null) | Opcional. URL absoluta con `https` y host `facebook.com` o `www.facebook.com`, hasta 200 caracteres. |
| BusinessHours | vacío (null) | Opcional. Texto corto, hasta 80 caracteres (ej. `Lunes a sábado de 10 a 7`). |

Marcadores del mensaje:

| Marcador | Valor | Ejemplo |
| --- | --- | --- |
| `{perfume}` | Marca + nombre | Rasasi Hawas Private Dulce Extrait de Parfum 100ml Unisex |
| `{marca}` | Marca | Rasasi |
| `{tamaño}` | Tamaño, o vacío si no hay | 100ml |
| `{precio}` | Precio de venta en formato `es-MX`, sin decimales si son ,00 | $1,390 |

- Los marcadores en inglés de antes (`{product}`, `{brand}`, `{size}`, `{price}`) se siguen aceptando, para no romper mensajes guardados. La API devuelve siempre los nuevos y al guardar los convierte; el largo máximo se mide después de convertir. El mensaje sembrado en la base conserva los de antes, porque cambiarlo pediría una migración que pisaría el mensaje de la tienda.
- El backend arma el enlace: `https://wa.me/{WhatsAppNumber}?text={mensaje codificado para URL}`. Así el frontend no repite la lógica y se puede probar.
- Si `WhatsAppNumber` está vacío, el enlace es `null` y el frontend oculta el botón.
- Para contactar a la tienda sin un perfume (por ejemplo, desde el pie del catálogo), el backend arma también el enlace al chat sin mensaje: `https://wa.me/{WhatsAppNumber}`, o `null` si no hay número.
- `InstagramUrl`, `FacebookUrl` y `BusinessHours` se guardan sin espacios a los lados y un valor vacío se guarda como `null`. `GET /api/catalog/store` los expone tal cual (`null` si no están configurados), para que el pie del catálogo muestre solo lo que existe.

## 5. Catálogo público

- Solo productos con `IsAvailable && !IsDiscontinued && !IsHidden`.
- Listado paginado con búsqueda por palabras: el texto se separa en palabras y cada una debe aparecer en el nombre del producto o en el de la marca, en cualquier orden, sin distinguir mayúsculas ni acentos (`carolina herrera 212`, `locion` encuentra `Loción`; muchos nombres de Magna no incluyen la marca). La búsqueda del admin usa la misma regla. Y filtros: marca, género, rango de precio de venta, solo en oferta (`IsOnSaleOnly`: productos con `CompareAtPrice`) y solo estuches (`IsGiftSetOnly`: productos que `ProductGiftSet.Of(Name, BrandName)` reconoce como estuche, el mismo criterio que llena `IsGiftSet`).
- Detalle por slug: nombre, marca, género, tamaño, si es estuche con sus piezas, descripción, fotos, precio final, y la familia olfativa y las notas de la descripción.
- **Notas olfativas**: calculadas al vuelo (no se guardan) por la función pura `ProductFragranceNotes.Of(Description)`, que devuelve `Family`, `TopNotes`, `HeartNotes`, `BaseNotes` y la descripción sin esos campos:
  - Lee los campos rotulados `Familia olfativa:`, `Notas de salida:` / `Nota de salida:` / `Salida:`, y lo mismo para corazón y fondo, sin distinguir mayúsculas ni acentos. Los rótulos sueltos (`Salida:`) solo cuentan al inicio de una línea o de un punto `•`. Cada campo termina en el fin de línea, en el siguiente `•` o en el siguiente rótulo, así que entiende una línea por campo, campos unidos con `•` y varios campos en una misma línea.
  - Las notas se separan por coma (fuera de paréntesis); la "y" solo separa en el último tramo de una lista que ya tiene comas (`Mango, coco y maracuyá` → tres notas; `Acorde de pistache salado y cremoso` → una). Empiezan con mayúscula. Se corta la explicación que sigue a las notas (`..., que aportan frescura`, `..., entregando una base`, `... crean una base cálida`, `— un bouquet...`). Si Magna cortó el texto con `...` después de una coma se conservan las notas completas; si lo cortó a mitad de una nota, esa nota se descarta.
  - La descripción pierde esos campos, el rótulo `Detalles del producto:` y los encabezados que quedan vacíos (`Notas olfativas:`); el resto de las líneas (`Presentación:`, `Marca:`...) se conserva, una por línea.
  - Si no encuentra familia ni notas, todo queda vacío (`Family` null, listas vacías) y la descripción no cambia.
- **Descripción del detalle**: después de las notas, la función pura `ProductDescription.Of(Description, GiftSet)` la deja un párrafo por línea:
  - Las viñetas `•` del proveedor se separan en líneas.
  - En un estuche se quitan las líneas `Presentación:`, `Contenido:` e `Incluye:`, las líneas que solo nombran una pieza (`Gel de Ducha 75ml`, o `Loción...` cortada por el proveedor) y las oraciones que dicen lo que incluye (`Este estuche de 3 piezas incluye...`, `La presentación incluye...`), porque la página ya muestra "Incluye". Si no queda nada, la descripción va vacía.
  - Lo demás no se toca; una descripción que el proveedor cortó a media frase se queda así.
- **Perfumes relacionados** (`GET /api/catalog/products/{slug}/related`): hasta 8 perfumes visibles con el mismo DTO del listado, sin el perfume actual. Primero los de la misma familia olfativa y el mismo género: hasta 3 de la misma marca y luego los de otras marcas. Si no se llega a 8, se completa con más de la misma marca en esa familia y después con la misma marca en otras familias. Dentro de cada grupo va primero el precio de venta más cercano al del perfume actual, luego el nombre. El 8 y el 3 son constantes de `ListRelatedProducts`. Las familias se comparan sin distinguir mayúsculas, acentos, guiones ni el punto final (`Floral Frutal` = `floral-frutal.`); sinónimos como `Floral afrutada` cuentan como otra familia. Un slug que no existe o no es visible responde 404 como el detalle.
- **Nombre para mostrar (`DisplayName`)**: listado, detalle y el listado de productos del admin traen `Name` (el nombre completo, sin cambios) y `DisplayName`, calculado al vuelo (no se guarda) por la función pura `ProductDisplayName.Of(Name, BrandName, SizeMl, Gender)`:
  - En un estuche (ver abajo) parte del título del estuche, sin su lista de piezas y sin `Estuche N Piezas` ni `+ Travel`, porque la línea de abajo ya dice "Estuche de N piezas": `212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml` → `212 Heroes EDP`; `Stallion Blue + Travel 20ml EDP 100ml Caballero` → `Stallion Blue EDP`. Al final lleva la concentración del frasco principal, que Magna escribe en la primera pieza, porque el mismo estuche puede existir en dos (`Million Gold Intense Parfum` y `Million Gold Intense EDP`); si el título ya la trae no se repite, y si la primera pieza no la dice no se agrega nada. Si no quedaría nada más que la concentración, se conserva la marca: `Ferrioni EDP`.
  - Quita el tamaño (mismo patrón que `SizeMl`, junto con un `c/u` que lo siga) solo si el nombre trae un único tamaño, igual a `SizeMl`, y no es un set unido con `+`; en un set cada tamaño describe una pieza distinta y se conserva.
  - Quita `by <marca>` cuando lo que sigue a `by` es la marca del propio producto, sin distinguir mayúsculas y terminando en un límite de palabra (`Libre by Yves Saint Laurent` → `Libre`). Si sigue otro nombre (`Dolce by D&G` de Dolce & Gabbana, `Si by Armani` de Giorgio Armani), se conserva, porque entonces es parte del nombre del perfume.
  - Quita la marca del propio producto cuando el nombre empieza con ella como palabras completas, sin distinguir mayúsculas (`Lattafa Asad` → `Asad`), para que la tarjeta no la repita debajo de la línea de marca. Si después sigue `by` (`Guess by Marciano`), se conserva, porque entonces es parte del nombre de la línea. También se conserva si después de quitarla solo quedaría la concentración (EDP, EDT, EDC, Parfum, Extrait, Eau de Parfum, Eau de Toilette, Cologne, Elixir, Intense y combinaciones como Parfum Intense; sin distinguir mayúsculas): `Coach EDP 90ml Dama` → `Coach EDP`.
  - Quita las palabras sueltas del género del propio producto (`Dama`/`Mujer` en Women, `Caballero`/`Hombre` en Men, `Unisex` en Unisex), sin distinguir mayúsculas. Con `Unspecified` no quita ninguna.
  - Limpia espacios dobles, espacios dentro de paréntesis, paréntesis vacíos y separadores sobrantes (`-`, `/`, `|`, `,`, `+`) al inicio o al final. Conserva todo lo demás (EDP, EDT, Extrait, Estuche...).
  - Si queda vacío, usa `Name`.
  - El mensaje de WhatsApp (`{perfume}`) usa `Name`, para que la dueña identifique el perfume exacto.
  - El título de la página y del enlace compartido es la marca más `DisplayName` (sin repetir la marca si el nombre ya empieza con ella): `Carolina Herrera 212 Heroes EDP en Noreli`. La descripción del enlace empieza con el nombre completo (`Name`), para que no se pierdan palabras de búsqueda, y sigue con la descripción.
- **Estuches (`IsGiftSet`, `PieceCount`, `Pieces`)**: listado y detalle los traen, calculados al vuelo (no se guardan) por la función pura `ProductGiftSet.Of(Name, BrandName)`. En un estuche `SizeMl` describe solo una pieza, así que el frontend muestra "Estuche de N piezas" en lugar del tamaño. Reconoce tres formas del nombre:
  - `X Estuche N Piezas [género] A + B + C` (también `X Navidad Estuche N Piezas`): título hasta `Piezas`, `PieceCount` = N y las piezas separadas por `+`.
  - Perfume con tamaño de viaje, `X + Travel [tamaño] [concentración tamaño] [género]`: título `X + Travel` (el nombre mostrado queda `X`), 2 piezas (`EDP 100ml`, `Travel 20ml`).
  - Trío de un mismo tamaño, `X (A, B y C 100ml c/u)`: título `X`, una pieza por perfume con su tamaño (`Dulce 100ml`).
  - Las piezas pierden las palabras de género y el `by <marca>` del propio producto, y un tamaño pegado a su palabra recupera el espacio (`Miniatura7.5ml` → `Miniatura 7.5ml`). Las erratas del proveedor (`Minuatura`, `Miniaura`) se conservan. El género del estuche no se corrige aunque sus piezas parezcan de otro.
  - En lo que no es estuche: `IsGiftSet` es `false`, `PieceCount` es `null` y `Pieces` está vacía.
- Listado y detalle incluyen `CompareAtPrice` (precio tachado de una oferta de la tienda, o `null`) e `IsOnSale`, que es `true` exactamente cuando hay `CompareAtPrice`. Las rebajas del proveedor no marcan `IsOnSale`. Ninguno expone costos.
- Endpoints de marcas y destacados.
- Cada producto (en listado y detalle) incluye `WhatsAppUrl` armado según la sección 4.2.
- Endpoint de datos de la tienda: nombre, si hay WhatsApp configurado y `WhatsAppUrl`, el enlace al chat sin mensaje de la sección 4.2 (sin exponer el template).
- **Nunca** exponer costo, ganancia, regla, URL o nombre del proveedor.
- El filtro y orden por precio usan el precio calculado. Con unos cientos de productos se puede calcular en memoria; si crece se agrega una columna cacheada.

## 6. Modelo de datos

| Entidad | Campos |
| --- | --- |
| Supplier | Id, Name, BaseUrl, IsActive |
| Brand | Id, Name, Slug (único) |
| Product | Id, SupplierId, SupplierProductId, SourceUrl, Name, Slug (único), BrandId, Gender, SizeMl?, Description, IsAvailable, IsDiscontinued, IsHidden, IsFeatured, CreatedAt, LastSeenAt. Único: (SupplierId, SupplierProductId) |
| ProductImage | Id, ProductId, Url, SortOrder |
| SupplierPrice | Id, ProductId, RegularPrice, SalePrice?, CapturedAt |
| PricingSettings | Id (fila única), ActiveBaseStrategy, BasePercent, RoundingMode, MinProfit, CostChangeAlertPercent |
| StoreSettings | Id (fila única), StoreName, WhatsAppNumber, WhatsAppMessageTemplate, InstagramUrl?, FacebookUrl?, BusinessHours? |
| SyncSettings | Id (fila única), IsDailySyncEnabled, DailySyncTime, FailureThresholdPercent, DelayBetweenRequestsMs, RequestTimeoutSeconds |
| PriceRange | Id, MinCost, MaxCost?, Action, Value |
| PricingRule | Id, Scope, BrandId?, ProductId?, Action, Value, StartsAt?, EndsAt?, ShowAsOffer, IsActive, CreatedAt |
| SyncRun | Id, StartedAt, FinishedAt?, Trigger, Status, CreatedCount, PriceChangedCount, DiscontinuedCount, ReactivatedCount, ErrorCount |
| SyncRunError | Id, SyncRunId, Url, Message |

Dinero: `numeric(12,2)`. Fechas: `timestamptz` en UTC.
