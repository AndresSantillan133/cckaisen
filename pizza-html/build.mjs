/* =========================================================
   Build del sitio:  npm run build   →   carpeta dist/
   - Une las piezas de src/partials con cada página de src/pages
   - Escribe el menú y los precios dentro del HTML (bueno para Google)
   - Une y minimiza CSS y JS (esbuild)
   - Pone una huella (hash) en el nombre de cada archivo para caché de 1 año
   - Genera sitemap.xml, robots.txt, service worker y reglas de caché
   ========================================================= */
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync } from "node:fs";
import { join, dirname, basename, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");
const ASSETS = "assets";

const P = await import(pathToFileURL(join(SRC, "js/precios.js")).href);
const V = await import(pathToFileURL(join(SRC, "js/vistas.js")).href);
const C = await import(pathToFileURL(join(SRC, "js/carta-vista.js")).href);
const { SITE, BRANCHES, MENU, PIZZA_LINES, FLAVORS, LENA, LENA_SIZES, SIZES, SIZE, PROMO, formatPrice, telHref, mapsHref } = P;

const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);
const write = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, ASSETS), { recursive: true });

/* ---------- 1. Imágenes y fuentes con huella ---------- */
const manifest = {}; // "img/logo-96.webp" → "assets/logo-96.1a2b3c4d5e.webp"
const UNHASHED = new Set(["favicon-48.png", "apple-touch-icon.png", "og-cover.jpg"]);
for (const dir of ["img", "fonts"]) {
  for (const f of readdirSync(join(SRC, dir))) {
    const buf = readFileSync(join(SRC, dir, f));
    if (UNHASHED.has(f)) {
      copyFileSync(join(SRC, dir, f), join(DIST, f));
      continue;
    }
    const out = `${ASSETS}/${basename(f, extname(f))}.${hash(buf)}${extname(f)}`;
    writeFileSync(join(DIST, out), buf);
    manifest[`${dir}/${f}`] = out;
  }
}
// Variantes de cada imagen: "logo" → [{w:96, path}, {w:192, path}]
const variants = {};
for (const [k, v] of Object.entries(manifest)) {
  const m = k.match(/^img\/(.+)-(\d+)\.webp$/);
  if (m) (variants[m[1]] ??= []).push({ w: Number(m[2]), path: v });
}
Object.values(variants).forEach((list) => list.sort((a, b) => a.w - b.w));

/* ---------- 2. CSS y JS minimizados ---------- */
async function bundle(entry, ext, options) {
  const res = await build({ entryPoints: [join(SRC, entry)], bundle: true, minify: true, write: false, logLevel: "warning", ...options });
  let text = res.outputFiles[0].text;
  if (ext === "css") text = text.replace(/fonts\/[\w.-]+\.woff2/g, (m) => basename(manifest[m]));
  const out = `${ASSETS}/main.${hash(text)}.${ext}`;
  write(join(DIST, out), text);
  return out;
}
const cssFile = await bundle("css/main.css", "css", { external: ["fonts/*"], target: ["chrome100", "safari15", "firefox100"] });
const jsFile = await bundle("js/main.js", "js", { format: "iife", target: ["es2020"], legalComments: "none" });

