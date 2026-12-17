/* Plantillas HTML compartidas: las usa build.mjs para escribir las páginas
   y el navegador para actualizarlas. Así el HTML inicial y el de JavaScript
   son idénticos y nada "salta" al cargar. */
import {
  SIZES, SIZE, PIZZA_LINES, FLAVORS, LENA, LENA_SIZES, LENA_MAX_FLAVORS, EXTRA_LIST, PROMO, PROMO_FLAVORS,
  formatPrice, pizzaQuote, promoQuote, slug,
} from "./precios.js";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const forPeople = (x) => `Para ${x.people} ${x.people === 1 ? "persona" : "personas"}`;
export const shapeNote = (x) => (x.rect ? " en cuadros · rectangular" : "");

/* ---------------- Arma tu pizza (ventanita de la carta) ---------------- */
export const DEFAULT_PIZZA = { type: "normal", size: "g", flavors: [], crust: false, extras: [] };

export const maxFlavors = (s) => (s.type === "lena" ? LENA_MAX_FLAVORS : SIZE[s.size].maxFlavors);
const FRACTIONS = { 1: "Entera", 2: "½", 3: "⅓" };
const flavorList = (s) => (s.type === "lena" ? LENA : FLAVORS);

/** Aplica un cambio del formulario al estado de la pizza (sin tocar el original). */
export function updatePizza(s, name, value, checked) {
  let n = { ...s, flavors: [...s.flavors], extras: [...s.extras] };
  if (name === "type") {
    n = { ...n, type: value, flavors: [], crust: false, extras: [] };
    if (value === "lena" && !LENA_SIZES.includes(n.size)) n.size = "g";
  } else if (name === "size") n.size = value;
  else if (name === "add-flavor") {
    const max = maxFlavors(n);
    if (!n.flavors.includes(value)) n.flavors = max === 1 ? [value] : n.flavors.length < max ? [...n.flavors, value] : n.flavors;
  } else if (name === "remove-flavor") n.flavors = n.flavors.filter((id) => id !== value);
  else if (name === "crust") n.crust = checked;
  else if (name === "extra") n.extras = checked ? [...n.extras, value] : n.extras.filter((id) => id !== value);
  // Al bajar de tamaño se quedan solo los sabores que caben; la orilla solo existe en algunos tamaños
  n.flavors = n.flavors.slice(0, maxFlavors(n));
  if (n.type === "lena" || !SIZE[n.size].crust) n.crust = false;
  if (n.type === "lena") n.extras = [];
  return n;
}

