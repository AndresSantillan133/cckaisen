# Irma & Giuseppe Pizza — sitio nuevo

Rediseño de irmaygiuseppepizza.com: una sola página con el menú completo en HTML (antes era un PDF), las 3 sucursales y pedidos por WhatsApp.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v4
- Framer Motion

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| WhatsApp, horario, correo, redes, sucursales, formas de pago | `src/config/site.ts` |
| Platillos y precios | `src/data/menu.ts` |
| Mensaje de pedido que llega por WhatsApp | `src/lib/order.ts` |
| Colores y tipografías | `src/index.css` |

- Las redes sociales solo aparecen si tienen URL en `site.ts`.
- La promoción de miércoles se activa sola, los miércoles del 1 de febrero al 30 de noviembre, con la hora del centro de México.
- Las bebidas con alcohol y el carajillo se muestran pero no se piden en línea (`orderable: false`).

## Desarrollo

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Al compilar se agregan al HTML los datos para Google (schema.org `Restaurant` con sucursales y horario). Está listo para Vercel (`vercel.json`).
