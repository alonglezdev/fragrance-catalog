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

- Encabezado con el nombre de la tienda (de la API), enlace al listado y buscador. En `/perfumes` el buscador del encabezado se oculta, porque el listado trae el suyo.
- Pie con el nombre de la tienda y enlace de contacto por WhatsApp si hay número configurado.

### Inicio

- Destacados (`/api/catalog/products/featured`). Si no hay destacados, la sección no se muestra.
- Marcas (`/api/catalog/brands`): cada una lleva al listado filtrado por esa marca.
- Acceso directo a "Dama", "Caballero" y "Unisex" (listado filtrado por género).

### Listado

- Búsqueda por texto (nombre y marca), filtros por marca, género, rango de precio y "en oferta", orden (nombre, precio menor a mayor, precio mayor a menor) y paginación de 24.
- **Todo vive en los query params** (`/perfumes?marca=lattafa&genero=caballero&orden=precio-asc&pagina=2`), para poder compartir el enlace y que Atrás funcione. Cambiar un filtro regresa a la página 1.
- En celular, búsqueda, orden y filtros van en una barra delgada que queda fija al bajar. El botón de filtros muestra cuántos hay activos y abre un panel inferior que se cierra con "Ver N perfumes"; los filtros activos se ven como chips que se quitan con un toque.
- El orden se llama "Ordenar por" para lectores de pantalla, sin etiqueta visible. Desde tablet es una caja de la misma altura que el buscador que muestra el orden elegido con prefijo ("Ordenar: Nombre", "Ordenar: Precio, menor a mayor"); la lista desplegada muestra las opciones sin prefijo. En celular es un ícono. Los campos de precio "Desde" y "Hasta" llevan el "$" dentro del campo, sin flechas para subir o bajar, y abren el teclado numérico.
- "Limpiar filtros" es un botón secundario (con borde) y conserva la búsqueda y el orden; la búsqueda se borra con la X del campo. Escribir en el buscador reemplaza la entrada del historial; cambiar filtros, orden o página agrega una.
- Un rango de precio invertido se marca como error en sus campos y no se aplica.
- El título y la descripción de la página dicen qué se está viendo ("Perfumes Lattafa para caballero"), también en SSR.
- La búsqueda espera a que la usuaria deje de escribir (debounce) antes de consultar.
- Tarjeta de producto: foto, marca, nombre, tamaño, precio y la etiqueta "En oferta" si aplica.
- Una página fuera de rango (`?pagina=999`) lleva a la última válida. Al volver de un perfume, el listado aparece en el mismo lugar.
- Estados: cargando (esqueletos con la forma de las tarjetas), sin resultados (mensaje, botón para limpiar filtros y, si hay número, enlace de WhatsApp), error (mensaje y botón para reintentar).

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
| `/admin/precios` | Reglas de precio (y sus subrutas, ver abajo) |
| `/admin/alertas` | Alertas |
| `/admin/sync` | Sincronización e historial |
| `/admin/ajustes` | Ajustes del sync y de la tienda |

### Resumen

- Una sola lista de pendientes, del más al menos urgente: pérdidas, ofertas programadas con pérdida, actualización fallida, actualización diaria apagada, excepciones por terminar y alertas. Cada uno con una acción y hasta tres ejemplos; solo el dinero perdido lleva color.
- Al final, la última y la próxima actualización (o el progreso de la actual). Lo que ya es un pendiente no se repite ahí.

### Productos

- Lista con búsqueda, filtros por marca, género y "Mostrar" (ocultos, destacados, con excepción, ganancia baja o con pérdida) e "Incluir descontinuados".
- Cada producto muestra foto, nombre, marca, costo, precio de venta, ganancia, qué regla aplica y, solo cuando hay algo que decir, su estado (oculto, destacado, sin existencias, descontinuado).
- Acciones: ocultar / mostrar, destacar / quitar destacado, y "crear regla para este perfume" (lleva a una excepción nueva con el perfume ya elegido).
- La API devuelve todos los productos (~1,000): la paginación es en pantalla.
- Ganancia baja o negativa resaltada.

### Reglas de precio

**Principios**

- Mobile first; en escritorio, los formularios van en una columna con ancho máximo, y el resumen y la revisión usan el ancho en columnas.
- Un solo botón principal por pantalla. Las acciones de cada excepción van en un menú ⋯.
- Textos cortos y en lenguaje de la dueña: nunca "estrategia base", "scope" ni "AddPercent".
- Ningún precio se calcula en el frontend: los precios nuevos salen siempre de la vista previa de la API (`/api/admin/pricing/preview`). La única excepción es el ejemplo ilustrativo de la ganancia general por porcentaje, que es texto explicativo.
- Todo cambio que afecte precios pasa por la pantalla de revisión antes de guardarse.