/** ui: { qty, picking, img } */
export function pizzaSheetHTML(s, ui) {
  const lena = s.type === "lena";
  const size = SIZE[s.size];
  const max = maxFlavors(s);
  const q = pizzaQuote(s);
  const all = flavorList(s);
  const chosen = s.flavors.map((id) => all.find((f) => f.id === id)).filter(Boolean);
  const radio = (name, value, checked, inner, cls) =>
    `<label class="${cls}"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}>${inner}</label>`;
  const sizes = lena ? SIZES.filter((x) => LENA_SIZES.includes(x.id)) : SIZES;
  // Precio de cada tamaño con los sabores elegidos (o "desde" si aún no hay)
  const priceAt = (sid) =>
    chosen.length ? formatPrice(Math.max(...chosen.map((f) => f.prices[sid]))) : `<small>desde</small> ${formatPrice(Math.min(...all.map((f) => f.prices[sid])))}`;
  const sizeCards = sizes
    .map((x) =>
      radio(
        "size",
        x.id,
        x.id === s.size,
        `<b>${x.label}</b><span class="pz-people">${forPeople(x)}</span><span>${x.slices} ${x.rect ? "cuadros · rectangular" : "rebanadas"}</span><span>${
          lena || x.maxFlavors > 1 ? `Hasta ${lena ? LENA_MAX_FLAVORS : x.maxFlavors} sabores` : "1 sabor"
        }</span><strong>${priceAt(x.id)}</strong>${x.dineInOnly ? `<em>Solo para comer en el restaurante</em>` : ""}`,
        "pz-size",
      ),
    )
    .join("");

  const frac = FRACTIONS[chosen.length];
  const chips = chosen
    .map(
      (f, i) => `<li class="pz-chip"><span class="pie-n">${i + 1}</span><span><b>${frac === "Entera" ? "" : frac + " "}${esc(f.name)}</b><small>${formatPrice(
        f.prices[s.size],
      )}${f.description ? " · " + esc(f.description) : ""}</small></span><button type="button" class="pz-x" data-remove="${f.id}" aria-label="Quitar ${esc(
        f.name,
      )}">${icon("x", "icon icon-sm")}</button></li>`,
    )
    .join("");
  const canAdd = chosen.length < max;
  const showList = canAdd && (ui.picking || !chosen.length);
  const option = (f) =>
    s.flavors.includes(f.id)
      ? ""
      : `<li><button type="button" class="pz-opt" data-add="${f.id}"><span>${esc(f.name)}</span><b>${formatPrice(f.prices[s.size])}</b>${
          f.description ? `<small>${esc(f.description)}</small>` : ""
        }</button></li>`;
  const list = !showList
    ? ""
    : `<div class="pz-list" id="pz-list">${
        lena
          ? `<ul>${LENA.map(option).join("")}</ul>`
          : PIZZA_LINES.map(
              (line) => `<p class="pz-line">${esc(line.title)} <span>${formatPrice(line.prices[s.size])}</span></p><ul>${FLAVORS.filter((f) => f.line === line.id)
                .map(option)
                .join("")}</ul>`,
            ).join("")
      }</div>`;
  const addBtn =
    canAdd && chosen.length && !ui.picking
      ? `<button type="button" class="btn btn-outline pz-more" data-more>${icon("plus")} Agregar otro sabor <small>(${chosen.length + 1} de ${max})</small></button>`
      : "";
  const hint = chosen.length
    ? max === 1
      ? `La ${size.label.toLowerCase()} lleva 1 sabor.`
      : canAdd
        ? `Puedes combinar hasta ${max} sabores: se cobra el más caro.`
        : `Ya elegiste ${max} sabores.`
    : max === 1
      ? "Elige el sabor."
      : `Elige el primer sabor. Después puedes agregar ${max === 2 ? "otro para hacerla mitad y mitad" : "hasta 2 más"}.`;

  const extrasBlock = lena
    ? ""
    : `<details class="pz-extras"${s.crust || s.extras.length ? " open" : ""}><summary>Orilla de queso e ingredientes extra <small>Opcional</small></summary>
      ${
        size.crust
          ? `<label class="check-row"><input type="checkbox" name="crust"${s.crust ? " checked" : ""}><span>Orilla de queso</span><b>+${formatPrice(size.crust)}</b></label>`
          : `<p class="hint-box">La orilla de queso es solo para mediana, grande y familiar.</p>`
      }
      <p class="sub-label">Ingrediente extra: ${formatPrice(size.extra)} c/u · los marcados con ×2 cuentan doble</p>
      <div class="chips-grid">${EXTRA_LIST.map(
        (e) => `<label class="chip"><input type="checkbox" name="extra" value="${e.id}"${s.extras.includes(e.id) ? " checked" : ""}>${esc(e.name)}${
          e.double ? ` <small>×2</small>` : ""
        }</label>`,
      ).join("")}</div></details>`;

  const expensive = chosen.length > 1 ? chosen.reduce((a, b) => (b.prices[s.size] > a.prices[s.size] ? b : a)) : null;
  const qty = ui.qty;
  return `<h2 class="display" id="c-sheet-title">${chosen.length === 1 && max === 1 ? `Pizza ${esc(chosen[0].name)}` : "Arma tu pizza"}</h2>
  <div class="seg pz-type">${radio("type", "normal", !lena, "Tradicional", "seg-opt")}${radio("type", "lena", lena, "A la leña", "seg-opt")}</div>
  <fieldset class="pz-step"><legend>Tamaño</legend><div class="pz-sizes">${sizeCards}</div></fieldset>
  <fieldset class="pz-step"><legend>Sabores <span class="hint">${hint}</span></legend>
    <div class="pz-flavors">${pieHTML(chosen.map((f) => f.name), ui.img, !lena && !!size.rect)}
      <div>${chosen.length ? `<ol class="pz-chips">${chips}</ol>` : ""}${addBtn}</div>
    </div>
    ${list}
  </fieldset>
  ${extrasBlock}
  <div class="pz-foot">
    <div class="pz-sum">
      <p><b>${esc(size.label)}</b> · ${forPeople(size).toLowerCase()} · ${size.slices} ${size.rect ? "cuadros" : "rebanadas"}${size.dineInOnly ? " · solo para comer en el restaurante" : ""}</p>
      ${expensive ? `<p class="fine">Se cobra al precio de ${esc(expensive.name)}.</p>` : ""}
    </div>
    <div class="qty pz-qty" role="group" aria-label="Cantidad">
      <button type="button" data-qty="-1" aria-label="Una menos"${qty <= 1 ? " disabled" : ""}>${icon("minus", "icon icon-sm")}</button>
      <output aria-live="polite">${qty}</output>
      <button type="button" data-qty="1" aria-label="Una más">${icon("plus", "icon icon-sm")}</button>
    </div>
    <button type="submit" class="btn btn-red btn-big"${q.ok ? "" : " disabled"}>Agregar · <span aria-live="polite">${q.ok ? formatPrice(q.total * qty) : "elige un sabor"}</span></button>
  </div>`;
}

