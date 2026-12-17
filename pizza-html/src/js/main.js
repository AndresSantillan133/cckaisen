/* Arranque: cada función revisa si su sección existe en la página actual */
import { SITE, isOpenNow, isPromoDay, isPromoSeason, whatsappHref } from "./precios.js";
import { $, $$, initCart } from "./carrito.js";
import { initPromo } from "./arma-pizza.js";
import { initCarta } from "./carta.js";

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

// Menú del celular: se cierra al tocar fuera o con Escape
function initNavMenu() {
  const menu = $("#nav-menu");
  if (!menu) return;
  const summary = $("summary", menu);
  const sync = () => summary.setAttribute("aria-label", menu.open ? "Cerrar menú" : "Abrir menú");
  menu.addEventListener("toggle", sync);
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
}

initStatus();
initNavMenu();
initCart();
initPromo();
initCarta();

// Caché sin conexión (solo funciona en http/https, no al abrir el archivo directo)
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && document.body.dataset.sw) {
  addEventListener("load", () => navigator.serviceWorker.register(document.body.dataset.sw).catch(() => {}));
}
