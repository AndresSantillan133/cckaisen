/* Generado por build.mjs: no lo edites a mano */
const CACHE = "ig-ef3566d64c";
const PRECACHE = ["./","./menu/","./nosotros/","./promociones/","./sucursales/","assets/main.eeb63e39c6.css","assets/main.e50f2d384e.js","assets/lettering-400.31c908d393.webp","assets/logo-96.d163a3e449.webp","assets/pizza-pepperoni-360.ff3023ba9b.webp","assets/pizza-pepperoni-640.330e683ea0.webp","assets/inter-latin-wght-normal.7607354f1c.woff2","assets/oswald-latin-500-normal.541b128823.woff2","assets/oswald-latin-700-normal.aae665c75a.woff2"];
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
          if (res.ok && url.pathname.includes("/assets/")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
