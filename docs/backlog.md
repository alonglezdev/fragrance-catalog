# Backlog

Trabajo identificado que todavía no se programa. Cada sección dice de dónde salió y en qué orden conviene atacarlo.

## Catálogo público

Sale del rediseño del inicio (12 dic 2026).

- **Respaldo de "Explora el catálogo" con una selección por marca.** Cuando no hay recién llegados, el inicio muestra los 8 perfumes más caros del listado. Una selección con un perfume por cada marca popular se vería más variada, pero necesita un endpoint nuevo en la API.
- **Orden de los recién llegados que entraron al mismo tiempo.** Los 19 perfumes del sync del 7 dic tienen la misma fecha de creación, así que "más nuevos primero" hoy sale por orden alfabético (el desempate es el nombre). Si se quiere otro criterio dentro de un mismo sync (por ejemplo, intercalar marcas o poner primero los que no son estuches), se decide en la API.

- **Título de temporada para Recién llegados.** En diciembre casi todos los recién llegados son estuches; la fila podría llamarse "Estuches para regalar" en esa temporada. Falta decidir cómo se define la temporada (fechas fijas o un ajuste del panel).

## Panel de administración

Sale de la crítica de diseño del panel (Resumen, Productos, Sync, Ajustes y Precios) del 12 dic 2026, en celular y escritorio con datos reales. Nota: 19/40. Precios aguanta; las demás secciones no siguen su voz ni sus componentes.

Reporte completo, con los 41 hallazgos, archivos y líneas: `.impeccable/critique/2026-12-13T02-00-49Z__web-src-app-features-admin.md` (local, fuera de git). Los identificadores `F` de abajo son los de ese reporte.

### Ronda 1: proteger el dinero y decir la verdad (hecha, 17 dic 2026, rama `feat/admin-round-1`)

- [x] **Cambios sin guardar (F5).** Hoy no hay `canDeactivate` en ninguna ruta: el ✕, la flecha de regreso, la navegación y "Cerrar sesión" descartan sin preguntar una excepción a medias, la ganancia general o los ajustes. Llevar el estado "con cambios" en cada formulario y confirmar con `app-confirm-dialog` ("¿Descartar los cambios?" · Descartar / Seguir editando). Ocultar "Cerrar sesión" en las pantallas enfocadas.
- [x] **Errores del sync en español (F2, F18).** El detalle de un sync fallido muestra la pseudo-URL `sync` y el mensaje crudo de la API en inglés ("The sync was interrupted before it finished."). Traducir por código de error, contar hasta dónde llegó ("Se interrumpió: revisó 275 de 973 perfumes"), ocultar las pseudo-URL, enlazar el perfume cuando el error es de uno y dar el paso siguiente ("Vuelve a intentarlo con Actualizar ahora"). En el historial, corregir "1 errores" y resumir las filas fallidas por la causa en lugar de "0 nuevos · 0 con otro costo · 0 descontinuados".
- [x] **Aviso de actualización diaria apagada (F3).** Resumen y Sync dicen "Terminó bien" aunque la actualización diaria esté apagada y el último sync tenga días. Mostrar "Actualización diaria apagada · Última hace N días" con enlace a Ajustes; cuando esté encendida, "Próxima: hoy 04:00".
- [x] **Avisos de pérdida y "Sí, vender con pérdida" (F4, F16).** Una excepción puede vender por debajo del costo (hoy un destacado pierde $1,225) y la lista de Precios la muestra neutra. Agregar una línea de peligro en la tarjeta de la excepción ("Pierdes $1,225 en este perfume") y, en excepciones de marca, cuántos perfumes quedan bajo el mínimo. En la revisión, un precio bajo costo pide confirmar explícitamente "Sí, vender con pérdida" antes de guardar. Una sola regla de color en todo el panel: ganancia negativa es peligro, ganancia bajo el mínimo es advertencia (hoy el probador la pinta naranja y Productos rojo).

### Ronda 2: un solo panel, con el lenguaje de Precios (hecha, 17 dic 2026, rama `feat/admin-round-2`)