/* ---------- 3. Piezas que se escriben desde los datos ---------- */
const esc = V.esc;
const branchHTML = (level) =>
  BRANCHES.map(
    (b) => `<li class="branch">
      ${b.main ? `<span class="tag">Matriz</span>` : ""}
      <h${level} class="display">${esc(b.name)}</h${level}>
      <p class="branch-address">${esc(b.address)}</p>
      <p class="branch-ref">${esc(b.reference)}</p>
      <ul class="phones" aria-label="Teléfonos de ${esc(b.name)}">${b.phones
        .map((p) => `<li><a href="${telHref(p)}"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-phone"/></svg> ${p}</a></li>`)
        .join("")}</ul>
      <div class="branch-actions">
        <a href="${telHref(b.phones[0])}" class="btn btn-red" aria-label="Llamar a ${esc(b.name)}"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-phone"/></svg> Llamar</a>
        <a href="${esc(mapsHref(b.mapsQuery))}" target="_blank" rel="noopener" class="btn btn-outline" aria-label="Cómo llegar a ${esc(b.name)} (Google Maps)"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-pin"/></svg> Cómo llegar</a>
      </div>
    </li>`,
  ).join("");

const imgTag = (name, alt, w, h, sizes, cls) =>
  `<img data-img="${name}" sizes="${sizes}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" class="${cls}">`;

const tabs = [["arma", "Arma tu pizza"], ["cat-pizzas", "Sabores"], ["cat-lena", "A la leña"], ...MENU.map((c) => [`cat-${c.id}`, c.label])]
  .map(([id, label]) => `<a class="tab" href="#${id}">${esc(label)}</a>`)
  .join("");

const RENDER = {
  carta: () => C.cartaHTML(),
  "carta-index": () => C.cartaIndexHTML(),
  sizes: () => V.sizesShowcaseHTML(),
  branches: () => branchHTML(3),
  "branches-h2": () => branchHTML(2),
  tabs: () => tabs,
  builder: () => V.builderHTML(V.DEFAULT_PIZZA, `<img data-img="pizza-pepperoni" sizes="11rem" alt="" width="360" height="360" loading="lazy">`),
  promo: () => V.promoHTML(V.DEFAULT_PROMO, null),
  "promo-notes": () => PROMO.notes.map((n) => `<li>${esc(n)}</li>`).join(""),
  flavors: () => V.flavorsHTML(),
  menu: () => V.menuHTML(MENU, imgTag),
};

/* ---------- 4. Datos estructurados (schema.org) ---------- */
const url = (path) => `${SITE.url}/${path}`;
const offer = (price, name) => ({ "@type": "Offer", price: String(price), priceCurrency: "MXN", ...(name ? { name } : {}) });
const JSONLD = {
  restaurant: () => ({
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": url("#restaurante"),
    name: SITE.name,
    url: url(""),
    image: url("og-cover.jpg"),
    logo: url("apple-touch-icon.png"),
    servesCuisine: ["Pizza", "Italiana", "Comida rápida"],
    priceRange: "$$",
    foundingDate: String(SITE.since),
    email: SITE.email,
    telephone: "+52 " + BRANCHES[0].phones[0],
    hasMenu: url("menu/"),
    acceptsReservations: false,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "13:00",
      closes: "22:00",
    },
    department: BRANCHES.map((b) => ({
      "@type": "Restaurant",
      name: `${SITE.name} – ${b.name}`,
      telephone: b.phones.map((p) => "+52 " + p),
      address: { "@type": "PostalAddress", streetAddress: b.address, addressLocality: "Uruapan", addressRegion: "Michoacán", addressCountry: "MX" },
    })),
  }),
  website: () => ({ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: url(""), inLanguage: "es-MX" }),
  menu: () => ({
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Menú de ${SITE.name}`,
    url: url("menu/"),
    inLanguage: "es-MX",
    hasMenuSection: [
      ...PIZZA_LINES.map((line) => ({
        "@type": "MenuSection",
        name: `Pizzas ${line.title.toLowerCase()}`,
        hasMenuItem: FLAVORS.filter((f) => f.line === line.id).map((f) => ({
          "@type": "MenuItem",
          name: `Pizza ${f.name}`,
          ...(f.description ? { description: f.description } : {}),
          offers: SIZES.map((s) => offer(f.prices[s.id], s.label)),
        })),
      })),
      {
        "@type": "MenuSection",
        name: "Pizzas a la leña",
        hasMenuItem: LENA.map((f) => ({
          "@type": "MenuItem",
          name: `Pizza ${f.name} a la leña`,
          description: f.description,
          offers: LENA_SIZES.map((s) => offer(f.prices[s], SIZE[s].label)),
        })),
      },
      ...MENU.map((c) => ({
        "@type": "MenuSection",
        name: c.label,
        hasMenuItem: c.groups.flatMap((g) =>
          g.items.map((i) => ({
            "@type": "MenuItem",
            name: i.name,
            ...(i.description ? { description: i.description } : {}),
            offers: i.variants.map((v) => offer(v.price, i.variants.length > 1 ? v.label : undefined)),
          })),
        ),
      })),
    ],
  }),
  breadcrumb: (page) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: url("") },
      { "@type": "ListItem", position: 2, name: page.breadcrumb, item: url(page.path) },
    ],
  }),
};

