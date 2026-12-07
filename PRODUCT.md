# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clientas.** Personas en México que llegan casi siempre desde un enlace compartido en WhatsApp o Instagram, en el celular y con datos móviles. Vienen a ver un perfume concreto o a explorar por marca, género, precio u ofertas, y deciden si escribirle a la tienda. No compran en el sitio: el sitio las lleva a una conversación de WhatsApp con el perfume ya mencionado.
- **La dueña (y un segundo administrador).** Administra desde su teléfono: revisa el estado de la sincronización con el proveedor, atiende alertas de ganancia baja y de cambios de costo, oculta o destaca perfumes y define la ganancia general y las excepciones por marca o por perfume, con ofertas. Necesita entender qué precios cambian antes de guardar.

## Product Purpose

Catálogo de perfumes de solo consulta con el nombre de la tienda (hoy "Noreli", configurable desde el panel). Muestra los perfumes disponibles con su precio de venta y convierte el interés en una conversación de WhatsApp, donde la dueña cierra la venta. El éxito es que una clienta encuentre rápido el perfume, confíe en el precio y toque "Lo quiero"; y que la dueña mantenga precios y ganancias bajo control sin una computadora.

## Positioning

- **Atención personal:** detrás del catálogo hay una persona que atiende a cada clienta por WhatsApp; el sitio prepara esa conversación, no la sustituye.
- **Buen precio:** perfumes a precios accesibles, con ofertas visibles (precio anterior tachado y etiqueta "Oferta") que la dueña decide.
- **Originales garantizados:** se puede afirmar que todos los perfumes son originales.

## Operating Context

- El catálogo se comparte como enlaces sueltos en WhatsApp e Instagram; la vista previa del enlace (título, foto, precio) es parte de la experiencia.
- Los productos, fotos y costos llegan de un proveedor mediante una sincronización automática diaria. **El proveedor nunca se menciona** en el sitio público ni se exponen costos ni ganancias.
- La venta se cierra fuera del sitio, por WhatsApp, con un mensaje armado a partir de una plantilla que edita la dueña.
- El panel se usa en el teléfono, con una mano y en ratos cortos.

## Capabilities and Constraints

- **Catálogo público:** inicio (destacados, marcas, accesos por género), listado con búsqueda, filtros (marca, género, rango de precio, en oferta), orden y paginación en la URL, detalle con galería y botón "Lo quiero" a WhatsApp, página no encontrada. SSR para SEO y vistas previas al compartir.
- **Panel:** resumen, productos, precios (ganancia general por rangos o por porcentaje, excepciones por marca o perfume con fechas y ofertas, siempre con revisión de lo que cambia antes de guardar), alertas, sincronización y ajustes de la tienda y del sync.
- **Datos que el sitio puede afirmar:** originales garantizados, entrega local en Guadalajara, envíos a todo México y pago por transferencia o en efectivo.
- **No hay:** carrito, pagos en línea, cuentas de clientas, reseñas ni inventario por unidad (solo disponible o no).
- **Stack fijo:** Angular con SSR, Tailwind v4 con todos los tokens en un solo archivo de tema, sin librerías de componentes de terceros. Reglas completas en `web/CLAUDE.md`.
- **Terminología:** "perfume" (no "producto") ante la clienta; "excepción" para una regla por marca o perfume; "ganancia general" para la regla base; "Lo quiero" para el botón de WhatsApp; "Oferta" para el precio rebajado por la tienda.

## Brand Commitments

- **Nombre:** solo el nombre de la tienda está decidido, y viene de la API: nunca va escrito en el código.
- **Identidad visual en manos de un diseñador:** el logo, la paleta y las fuentes vienen de la entrega de un diseñador de branding que está trabajando en ellos. Nada de eso es definitivo todavía. La dirección visual de `DESIGN.md` es la intención mientras tanto, no una decisión final, y se ajusta a lo que entregue.
- **Fuentes de la marca:** cuando lleguen, se cargan como fuente web alojada en el propio sitio, solo con los pesos que se usen y con `font-display: swap`, para que se vean igual en todos los dispositivos.
- **Voz:** español de México, tuteando, cálida y elegante, sin emojis.
- **Identidad visual configurable:** colores, fuentes, radios y sombras viven en un solo archivo de tema (`web/src/styles/theme.css`) con nombres semánticos, porque la marca todavía puede cambiar.

## Evidence on Hand

- Catálogo real del proveedor: nombres, marcas (muchas árabes: Lattafa, Rasasi, Afnan, entre otras), tamaños, géneros, descripciones, precios y fotos de producto servidas desde el CDN del proveedor, en varios anchos.
- **No existen y no se deben inventar:** testimonios, reseñas, número de clientas, años de experiencia, fotos propias de la tienda o de la dueña, logo, políticas de devolución ni tiempos de entrega.

## Product Principles

1. **El perfume es lo que se ve.** La foto, el nombre y el precio llevan la página; todo lo demás acompaña.
2. **Todo camino termina en WhatsApp.** Cada pantalla pública acerca a la clienta a "Lo quiero" sin pasos de más.
3. **Confianza sin exagerar.** Solo se afirma lo confirmado: precios claros, ofertas reales, originales garantizados. Nada de urgencia falsa ni pruebas sociales inventadas.
4. **Nada cambia sin verlo antes.** En el panel, cualquier cambio de precio pasa por una revisión que muestra qué perfumes cambian y a cuánto.
5. **Hecho para el celular.** La clienta y la dueña usan el sitio en el teléfono, con datos móviles; rapidez y pulgar antes que escritorio.

## Accessibility & Inclusion

WCAG 2.1 AA en todo el sitio: etiquetas en todos los campos, foco visible, navegación por teclado, `alt` en imágenes, contraste suficiente y errores asociados a su campo. Meta de Lighthouse 90+ en rendimiento, accesibilidad y SEO en las páginas públicas.