- [x] **Consistencia con Precios (F6, F7, F9, F10, F11, F32).**
  - Encabezado compartido: el `step-header` de Precios pasa a `shared/ui` como encabezado de página con flecha de regreso y línea de propósito opcional, usado por todas las secciones (el detalle de sync hoy usa un enlace de texto).
  - Ancho: un mismo contenedor y el título siempre alineado a la izquierda del área de contenido; hoy Precios va en `max-w-2xl` centrado y el resto en `4xl` o `6xl`, y el título salta al cambiar de sección.
  - Vocabulario: "excepción del perfume", "excepción de la marca" y "ganancia general" en todo el panel; Productos todavía dice "regla" y "rango base". "Crear regla" pasa a "Crear excepción", y a "Editar excepción" si el perfume ya tiene una (F8).
  - Un solo botón principal por vista: Ajustes tiene dos botones vino. Usar la barra de acción de Precios o dejar activo solo el del formulario con cambios. El chip de filtro elegido deja de ir en vino.
  - La sección "Sync" pasa a llamarse "Actualizaciones" (ruta `/admin/actualizaciones`, la vieja redirige; en la barra del celular dice "Actualizar" porque el nombre completo no cabe), y el detalle de una actualización junta en una línea los conteos en cero.
- [x] **Select de unidad de Ganancia general (F1).** La frase de cada rango necesita unos 660 px y en escritorio solo hay 594, así que el select `$`/`%` baja solo a otra línea en todos los anchos de escritorio. Unir número y unidad en un grupo que no se parte (control segmentado `$ | %` en lugar del select), y la frase en dos cláusulas que no se cortan por dentro: "De [$0] a menos de [$1,000]" y "→ sumar [200 | $ %]". De paso, sacar la etiqueta oculta y los mensajes vacíos del espaciado del flex, que desalinean unos 7 px las palabras de la frase.
- [x] **Productos.**
  - Nombre limpio del perfume, el que ve la clienta, en lugar del nombre crudo del proveedor (F35).
  - Filtros y página en la URL, como en el catálogo público, para no volver a la página 1 sin filtros al regresar o recargar (F14).
  - Tarjetas compactas en celular: hoy cada una mide unos 330 px con tres botones y la página llega a 6,784 px. Acciones en un menú ⋯ y los filtros detrás de "Filtros (n)" (F12, F13).

### Ronda 3: Resumen como "Necesita tu atención" (hecha, 17 dic 2026, rama `feat/admin-round-3`)

- [x] **Resumen (F21).** Una lista de pendientes ordenada por urgencia, cada uno con su acción: perfumes que se venden con pérdida (con el filtro nuevo "Con pérdida" de Productos), ofertas programadas que van a dar pérdida, la última actualización interrumpida o fallida, la actualización diaria apagada, excepciones que terminan en los próximos 7 días (hora de Ciudad de México) y las primeras alertas sin revisar. Sin pendientes dice "Todo en orden". Siempre cierra con la última actualización, con las etiquetas y colores de la Ronda 2, y la próxima. `GET /api/admin/dashboard`.
- [x] **Número de alertas en la navegación (F22).** Contador neutro junto a Alertas en escritorio y sobre el ícono en la barra del celular, "99+" arriba de 99, oculto en 0, que baja al revisar y se vuelve a leer al regresar a la pestaña. Usa la misma lógica que la lista (`GET /api/admin/pricing/alerts/count`).
- [x] **Alertas con qué hacer (F2 de la critique del 18 dic, `.impeccable/critique/2026-12-18T00-06-48Z__web-src-app-features-admin.md`).** Cada alerta, de ganancia baja o de cambio de costo, trae el costo (antes y ahora), el precio y la ganancia que resultan con las reglas de hoy (calculados con `PriceCalculator` en la API) y qué los calcula. Liga a "Editar excepción", o a "Crear excepción" y "Ver en Productos" bajo la ganancia general. "Ya lo revisé" y "Marcar todas como revisadas" guardan quién y cuándo; una alerta vuelve a pendiente si cambian sus datos, y las revisadas se pliegan en "Revisadas (n)". Queda pendiente "Ocultar del catálogo" en la misma fila.

### Lo que queda de la critique del 26 dic 2026

Reporte: `.impeccable/critique/2026-12-26T20-58-16Z__web-src-app-features-admin.md` (local, fuera de git). Nota 27/40. Los identificadores `F` de esta sección son los de ese reporte. Ya se hicieron los cuatro P1 (F1 a F4), el precio de hoy sin tachar (F6) y la casilla de 44 px (F47). De F4 queda ordenar la revisión con las pérdidas primero.

**P2: revisión y excepciones**

- **Ganancia o pérdida en el ejemplo del paso 1 (F5).** "Pierdes $1,038" o "Ganas $X" bajo el precio nuevo, con el tono de siempre.
- **Pausar, reanudar y eliminar con su paso en la URL (F7).** Hoy el botón Atrás del celular sale de Precios en lugar de cancelar la revisión.
- **Rangos vecinos (F13).** Pedir solo el límite superior y calcular el "De" con el rango anterior; cerrar el hueco al quitar uno.
- **Foco entre pasos (F24).** Al abrir la revisión, al elegir un perfume y al tocar "Cambiar", el foco se pierde.
- **Búsqueda que carga o falla (F21).** Hoy dice "Ningún perfume coincide" cuando los perfumes no han cargado.

