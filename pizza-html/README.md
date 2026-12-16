# Irma & Giuseppe Pizza — versión HTML

Es el mismo sitio que la carpeta `pizza/`, pero en HTML, CSS y JavaScript sin dependencias. No necesita instalar nada ni compilar.

## Abrirlo en Visual Studio Code

1. Descarga el repositorio, de cualquiera de estas dos formas:
   - con `git pull` en la rama `claude/confident-keller-im9pxx`;
   - en GitHub, con **Code → Download ZIP**.
2. En VS Code: **File → Open Folder…** y elige la carpeta `pizza-html`.
3. Para verla, cualquiera de estas dos:
   - **Doble clic en `index.html`**: se abre en tu navegador.
   - **Con Live Server** (recomendado): instala la extensión *Live Server* (Ritwick Dey), clic derecho en `index.html` y luego **Open with Live Server**. La página se recarga sola cada vez que guardas.

## Archivos

```
pizza-html/
  index.html   estructura de la página: portada, promo, nosotros, sucursales, pie
  styles.css   colores, tipografías y diseño (los colores están al inicio, en :root)
  app.js       menú con precios, carrito y pedido por WhatsApp
  img/         fotos y logo
  fonts/       tipografías Oswald e Inter
```

## Cambios frecuentes

| Qué | Dónde |
| --- | --- |
| Precios y platillos | `app.js`, sección **MENÚ** |
| Número de WhatsApp, horario | `app.js`, sección **CONFIGURACIÓN** (y el texto visible en `index.html`) |
| Teléfonos y direcciones de sucursales | `index.html`, sección **SUCURSALES** (y `BRANCHES` en `app.js` para el formulario) |
| Redes sociales | `index.html`, en el pie hay un ejemplo comentado |
| Colores | `styles.css`, al inicio (`--red`, `--yellow`, `--cream`…) |

- La promoción de miércoles se activa sola los miércoles del 1 de febrero al 30 de noviembre, con la hora de Uruapan.
- Las bebidas con alcohol y el carajillo se muestran pero no se piden en línea (`orderable: false`).

## Publicarlo

Sube el contenido de la carpeta a cualquier hosting de archivos estáticos (Netlify, Vercel, GitHub Pages o el hosting de tu dominio). `index.html` debe quedar en la raíz.