// Fiestera: pizza rectangular cortada en cuadros (8 × 5 = 40), dividida en franjas por sabor
const COLS = 8;
const ROWS = 5;
function rectHTML(names, img) {
  const n = Math.max(names.length, 1);
  const W = COLS * 20;
  const H = ROWS * 20;
  const grid = [
    ...Array.from({ length: COLS - 1 }, (_, i) => `<line x1="${(i + 1) * 20}" y1="0" x2="${(i + 1) * 20}" y2="${H}"/>`),
    ...Array.from({ length: ROWS - 1 }, (_, i) => `<line x1="0" y1="${(i + 1) * 20}" x2="${W}" y2="${(i + 1) * 20}"/>`),
  ].join("");
  const cuts = Array.from({ length: n - 1 }, (_, i) => {
    const x = ((i + 1) * W) / n;
    return `<line class="cut" x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${H}"/>`;
  }).join("");
  const badges = names
    .map((_, i) => `<span class="pie-n" style="left:${(((i + 0.5) * 100) / n).toFixed(1)}%;top:50%">${i + 1}</span>`)
    .join("");
  return `<div class="pie rect${names.length ? "" : " empty"}">${img}<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g class="grid">${grid}</g>${cuts}</svg>${badges}</div>`;
}

// Dibujo de la pizza redonda dividida en 1 o 2 partes
export function pieHTML(names, img, rect = false) {
  if (rect) return rectHTML(names, img);
  const n = Math.max(names.length, 1);
  const lines = n === 1 ? "" : Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2;
    return `<line x1="50" y1="50" x2="${(50 + 50 * Math.cos(a)).toFixed(2)}" y2="${(50 + 50 * Math.sin(a)).toFixed(2)}"/>`;
  }).join("");
  const badges = names.map((_, i) => {
    // Con 2 sabores, el 1 va a la izquierda y el 2 a la derecha
    const a = ((i + 0.5) * 2 * Math.PI) / n + Math.PI / 2;
    const r = n === 1 ? 0 : 27;
    return `<span class="pie-n" style="left:${(50 + r * Math.cos(a)).toFixed(1)}%;top:${(50 + r * Math.sin(a)).toFixed(1)}%">${i + 1}</span>`;
  }).join("");
  return `<div class="pie${names.length ? "" : " empty"}">${img}<svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${badges}</div>`;
}