/* ---------- 5. Páginas ---------- */
const partial = (name) => readFileSync(join(SRC, "partials", `${name}.html`), "utf8");
const year = new Date().getFullYear();

function expandImages(html, root) {
  return html
    .replace(/<img\b([^>]*?)\sdata-img="([\w-]+)"([^>]*)>/g, (m, a, name, b) => {
      const list = variants[name];
      if (!list) throw new Error(`Falta la imagen "${name}" en src/img (debe llamarse ${name}-ANCHO.webp)`);
      const attrs = a + b;
      if (!/\salt="/.test(attrs) || !/\swidth="/.test(attrs) || !/\sheight="/.test(attrs)) throw new Error(`La imagen "${name}" necesita alt, width y height`);
      const src = root + list[list.length - 1].path;
      const srcset = list.length > 1 ? ` srcset="${list.map((v) => `${root}${v.path} ${v.w}w`).join(", ")}"` : "";
      const decoding = /fetchpriority="high"/.test(attrs) ? "" : ` decoding="async"`;
      return `<img${a} src="${src}"${srcset}${b}${decoding}>`.replace(/\s\/>$/, ">").replace(/\s+>/, ">");
    })
    .replace(/data-lazy="([\w-]+)"/g, (m, name) => {
      const path = manifest[`img/${name}.webp`];
      if (!path) throw new Error(`Falta img/${name}.webp`);
      return `data-src="${root}${path}"`;
    });
}

const minifyHTML = (html) =>
  html
    .replace(/<!--(?!\[)[\s\S]*?-->/g, "")
    .replace(/\n\s+/g, "\n")
    .replace(/\n+/g, "\n")
    .replace(/>\n</g, "><")
    .trim();

const pages = [];
for (const file of readdirSync(join(SRC, "pages"))) {
  const raw = readFileSync(join(SRC, "pages", file), "utf8");
  const metaMatch = raw.match(/^<!--page\s*([\s\S]*?)-->/);
  if (!metaMatch) throw new Error(`${file}: falta el bloque <!--page {...} -->`);
  const meta = JSON.parse(metaMatch[1]);
  const [main, after = ""] = raw.slice(metaMatch[0].length).split("<!--after-->");
  const depth = meta.path.endsWith("/") ? meta.path.split("/").length - 1 : 0;
  const root = meta.absoluteRoot ? "/" : depth ? "../".repeat(depth) : "./";
  const canonical = url(meta.path === "404.html" ? "" : meta.path);

  // Precarga de la imagen principal (LCP)
  let preload = "";
  if (meta.preload) {
    const list = variants[meta.preload];
    preload = `<link rel="preload" as="image" imagesrcset="${list.map((v) => `${root}${v.path} ${v.w}w`).join(", ")}" imagesizes="${meta.preloadSizes}" fetchpriority="high">`;
  }
  const jsonld = (meta.jsonld ?? [])
    .map((k) => `<script type="application/ld+json">${JSON.stringify(JSONLD[k](meta)).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  const crumbs = meta.breadcrumb
    ? `<nav class="wrap crumbs" aria-label="Ruta"><ol><li><a href="${root}">Inicio</a></li><li aria-current="page">${esc(meta.breadcrumb)}</li></ol></nav>`
    : "";

  let html = [
    partial("head"),
    `<body data-page="${meta.id}" data-root="${root}" data-sw="${root}sw.js">`,
    partial("header"),
    `<main id="contenido" tabindex="-1">${crumbs}${main}</main>`,
    partial("footer"),
    partial("cart"),
    after,
    "</body></html>",
  ].join("\n");

  html = html
    .replace(/{{render:([\w-]+)}}/g, (m, k) => {
      if (!RENDER[k]) throw new Error(`${file}: no existe {{render:${k}}}`);
      return RENDER[k]();
    })
    .replace(/{{promo:(\w+)}}/g, (m, k) => formatPrice(PROMO.sizes[k].price))
    .replace(/{{current:(\w+)}}/g, (m, k) => (k === meta.id ? ' aria-current="page"' : ""))
    .replace(/{{font:([\w.-]+)}}/g, (m, f) => root + manifest[`fonts/${f}`])
    .replace(/{{(\w+)}}/g, (m, k) => {
      const values = {
        title: esc(meta.title),
        ogTitle: esc(meta.ogTitle ?? meta.title),
        description: esc(meta.description),
        canonical,
        siteUrl: SITE.url,
        root,
        css: root + cssFile,
        js: root + jsFile,
        preload,
        jsonld,
        robots: meta.noindex ? '<meta name="robots" content="noindex">' : "",
        year,
        years: year - SITE.since,
      };
      if (!(k in values)) throw new Error(`${file}: no existe {{${k}}}`);
      return values[k];
    });
  html = minifyHTML(expandImages(html, root));

  // Revisión: un solo h1 y toda imagen con alt
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) throw new Error(`${file}: tiene ${h1} <h1> (debe tener 1)`);
  const noAlt = html.match(/<img(?![^>]*\salt=)[^>]*>/);
  if (noAlt) throw new Error(`${file}: imagen sin alt: ${noAlt[0]}`);

  const out = meta.path.endsWith("/") || meta.path === "" ? join(DIST, meta.path, "index.html") : join(DIST, meta.path);
  write(out, html);
  pages.push({ ...meta, bytes: Buffer.byteLength(html) });
}

/* ---------- 6. Sitemap, robots, caché ---------- */
const indexed = pages.filter((p) => !p.noindex);
const today = new Date().toISOString().slice(0, 10);
write(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed
    .map((p) => `  <url><loc>${url(p.path)}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
write(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${url("sitemap.xml")}\n`);

// Service worker: guarda lo necesario para abrir el sitio sin conexión
const precache = [
  ...indexed.map((p) => `./${p.path}`),
  cssFile,
  jsFile,
  ...Object.entries(manifest)
    .filter(([k]) => k.startsWith("fonts/") || /^img\/(logo-96|pizza-pepperoni-(360|640)|lettering-400)\.webp$/.test(k))
    .map(([, v]) => v),
];
const version = hash(JSON.stringify([precache, Object.values(manifest), pages.map((p) => p.bytes)]));
write(
  join(DIST, "sw.js"),
  `/* Generado por build.mjs: no lo edites a mano */
const CACHE = "ig-${version}";
const PRECACHE = ${JSON.stringify(precache)};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("ig-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    // Páginas: primero la red (precios al día); sin conexión, la copia guardada
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("./"))),
    );
    return;
  }
  // Archivos con huella: primero la caché (nunca cambian)
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.pathname.includes("/${ASSETS}/")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
`,
);

// Reglas de caché para distintos hostings
write(
  join(DIST, "_headers"),
  `# Netlify / Cloudflare Pages
/${ASSETS}/*
  Cache-Control: public, max-age=31536000, immutable
/sw.js
  Cache-Control: no-cache
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`,
);
write(
  join(DIST, "vercel.json"),
  JSON.stringify(
    {
      cleanUrls: false,
      trailingSlash: true,
      headers: [
        { source: `/${ASSETS}/(.*)`, headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
        { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
        { source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] },
      ],
    },
    null,
    2,
  ) + "\n",
);
write(
  join(DIST, ".htaccess"),
  `# Apache / hosting compartido (cPanel)
ErrorDocument 404 /404.html
DirectoryIndex index.html

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/xml
</IfModule>

<IfModule mod_headers.c>
  # Archivos con huella en el nombre: 1 año
  <FilesMatch "\\.[0-9a-f]{10}\\.(css|js|webp|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  # Páginas y service worker: siempre revisar si hay versión nueva
  <FilesMatch "\\.(html|xml|txt)$|^sw\\.js$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  Header set X-Content-Type-Options "nosniff"
</IfModule>
`,
);

/* ---------- Resumen ---------- */
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const size = (f) => readFileSync(join(DIST, f)).length;
console.log(`CSS ${cssFile} ${kb(size(cssFile))}`);
console.log(`JS  ${jsFile} ${kb(size(jsFile))}`);
for (const p of pages) console.log(`/${p.path.padEnd(14)} ${kb(p.bytes)}`);
if (!existsSync(join(DIST, "index.html"))) throw new Error("No se generó index.html");
console.log("Listo: dist/");
