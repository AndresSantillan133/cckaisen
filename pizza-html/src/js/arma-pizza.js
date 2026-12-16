/* Armador del 2x1 de los miércoles (el de mitad y mitad vive en la carta: carta.js) */
import { isPromoDay } from "./precios.js";
import { promoHTML, DEFAULT_PROMO } from "./vistas.js";
import { $, $$, addPromo } from "./carrito.js";

// Vuelve a dibujar sin perder el foco ni la posición del teclado
export function rerender(form, html, active) {
  const key = active && active.name ? [active.name, active.value] : null;
  form.innerHTML = html;
  if (key) $$(`input[name="${key[0]}"]`, form).find((i) => i.value === key[1])?.focus({ preventScroll: true });
}

export function initPromo() {
  const form = $("#promo-builder");
  if (!form) return;
  const available = isPromoDay();
  let s = { ...DEFAULT_PROMO, flavors: [null, null], extras: [] };
  const draw = (active) => rerender(form, promoHTML(s, available), active);
  draw();

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "size") s.size = t.value;
    else if (t.name === "flavor0") s.flavors = [t.value, s.flavors[1]];
    else if (t.name === "flavor1") s.flavors = [s.flavors[0], t.value];
    else if (t.name === "extraOn") s.extraOn = Number(t.value);
    else if (t.name === "extra") s.extras = t.checked ? [...s.extras, t.value] : s.extras.filter((id) => id !== t.value);
    else return;
    draw(t);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (available && addPromo(s)) {
      s = { ...s, flavors: [null, null], extras: [] };
      draw();
    }
  });
}
