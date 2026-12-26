---
name: fragrance-catalog
description: Catálogo de perfumes para celular que termina en WhatsApp; vitrina oscura donde el frasco es el protagonista.
colors:
  primary: "#6b1e2e"
  primary-strong: "#521624"
  on-primary: "#f7f3ef"
  surface-dark: "#141112"
  surface-dark-raised: "#241e20"
  surface-light: "#f7f3ef"
  surface-raised: "#fffdfb"
  surface-sunken: "#ece5df"
  ink: "#1c1718"
  ink-inverse: "#f7f3ef"
  muted: "#5e5456"
  muted-inverse: "#b9b0b2"
  accent: "#b8b8bc"
  border: "#d9d2cd"
  border-strong: "#8c8285"
  focus: "#6b1e2e"
  backdrop: "#141112b3"
  danger: "#a3242c"
  danger-soft: "#f8e5e6"
  success: "#23683f"
  success-soft: "#e3f1e8"
  warning: "#8a5300"
  warning-soft: "#f9ecd6"
  sale: "#6b1e2e"
  sale-soft: "#f3e3e6"
typography:
  display:
    fontFamily: "Didot, 'Bodoni 72', 'Playfair Display', 'Cormorant Garamond', Georgia, 'Times New Roman', serif"
    fontSize: "2.5rem"
    lineHeight: 1.1
  title:
    fontFamily: "Didot, 'Bodoni 72', 'Playfair Display', 'Cormorant Garamond', Georgia, 'Times New Roman', serif"
    fontSize: "1.75rem"
    lineHeight: 1.2
  subtitle:
    fontFamily: "Didot, 'Bodoni 72', 'Playfair Display', 'Cormorant Garamond', Georgia, 'Times New Roman', serif"
    fontSize: "1.25rem"
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.875rem"
    lineHeight: 1.45
  caption:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.75rem"
    lineHeight: 1.4
rounded:
  control: "0.5rem"
  card: "0.75rem"
  pill: "9999px"
spacing:
  unit: "0.25rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-strong}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface-raised}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  badge-sale:
    backgroundColor: "{colors.sale-soft}"
    textColor: "{colors.sale}"
    rounded: "{rounded.pill}"
---

# Design System: fragrance-catalog

> **Estado: tema provisional.** El tema actual sirvió para construir las pantallas, pero la identidad visual todavía no está decidida. Este documento separa dos cosas, y cada sección las marca:
>
> - **[Código]** describe lo que hoy existe en `web/src/styles/theme.css` y en los componentes. Los tokens del frontmatter son exactamente los del código.
> - **[Dirección]** describe la intención mientras llega el branding: lujo oscuro, vino y plata, con la foto del perfume como protagonista. **No es una decisión final** y no está implementada.
>
> **La identidad visual viene de un diseñador.** El logo, la paleta y las fuentes llegarán en la entrega de un diseñador de branding; nada de eso es definitivo hoy. Cuando llegue, sus colores y fuentes reemplazan a los de este documento, la [Dirección] se ajusta a esa entrega, se actualiza `theme.css` y se vuelve a correr `/impeccable document`. Hasta entonces, el trabajo de diseño no decide colores, fuentes ni logo: mejora composición, claridad, adaptación, robustez y acabado con los tokens actuales.
>
> Todo token, nuevo o cambiado, vive solo en `theme.css` con nombre semántico (`primary`, `surface`, `ink`, `muted`), nunca con nombre de color.

## Overview

**Creative North Star: "La vitrina de noche"**

**[Dirección]** Un aparador iluminado en una calle oscura, solo en el catálogo público. El fondo es casi negro y cálido, y cada perfume tiene su propia luz: la foto descansa sobre una placa marfil, como un frasco en su vitrina. El vino aparece donde hay intención (la oferta, el botón "Lo quiero", el foco) y la plata hace de joyería: filetes finos, separadores, el marco de un control. La tipografía de exhibición es una didona de alto contraste, usada con calma; el texto de uso es una sans neutra que no compite con el frasco.

La densidad es baja en el catálogo público (la clienta mira, compara y escribe) y moderada en el panel, que es una herramienta. **El panel se queda en claro**, con la navegación oscura como hoy: ahí importan la lectura rápida, los números alineados y las acciones grandes para el pulgar, no la vitrina.