**Rutas**

| Ruta | Pantalla |
| --- | --- |
| `/admin/precios` | Resumen |
| `/admin/precios/ganancia-general` | Editar la ganancia general |
| `/admin/precios/excepciones/nueva` | Crear una excepción; `?perfume=<id>` preselecciona el perfume |
| `/admin/precios/excepciones/:id` | Editar una excepción |

Crear o editar una excepción son dos pasos dentro de la misma página (definir la regla y revisar), sin diálogos encimados.

**Resumen (`/admin/precios`)**

- Título "Precios".
- Grupo "Ganancia general", sin tarjeta, con la acción "Cambiar" (lleva a ganancia general). Resume la configuración en lenguaje simple:
  - Por rangos: una fila por rango en dos columnas, como "Cuesta menos de $1,000" y "+ $200" (con porcentaje: "+ 10%").
  - Por porcentaje: "Lo que cuesta + 50%".
  - Dos renglones pequeños con su etiqueta: "Redondeo" y "Avisarme si gano menos de".
- Grupo "Prueba con un perfume": buscador de perfumes con su foto. Al elegir uno muestra "Te cuesta", "Se vende en" y "Ganas" (sin color, en ámbar si es menor a la ganancia mínima o en rojo si pierde) y una sola línea "Regla usada: <descripción>", por ejemplo "Regla usada: excepción del perfume (precio fijo $1,350)", "Regla usada: excepción de Rasasi" o "Regla usada: ganancia general". Usa los datos de `/api/admin/products`.
- Sección "Excepciones", con el botón "Nueva excepción" junto al título.
  - Filtro en chips: "Activas (n)" (seleccionado al cargar) y "Todas (n)".
  - Una fila por excepción, que al tocarla la abre: badge "Oferta" si `showAsOffer`, el nombre (`targetName`) y una frase: "Siempre se vende en $1,350", "Lo que cuesta + 10%" o "Lo que cuesta + $150". Si tiene fecha de fin, "Termina el 31 de diciembre"; si tiene fecha de inicio futura, "Empieza el ..."; si está pausada, badge "Pausada".
  - Botón ⋯ por fila (con el nombre en su `aria-label`) con: Editar, Pausar o Reanudar, Eliminar.
    - Pausar y Reanudar llevan a la revisión con `ruleActivation`.
    - Eliminar una excepción activa lleva a la revisión con `ruleRemoval`, y el botón principal dice "Eliminar excepción". Eliminar una pausada solo pide confirmación.

**Ganancia general (`/admin/precios/ganancia-general`)**

- Encabezado con flecha para regresar y el título "Ganancia general".
- Texto: "Es lo que le sumas al costo de cada perfume que no tiene excepción."
- "¿Cómo quieres ganar?": dos opciones tipo tarjeta, sin descripción: "Según lo que cuesta" y "Un mismo porcentaje para todos". La elegida se marca con borde del color principal.
- Por porcentaje: campo "Porcentaje de ganancia" con "%" y debajo un solo ejemplo que se actualiza al escribir: "Con 50%, a un perfume que te cuesta $1,000 le sumas $500 de ganancia, y se vende en $1,500." Es texto ilustrativo con costo fijo de $1,000 y sin redondeo, hecho con una función pura del archivo de textos.
- Por rangos: el editor de rangos, con cada fila escrita como frase, agregar y quitar filas, los errores de la API con `position` en su fila y los de la tabla completa arriba de la tabla.
- Grupo "Detalles": "Redondear el precio" (select cuyas opciones muestran un ejemplo, como "Hacia arriba, a la decena ($1,640)"), "Avisarme si gano menos de" y "Avisarme si un costo cambia más de" (%).
- Pie fijo: botón principal "Revisar cambios" y debajo "Antes de guardar verás qué precios cambian." Lleva a la revisión.

**Nueva o editar excepción, paso 1**

- Encabezado: "Nueva excepción" (o "Editar excepción"), debajo "Paso 1 de 2", botón X para cerrar sin guardar y una barra de progreso al 50%.
- "¿Para qué es?": "Un perfume" o "Una marca" (tarjetas en dos columnas) y un buscador del perfume o la marca. Cambiar el tipo borra lo elegido. Al editar, el destino no cambia.
- "¿Cómo quieres el precio?": tres opciones con descripción corta:
  - "Costo + un monto": "Ej. le sumas $250 a cada uno."
  - "Costo + un porcentaje": "Ej. 10% de lo que te cuesta cada uno."
  - "Precio fijo": "Siempre el mismo precio, cueste lo que cueste."
  - Debajo, el campo del valor según la opción (Monto, Porcentaje o Precio).
