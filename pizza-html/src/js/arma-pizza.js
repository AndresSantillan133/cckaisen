/* Arma tu pizza (mitad y mitad) y el armador del 2x1 de los miércoles */
import { LENA_SIZES, FLAVOR, LENA_BY_ID, isPromoDay } from "./precios.js";
import { builderHTML, promoHTML, DEFAULT_PIZZA, DEFAULT_PROMO, maxFlavors } from "./vistas.js";
import { $, $$, addPizza, addPromo } from "./carrito.js";

// Vuelve a dibujar sin perder el foco ni la posición del teclado
function rerender(form, html, active) {
  const key = active && active.name ? [active.name, active.value] : null;
  form.innerHTML = html;
  if (key) $$(`input[name="${key[0]}"]`, form).find((i) => i.value === key[1])?.focus({ preventScroll: true });
}

export function initBuilder() {
  const form = $("#builder");
  if (!form) return;
  const pieImg = $(".pie img", form)?.outerHTML ?? "";
  let s = { ...DEFAULT_PIZZA, flavors: [], extras: [] };
  const draw = (active) => rerender(form, builderHTML(s, pieImg), active);
  // Viene de la carta digital con un sabor elegido
  const pre = new URLSearchParams(location.search).get("sabor");
  if (pre && (FLAVOR[pre] || LENA_BY_ID[pre])) {
    s = { ...s, type: LENA_BY_ID[pre] ? "lena" : "normal", flavors: [pre] };
    draw();
  }

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "type") {
      s = { ...s, type: t.value, flavors: [], crust: false, extras: [] };
      if (t.value === "lena" && !LENA_SIZES.includes(s.size)) s.size = "g";
    } else if (t.name === "size") {
      s.size = t.value;
      s.flavors = s.flavors.slice(0, maxFlavors(s));
      if (!form.querySelector(`[name="crust"]`)) s.crust = false;
    } else if (t.name === "flavor") {
      const max = maxFlavors(s);
      if (t.checked) s.flavors = max === 1 ? [t.value] : s.flavors.length < max ? [...s.flavors, t.value] : s.flavors;
      else s.flavors = s.flavors.filter((id) => id !== t.value);
    } else if (t.name === "crust") s.crust = t.checked;
    else if (t.name === "extra") s.extras = t.checked ? [...s.extras, t.value] : s.extras.filter((id) => id !== t.value);
    else return;
    // La orilla solo existe en algunos tamaños
    if (s.type === "lena" || !["m", "g", "f"].includes(s.size)) s.crust = false;
    draw(t);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (addPizza(s)) {
      s = { ...s, flavors: [], crust: false, extras: [] };
      draw();
      $("button[type=submit]", form).focus({ preventScroll: true });
    }
  });

  // "Elegir" en las tarjetas de sabores
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-pick]");
    if (!a) return;
    const type = a.dataset.type;
    if (type !== s.type) s = { ...s, type, flavors: [], crust: false, extras: [] };
    if (type === "lena" && !LENA_SIZES.includes(s.size)) s.size = "g";
    const max = maxFlavors(s);
    if (!s.flavors.includes(a.dataset.pick)) s.flavors = max === 1 ? [a.dataset.pick] : [...s.flavors, a.dataset.pick].slice(-max);
    draw();
  });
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