**[Código]** Hoy el sistema es mayormente claro: superficies marfil (`surface-light`, `surface-raised`) con tinta casi negra, el vino como color de acción y oferta, y una variante oscura (`theme-inverse`) que ya se usa en el encabezado y pie públicos, en la navegación del panel y en la mini tarjeta de oferta. La plata (`accent`) existe como token pero casi no se usa. Las fotos van sobre `surface-raised`, en tarjetas con sombra suave.

**Key Characteristics:**
- **[Dirección]** Fondo oscuro por defecto en el catálogo público; el claro queda para la placa de la foto y superficies de lectura larga.
- **Decidido:** el panel se queda en claro con la navegación oscura (`theme-inverse`), como hoy.
- **[Dirección]** La foto del perfume es el elemento más grande y más claro de cada pantalla.
- **[Dirección]** Vino escaso y con significado; plata como línea, nunca como relleno.
- **[Código]** Tokens semánticos con una variante `theme-inverse` que redefine los mismos nombres para fondos oscuros.
- **[Código]** Mobile first, objetivos táctiles de 44 px o más.

## Colors

**[Código]** Paleta cálida de marfil y tinta con un solo acento vino, más una variante oscura que reasigna los mismos tokens.

### Primary
- **Vino Profundo** (`primary`): botón principal, enlaces de acción, foco. Su versión intensa (`primary-strong`) es el estado hover. Sobre él va `on-primary`.
- **Vino de Oferta** (`sale`, `sale-soft`): hoy son el mismo vino; la etiqueta "Oferta" usa el fondo suave con texto vino.

### Secondary
- **Plata Satinada** (`accent`): **[Código]** definido pero sin uso relevante. **[Dirección]** pasa a ser el segundo protagonista: filetes de 1 px, bordes de controles en el oscuro, separadores, el marco de la placa de la foto y detalles tipográficos (marca del perfume, etiquetas pequeñas). Nunca como fondo de área grande.

### Neutral
- **Noche Cálida** (`surface-dark`) y **Noche Elevada** (`surface-dark-raised`): **[Código]** fondo y superficie elevada de `theme-inverse`. **[Dirección]** fondo base del catálogo público.
- **Marfil** (`surface-light`), **Marfil Iluminado** (`surface-raised`), **Marfil en Sombra** (`surface-sunken`): **[Código]** fondo de página, tarjetas y zonas hundidas en el tema claro. **[Dirección]** en el catálogo público, el marfil iluminado se reserva para la placa de la foto. **Decidido:** el panel sigue en claro con estos tonos.
- **Tinta** (`ink`, `ink-inverse`) y **Humo** (`muted`, `muted-inverse`): texto principal y secundario en claro y en oscuro.
- **Filete** (`border`, `border-strong`): bordes de tarjetas y de campos.

### Semantic
- `danger`, `success`, `warning` y sus versiones `-soft`: errores, estados del sync y avisos de ganancia baja, con versión propia en `theme-inverse`.

### Named Rules
**The Wine Has a Reason Rule.** **[Dirección]** El vino solo aparece donde hay una decisión: "Lo quiero", la oferta, el foco y la acción principal del panel. Si un elemento vino no se puede tocar ni anuncia una oferta, sobra.

**The Silver Is a Line Rule.** **[Dirección]** La plata se dibuja, no se pinta: bordes, filetes y texto pequeño. Un bloque relleno de plata rompe la vitrina.

**The Semantic Names Rule.** **[Código]** Los tokens se nombran por función. Cambiar de vino a otro color debe bastar con editar `theme.css`.

## Typography

**Display Font:** Didot (con Bodoni 72, Playfair Display, Cormorant Garamond, Georgia)
**Body Font:** system-ui (con -apple-system, Segoe UI, Roboto, Arial)

**Character:** **[Código]** Una didona de alto contraste para títulos sobre una sans del sistema, sin descargar fuentes; por eso la fuente real depende del dispositivo (en Android suele caer en Georgia). **Provisional:** las fuentes de la marca vienen de la entrega del diseñador y reemplazan a estas.