- "Ejemplo", sin tarjeta, con un perfume del destino (el perfume elegido, o un perfume de la marca): "Te cuesta", "Hoy se vende en" y "Con esta excepción". El precio nuevo sale de la vista previa de la API, pedida con debounce; mientras carga, un skeleton.
- "Mostrar como oferta" (checkbox) con la ayuda "Tus clientas verán el precio normal tachado y la etiqueta "Oferta". Solo aplica si el nuevo precio es más bajo." y una mini tarjeta oscura como la del catálogo con la etiqueta, el precio normal tachado y el nuevo.
- "¿Cuándo? (opcional)": Desde y Hasta, con la nota "Sin fechas, aplica desde hoy hasta que la pauses."
- Pie fijo: botón principal "Siguiente: ver qué cambia". Los errores de validación de la API van en su campo; con errores no se avanza.

**Revisión (paso 2, compartida por todos los cambios de precio)**

- Encabezado con flecha para regresar al paso anterior, "Revisar cambios" y debajo, en dos renglones, "Paso 2 de 2" y "Nada se ha guardado todavía" (en ganancia general, pausar, reanudar y eliminar, sin "Paso 2 de 2"). Barra de progreso completa en el flujo de excepción.
- Resumen del cambio en renglones, por ejemplo "Rasasi", "Lo que cuesta + 10%", "Desde hoy hasta el 31 dic" y la etiqueta "Oferta".
- Bajo el título, cuántos perfumes quedan "Con pérdida" y cuántos "Con ganancia baja". Si cambian más de 100, se listan los primeros 100, se dice cuántos son y "Ver los N restantes" muestra los demás.
- Título "Cambian N perfumes" (o "Ningún precio cambia") y una fila por perfume: nombre, el precio de hoy y el de después en dos columnas ("Hoy" y "Después", sin tachar el de hoy), y "Ganas $X" sin color; si la ganancia nueva es menor a la mínima, "Ganarías $87, menos de $100" en ámbar, y si pierde, "Pierdes $275 con este precio" en rojo.
- Si el cambio es de una marca y alguno de sus perfumes tiene su propia excepción, una nota "N perfumes de <marca> no cambian" con "<perfume> tiene su propia excepción y esa gana sobre la de la marca." Sale de `/api/admin/products`: perfumes de esa marca cuya regla aplicada es de perfume.
- Pie fijo: botón principal ("Guardar excepción", "Guardar cambios", "Pausar excepción", "Reanudar excepción" o "Eliminar excepción", según el caso) y secundario con borde "Regresar y editar".
- Al guardar: toast de éxito y regreso a `/admin/precios`. Si la API responde con error, se queda en la revisión con el mensaje.

### Alertas

- Perfumes con ganancia menor al mínimo y perfumes cuyo costo cambió más del % configurado en el último sync. Los que se venden con pérdida van aparte y primero.
- Cada tipo lista sus primeras cinco alertas y el resto con "Ver N más". Las que vienen de la misma excepción de marca van juntas, con un solo "Editar excepción".

### Sincronización

- Botón "Actualizar ahora". Se deshabilita mientras hay un sync en cola o corriendo; si la API responde 409, se explica que ya hay uno en curso.
- Progreso del sync actual (`/api/admin/sync/current`): en cola, o corriendo con etapa, barra de progreso, errores y tiempo estimado. Se consulta cada 3 segundos solo mientras hay algo en cola o corriendo, y se deja de consultar al terminar o al salir de la página.
- Historial paginado y detalle de cada run con sus conteos y la lista de errores por URL.

### Ajustes

- **Sync:** encendido y hora (siempre de Ciudad de México). % de fallas, pausa entre peticiones y timeout van en una sección "Avanzado", cerrada al cargar, con los rangos permitidos visibles en cada campo.
- En celular, "Cerrar sesión" va al final de esta pantalla; en escritorio, al final de la barra lateral.
- **Tienda:** nombre, número de WhatsApp y plantilla del mensaje. Ayuda con los marcadores disponibles (`{perfume}`, `{marca}`, `{tamaño}`, `{precio}`) y una vista previa del mensaje con un perfume de ejemplo.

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