**P2: Alertas y Resumen**

- **Marcar un grupo como revisado (F17).** "Ya revisé las 27" junto a "Editar excepción".
- **"Marcar todas" sin incluir pérdidas (F11)** y **volver a pendientes una alerta revisada (F9).**
- **A dónde lleva cada renglón del Resumen (F12).** Nombrar la excepción de la marca cuando el enlace la abre.
- **Peso de lo urgente en el Resumen (F25).** Separar lo que cuesta dinero hoy de lo demás.
- **Avance de la actualización en el Resumen (F16).** Se lee una vez y se queda fijo.

**P2: Productos**

- **Deshacer en lote (F8)** y **ordenar la lista (F18):** ya están en "Después".
- **Selección que se pierde al buscar, filtrar o cambiar de página (F10).**
- **"Editar excepción de la marca" en el menú del perfume (F15).**
- **"Seleccionar esta página" en celular (F19).**

**P2: Actualizaciones, Ajustes y piezas compartidas**

- **Qué cambió en cada actualización (F20).** Enlazar cada conteo a su lista; necesita la API.
- **"Actualizar ahora" en el detalle y en el pendiente del Resumen (F22).**
- **Interruptor de la actualización diaria (F14).** Parece encendido antes de guardar.
- **Marcadores de WhatsApp que se insertan al tocarlos (F23).**
- **Avisos que tapan la barra de abajo (F26)** y **sección activa en celular que solo cambia de color (F27).**

**P3: textos**

- "Ganas" y "Ganarías" mezclados en la revisión (F28), "Actualizar" como nombre de sección (F29), palabras técnicas en Actualizaciones y Avanzado (F30), "Prueba con un perfume" (F31), "producto" y "perfume", "Programado" (F32), asteriscos en el login (F33).

**P3: Productos y búsqueda**

- "Quitar filtros" con resultados (F36), buscar palabras en cualquier orden (F37), avisar cuando la búsqueda corta en 8 (F38), 49 páginas con solo Anterior y Siguiente (F39).

**P3: acceso, formularios y ayuda**

- Ayuda para recuperar el acceso y ver la contraseña (F34), "Recordarme" encendido (F35), duración de la actualización y cancelarla (F40), revisar sin cambios (F41), formato del WhatsApp (F42, ya está en "Después"), enlace a los umbrales desde Alertas (F43).

**P3: accesibilidad y detalles**

- Foco visible en los menús (F44), botones de los avisos de 44 px y sin límite al enfocarlos (F45), "Ver actualizaciones" suelto al final del Resumen (F46).

### Después

- **Destacados que no salen en el inicio.** Si la dueña destaca un perfume que también está en oferta, el inicio lo muestra solo en Ofertas y no en Destacados. Avisarle en el panel ("Sale en Ofertas del inicio, no en Destacados") para que no piense que no se guardó.

- [x] **Acciones en lote (F37)** (hecha en la Ronda 2). Seleccionar varios perfumes para ocultar, mostrar, destacar o quitar de destacados de una vez: casillas en la tabla de escritorio y modo "Seleccionar" en celular, con una barra que cuenta los elegidos. `POST /api/admin/products/batch` con hasta 100 perfumes en una sola transacción; ocultar pide confirmar con el número.
- **Deshacer en las acciones en lote (F7).** El aviso de un lote ofrece "Deshacer" como el de un solo perfume (reporte `.impeccable/critique/2026-12-18T00-06-48Z__web-src-app-features-admin.md`).
- **Ordenar la lista de Productos (F3).** Un "Ordenar" (nombre, ganancia menor primero, precio, más recientes) que vive en la URL (reporte `.impeccable/critique/2026-12-18T00-06-48Z__web-src-app-features-admin.md`).
- **Ayuda de formato del WhatsApp en Ajustes (F6).** Indicar "con 52 y lada, sin espacios" y un enlace para probar el número (reporte `.impeccable/critique/2026-12-18T00-06-48Z__web-src-app-features-admin.md`).
- **Link al perfume público desde Productos (F24).** "Ver en la tienda" y "Copiar enlace" en el menú de cada perfume (reporte `.impeccable/critique/2026-12-18T00-06-48Z__web-src-app-features-admin.md`).
- **Historial de cambios (F38).** Quién cambió la ganancia general o una excepción y cuándo ("Cambiado por Nelly, 7 dic"), porque hay dos administradoras.