**Requisito para las fuentes de la marca:** se cargan como fuente web alojada en el propio sitio (sin servicios de terceros), solo con los pesos que se usen y con `font-display: swap`, para que se vean igual en todos los dispositivos y no afecten la meta de Lighthouse. Las familias se declaran en `theme.css` como `--font-display` y `--font-body`.

### Hierarchy
- **Display** (2.5rem, 3.5rem desde 48rem; interlineado 1.1): título principal de inicio y nombre del perfume en el detalle.
- **Title** (1.75rem, 2.125rem desde 48rem; 1.2): títulos de página.
- **Subtitle** (1.25rem, 1.375rem desde 48rem; 1.3): nombre de la tienda en el encabezado, títulos de sección.
- **Body** (1rem; 1.6): descripciones y texto corrido, hasta unos 70 caracteres por línea.
- **Small** (0.875rem; 1.45): nombre del perfume en tarjetas, ayudas, navegación.
- **Caption** (0.75rem; 1.4): marca en mayúsculas con tracking, tamaño del frasco, metadatos.

### Named Rules
**The Brand Whisper Rule.** **[Código]** La marca del perfume va en caption, mayúsculas y tracking amplio, en `muted`; el nombre del perfume va debajo, más grande. **[Dirección]** En el oscuro, esa línea de marca puede ir en plata.

**The Tabular Price Rule.** **[Código]** Los precios usan cifras tabulares para que se alineen en listas y revisiones.

## Layout

**[Código]** Mobile first con un contenedor de hasta `max-w-7xl` y márgenes de 16 px (32 px desde 48rem). La escala de espaciado es la de Tailwind con unidad de 0.25rem. El catálogo usa una rejilla de tarjetas de 2 columnas en celular, 3 desde 640 px y 4 desde 1024 px. El panel tiene navegación inferior de seis destinos en celular y barra lateral desde 48rem; las páginas de edición ocultan la navegación inferior y usan una barra de acciones fija al pie.

**[Dirección]** En el catálogo público la foto marca el ritmo: más aire alrededor de cada tarjeta, la placa de la foto ocupa el ancho de la tarjeta y el texto se alinea debajo sin caja propia. En el detalle, la galería ocupa todo el ancho en celular y el botón "Lo quiero" queda siempre alcanzable con el pulgar.

## Elevation & Depth

**[Código]** Híbrido de sombras suaves y capas tonales. Las tarjetas flotan con una sombra ambiental y suben a la sombra de overlay al pasar el cursor; diálogos y menús usan la sombra de overlay sobre un fondo `backdrop`.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px #1c171814, 0 4px 16px #1c171810`): tarjetas en reposo.
- **Overlay** (`box-shadow: 0 12px 40px #1c171840`): diálogos, menús y hover de tarjetas de producto.

### Named Rules
**The Light Comes From the Photo Rule.** **[Dirección]** En el oscuro no hay sombras para separar capas: la profundidad sale del contraste entre la noche y la placa marfil de la foto, y de capas tonales (`surface-dark` a `surface-dark-raised`). Una sombra oscura sobre fondo oscuro no se ve; un resplandor de color está prohibido.

## Shapes

**[Código]** Esquinas suaves: 0.5rem en controles, 0.75rem en tarjetas, píldora en etiquetas. Bordes de 1 px en campos y botones secundarios.

**[Dirección]** Más sobrio y preciso: radios más chicos en controles y tarjetas (el valor exacto se decide al implementar), filetes de plata de 1 px en lugar de sombras, y la placa de la foto con esquinas apenas suavizadas. La píldora queda solo para la etiqueta "Oferta".

## Components

### Buttons
- **Shape:** esquinas suaves (`rounded.control`), alturas de 36, 44 y 52 px.
- **Primary:** **[Código]** fondo vino con texto marfil, hover vino intenso. **[Dirección]** es "Lo quiero" y la acción principal del panel; en el oscuro mantiene el vino con texto marfil y contraste AA.
- **Secondary:** **[Código]** fondo marfil con borde `muted`. **[Dirección]** en el oscuro, fondo transparente con filete de plata.
- **Ghost / Danger:** sin fondo con hover hundido; peligro en rojo con texto claro.
- **Focus:** contorno de 2 px en `focus` con separación de 2 px, en todos los componentes.

