# Irma & Giuseppe Pizza — sitio web

HTML, CSS y JavaScript sin frameworks. El código que editas está en `src/`; el sitio listo para subir está en `public/`.

```
src/
  js/precios.js    ← precios, sabores, sucursales y menú (lo único que tocas para cambiar precios)
  pages/           ← una página por archivo: index, menu, promociones, sucursales, nosotros, 404
  partials/        ← piezas repetidas: <head>, encabezado, pie de página y carrito
  css/             ← estilos por tema (main.css los une)
  js/              ← carrito, carta digital (menú con paso de página y armador de pizza) y 2x1
  img/, fonts/     ← imágenes WebP en 2 tamaños y fuentes locales
build.mjs          ← arma public/ a partir de src/
public/              ← el sitio terminado (esto es lo que se sube al hosting)
```

## Ver el sitio en Visual Studio Code

1. Abre la carpeta `pizza-html` en VS Code.
2. Instala la extensión **Live Server** (de Ritwick Dey).
3. Clic derecho en `public/index.html` → **Open with Live Server**.

Las páginas son `public/index.html`, `public/menu/`, `public/promociones/`, `public/sucursales/` y `public/nosotros/`.

El menú (`/menu/`) es una carta digital: se pasa la página con flechas o deslizando, y al tocar un sabor se abre el armador. Ahí se elige el tamaño (con personas y rebanadas), se combinan sabores (mitad y mitad, o 3 en la fiestera), se agregan orilla o extras y la cantidad. Las páginas de la carta están en `src/js/carta-vista.js` y el armador en `src/js/vistas.js` (`pizzaSheetHTML`) y `src/js/carta.js`.
Ábrelas con Live Server y no con doble clic: las ligas entre páginas y la caché sin conexión necesitan un servidor.

## Cambiar precios, sabores o textos

Necesitas [Node.js](https://nodejs.org) 18 o más nuevo.

1. Edita `src/js/precios.js` (precios, sabores y sus ingredientes) o la página en `src/pages/`.
2. En la terminal de VS Code, dentro de `pizza-html`:

```bash
npm install
```

(solo la primera vez), y después de cada cambio:

```bash
npm run build
```

El build te avisa si una página quedó con más de un `<h1>` o con una imagen sin `alt`.

### Reglas de las pizzas (ya programadas)

- **Sabores por tamaño:**
  - Individual y Chica: 1 sabor.
  - Mediana, Grande y Familiar: hasta 2.
  - Fiestera: hasta 3.
- **Precio:** se cobra el precio del sabor más caro.
- **Chica:** es solo para recoger. Si el pedido la lleva y eligen "A domicilio", no se puede enviar.
- **A la leña:** mediana, grande o familiar, hasta 2 sabores de leña.
- **Orilla de queso:** solo en mediana, grande y familiar.
- **Miércoles 2x1:** se puede pedir en línea solo los miércoles de febrero a noviembre. El ingrediente extra va a una sola pizza.

## Subir al hosting

Sube **el contenido de `public/`** a la raíz del dominio.

El build deja las reglas de caché listas para:

- **Netlify o Cloudflare Pages:** `_headers`
- **Vercel:** `vercel.json`
- **Hosting compartido con Apache / cPanel:** `.htaccess` (`.htaccess` y `_headers` empiezan con punto o guion bajo; revisa que se suban).

Si el dominio cambia, edita `url` en `src/js/precios.js`, que se usa para el sitemap, las ligas canónicas y los datos para Google.

## Optimización incluida

- **Caché:**
  - CSS, JS, imágenes y fuentes llevan una huella en el nombre (`main.1a2b3c4d5e.css`) y se guardan 1 año en el navegador.
  - Al cambiar algo, el build genera otro nombre y todos reciben la versión nueva.
- **Sin conexión:** un service worker (`sw.js`) guarda las páginas y archivos principales.
  - El menú abre sin internet.
  - Cada build cambia su versión y borra la caché vieja.
- **Peso y peticiones:**
  - 1 CSS y 1 JS minimizados para todo el sitio.
  - Imágenes WebP con `srcset`.
  - Ninguna petición a otros dominios: las fuentes están en el sitio.
- **Sin saltos al cargar:** todas las imágenes tienen medidas, y las fuentes tienen respaldo con métricas ajustadas.
- **SEO:**
  - Cada página tiene título, descripción, canonical y un solo `<h1>`.
  - Los precios del menú vienen escritos en el HTML.
  - Datos estructurados: Restaurant, Menu y BreadcrumbList.
  - Se generan `sitemap.xml` y `robots.txt`.

## Pendiente

- Descripción de la pizza **Lux** (en `src/js/precios.js` está marcada con `TODO`).
- Ligas a redes sociales en `src/partials/footer.html`.
