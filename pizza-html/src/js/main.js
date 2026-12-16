/* Arranque: cada función revisa si su sección existe en la página actual */
import { SITE, isOpenNow, isPromoDay, isPromoSeason, whatsappHref } from "./precios.js";
import { $, $$, initCart } from "./carrito.js";
import { initMenu } from "./menu.js";
import { initBuilder, initPromo } from "./arma-pizza.js";
import { initSlice } from "./rebanada.js";

function initStatus() {
  const year = new Date().getFullYear();
  $$("[data-years]").forEach((el) => (el.textContent = year - SITE.since));
  $$("[data-year]").forEach((el) => (el.textContent = year));
  const open = isOpenNow();
  $$("[data-open]").forEach((el) => {
    el.querySelector(".dot")?.classList.toggle("open", open);
    const t = el.querySelector("[data-open-text]");
    if (t) t.textContent = open ? "Abierto ahora" : "Cerrado ahora";
  });
  $$("[data-promo-status]").forEach(
    (el) => (el.textContent = isPromoDay() ? "¡Hoy es miércoles de promoción!" : isPromoSeason() ? "Todos los miércoles" : "Regresa el 1 de febrero"),
  );
  $$("[data-whatsapp]").forEach((a) => (a.href = whatsappHref(a.dataset.whatsapp)));
}

initStatus();
initCart();
initMenu();
initBuilder();
initPromo();
initSlice();

// Caché sin conexión (solo funciona en http/https, no al abrir el archivo directo)
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && document.body.dataset.sw) {
  addEventListener("load", () => navigator.serviceWorker.register(document.body.dataset.sw).catch(() => {}));
}