### Chips
- **Style:** **[Código]** etiquetas de píldora por tono: neutral, éxito, aviso, peligro y oferta, siempre fondo suave con texto del mismo tono. Dos tamaños: normal junto a texto y compacto (menos relleno, mismo texto `caption`) sobre una foto, donde debe tapar lo menos posible.

### Cards / Containers
- **Corner Style:** `rounded.card`.
- **Background:** **[Código]** `surface-raised`.
- **Shadow Strategy:** **[Código]** sombra Card. **[Dirección]** sin sombra en el oscuro; tono elevado o filete de plata.
- **Internal Padding:** 12 a 24 px según la densidad.

### Inputs / Fields
- **Style:** **[Código]** fondo `surface-raised`, borde de 1 px `border-strong`, esquinas `rounded.control`, padding de 10 por 12 px. Etiqueta arriba, ayuda y error debajo, ligados con `aria-describedby`.
- **Focus:** contorno de 2 px en `focus`.
- **Error / Disabled:** borde y mensaje en `danger`; deshabilitado con opacidad reducida y cursor bloqueado.

### Navigation
- **[Código]** Encabezado y pie públicos en `theme-inverse`, con el nombre de la tienda en didona y buscador con botón vino. En el panel, navegación inferior oscura de seis destinos en celular y barra lateral oscura en escritorio, sin iconos y con "Cerrar sesión" al final.

### Listas y grupos del panel
- **[Código]** El panel no usa tarjetas: los grupos se separan con espacio y un título (`section-header`), y las listas son filas separadas por un filete (`appRowList`). Una fila que abre otra pantalla termina en flecha (`row-arrow`) y las acciones que se repiten van como texto (`appTextAction`). El color solo marca pérdida, ganancia baja o algo que falló; una ganancia sana va en tinta normal.
- **[Código]** Sin separadores `·` ni `|`: los datos cortos van en columnas (`fact-columns`), renglones o con etiqueta.

### Product Card (signature)
- **[Código]** Tarjeta marfil con sombra: foto cuadrada con `object-contain` que llega a las orillas de la tarjeta; el margen interno es solo del texto. Una oferta lleva la etiqueta "Oferta" compacta en la esquina superior izquierda de la foto, nunca en la fila del precio, para que esa fila no se parta en celular; el precio anterior va tachado junto al precio. Debajo de la foto: marca en caption, nombre limpio (`displayName`) en máximo dos líneas y siempre con el alto de dos, una línea con el tamaño y el género en dos columnas alineadas ("100 ml" y "Caballero") y el precio al fondo. Sin foto, o si la foto falla, una placa `surface-sunken` con un frasco dibujado y "Sin foto". Al pasar el cursor la foto crece un 5% y la sombra sube; al tocar, la tarjeta se encoge apenas. El esqueleto de carga copia columnas y alturas.
- **[Dirección]** La foto va sobre una placa marfil clara, enmarcada por la noche del fondo; marca en plata, nombre en marfil, precio con peso y el anterior tachado en humo. La etiqueta "Oferta" en vino. Es la pieza que define la vitrina.

## Do's and Don'ts

### Do:
- **Do** poner todo color, fuente, tamaño, radio y sombra en `web/src/styles/theme.css`, con nombre semántico.
- **Do** mostrar cada foto de proveedor sobre una placa clara: tienen fondo blanco y deben verse limpias sobre el oscuro. **[Dirección]**
- **Do** verificar contraste AA en ambos temas cada vez que cambie un token, en especial vino sobre noche y humo sobre noche.
- **Do** mantener objetivos táctiles de 44 px o más.
- **Do** limitar el trabajo de diseño, mientras llega el branding, a composición, claridad, adaptación, robustez, rendimiento y acabado con los tokens actuales.

### Don't:
- **Don't** usar valores fijos de color o tamaño en componentes (`#7a1f2b`, `text-[13px]`).
- **Don't** fundir o recortar el fondo blanco de las fotos para integrarlas al oscuro. **[Dirección]**
- **Don't** rellenar áreas grandes de plata ni usar el vino como decoración. **[Dirección]**
- **Don't** usar resplandores, degradados en texto ni sombras de color. **[Dirección]**
- **Don't** escribir el nombre de la tienda en el código ni mencionar al proveedor.
- **Don't** decidir colores, fuentes ni logo antes de la entrega del diseñador.