/* ---------------- Miércoles 2x1 ---------------- */
export const DEFAULT_PROMO = { size: "g", flavors: [null, null], extras: [], extraOn: 0 };

export function promoHTML(s, available) {
  const size = PROMO.sizes[s.size];
  const q = promoQuote(s);
  const radio = (name, value, checked, inner, cls) =>
    `<label class="${cls}"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}>${inner}</label>`;
  const pick = (i) => `<fieldset class="b-step"><legend><span class="step-n">${i + 2}</span> Sabor de la pizza ${i + 1}</legend>
    <div class="seg wrap-seg">${PROMO_FLAVORS.map((f) => radio(`flavor${i}`, f.id, s.flavors[i] === f.id, esc(f.name), "seg-opt")).join("")}</div></fieldset>`;
  const status =
    available === null
      ? "Revisando la fecha…"
      : available
        ? "¡Hoy es miércoles de promoción!"
        : "Se pide en línea solo los miércoles, de febrero a noviembre.";
  return `<div class="b-main">
    <fieldset class="b-step"><legend><span class="step-n">1</span> Tamaño</legend>
      <div class="seg">${Object.entries(PROMO.sizes).map(([id, x]) => radio("size", id, id === s.size, `${x.label} <b>${formatPrice(x.price)}</b>`, "seg-opt")).join("")}</div>
    </fieldset>
    ${pick(0)}${pick(1)}
    <fieldset class="b-step"><legend><span class="step-n">4</span> Ingrediente extra <span class="hint">Opcional · ${formatPrice(size.extra)} c/u, a una sola pizza</span></legend>
      <div class="seg">${radio("extraOn", "0", s.extraOn !== 1, "En la pizza 1", "seg-opt")}${radio("extraOn", "1", s.extraOn === 1, "En la pizza 2", "seg-opt")}</div>
      <div class="chips-grid">${EXTRA_LIST.map(
        (e) => `<label class="chip"><input type="checkbox" name="extra" value="${e.id}"${s.extras.includes(e.id) ? " checked" : ""}>${esc(e.name)}${
          e.double ? ` <small>×2</small>` : ""
        }</label>`,
      ).join("")}</div>
    </fieldset>
  </div>
  <aside class="b-summary" aria-label="Tu promoción">
    <div class="b-sum-text">
      <p class="b-size display">${esc(size.label)}</p>
      <p class="promo-pick">${q.ok ? esc(q.detail) : "Elige el sabor de cada pizza."}</p>
      ${q.ok && q.extras ? `<dl class="b-break"><div><dt>Extras</dt><dd>+${formatPrice(q.extras)}</dd></div></dl>` : ""}
      <p class="fine promo-status" id="promo-available">${status}</p>
    </div>
    <div class="b-total"><span>Total</span><strong aria-live="polite">${q.ok ? formatPrice(q.total) : formatPrice(size.price)}</strong></div>
    <button type="submit" class="btn btn-red btn-big"${q.ok && available ? "" : " disabled"}>${icon("plus")} Agregar al pedido</button>
  </aside>`;
}

/* Tarjetas de tamaños (portada) */
export function sizesShowcaseHTML() {
  return SIZES.map(
    (x) => `<li class="size-show">
      <span class="size-dot${x.rect ? " rect" : ""}" style="--d:${(2.2 + Math.sqrt(x.slices) * 0.9).toFixed(2)}rem" aria-hidden="true"></span>
      <h3 class="display">${x.label}</h3>
      <p class="people">${forPeople(x)}</p>
      <p>${x.slices} rebanadas${shapeNote(x)}</p>
      <p class="size-rule">${x.maxFlavors === 1 ? "1 sabor" : `Hasta ${x.maxFlavors} sabores`}${x.dineInOnly ? " · solo en restaurante" : ""}</p>
      <p class="from">Desde <b>${formatPrice(Math.min(...FLAVORS.map((f) => f.prices[x.id])))}</b></p>
    </li>`,
  ).join("");
}

export { slug };
