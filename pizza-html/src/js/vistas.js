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

/* ---------------- Tarjetas del menú ---------------- */
export function cardHTML(item, level = 4) {
  const multi = item.variants.length > 1;
  const v = item.variants[0];
  const orderable = item.orderable !== false;
  const h = `h${level}`;
  const sizes = multi
    ? `<fieldset class="sizes"><legend class="sr-only">Tamaño de ${esc(item.name)}</legend>${item.variants
        .map(
          (x, i) => `<label class="size"><input type="radio" name="size-${item.id}" value="${x.id}" data-item="${item.id}"${
            i === 0 ? " checked" : ""
          }><b>${esc(x.label)}</b><small>${formatPrice(x.price)}</small></label>`,
        )
        .join("")}</fieldset>`
    : "";
  const action = orderable
    ? `<button type="button" class="btn btn-red add-btn" data-add="${item.id}" aria-label="Agregar ${esc(item.name)}${
        multi ? `, ${esc(v.label)}` : ""
      }, ${formatPrice(v.price)}">${icon("plus")} Agregar</button>`
    : `<span class="only">Solo en sucursal</span>`;
  return `<article class="card" data-card="${item.id}">
    <div class="card-top"><${h} class="display card-title">${esc(item.name)}</${h}>${multi ? "" : `<span class="price">${formatPrice(v.price)}</span>`}</div>
    ${item.description ? `<p class="card-desc">${esc(item.description)}</p>` : ""}
    ${sizes}
    <div class="card-foot">${multi ? `<span class="price" data-price>${formatPrice(v.price)}</span>` : "<span></span>"}${action}</div>
  </article>`;
}

export const forPeople = (x) => `Para ${x.people} ${x.people === 1 ? "persona" : "personas"}`;
export const shapeNote = (x) => (x.rect ? " en cuadros · rectangular" : "");

const searchText = (...parts) => esc(normalize(parts.filter(Boolean).join(" ")));

function priceTable(prices, sizes, caption) {
  return `<table class="price-table"><caption class="sr-only">${esc(caption)}</caption>
    <thead><tr>${sizes.map((s) => `<th scope="col">${SIZE[s].label}<small>${SIZE[s].people} ${SIZE[s].people === 1 ? "persona" : "personas"}${SIZE[s].rect ? ", rectangular" : ""}</small></th>`).join("")}</tr></thead>
    <tbody><tr>${sizes.map((s) => `<td>${formatPrice(prices[s])}</td>`).join("")}</tr></tbody></table>`;
}

function flavorCard(f, type, fromPrice) {
  return `<li data-search="${searchText(f.name, f.description, type === "lena" ? "leña" : f.lineTitle, "pizza")}">
    <article class="card flavor-card">
      <h4 class="display card-title">${esc(f.name)}</h4>
      ${f.description ? `<p class="card-desc">${esc(f.description)}</p>` : ""}
      <div class="card-foot"><span class="from">Desde <b>${formatPrice(fromPrice)}</b></span>
      <a href="#arma" class="btn btn-red add-btn" data-pick="${f.id}" data-type="${type}" aria-label="Armar una pizza con ${esc(f.name)}">${icon("plus")} Elegir</a></div>
    </article></li>`;
}

/* Sección de sabores de pizza (página de menú) */
export function flavorsHTML() {
  const sizeIds = SIZES.map((s) => s.id);
  const lines = PIZZA_LINES.map(
    (line) => `<div class="group" data-group>
      <div class="group-head"><h3 class="display">${esc(line.title)}</h3>${priceTable(line.prices, sizeIds, `Precios de pizzas ${line.title.toLowerCase()} por tamaño`)}</div>
      <ul class="items">${FLAVORS.filter((f) => f.line === line.id).map((f) => flavorCard(f, "normal", line.prices.ind)).join("")}</ul>
    </div>`,
  ).join("");
  return `<div class="category" id="cat-pizzas" data-category="pizzas">
    <div class="category-head"><h2 class="display">Sabores de pizza</h2></div>
    <p class="cat-lead">Individual y chica: 1 sabor. Mediana, grande y familiar: hasta 2 sabores. Fiestera: hasta 3. Si combinas, se cobra el precio del sabor más caro.</p>
    ${lines}
    <p class="note">Ingrediente extra: individual $${SIZE.ind.extra}, chica $${SIZE.ch.extra}, mediana $${SIZE.m.extra}, grande $${SIZE.g.extra}, familiar $${SIZE.f.extra}, fiestera $${SIZE.fi.extra}. Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.</p>
    <p class="note">Orilla de queso: mediana $${SIZE.m.crust}, grande $${SIZE.g.crust}, familiar $${SIZE.f.crust}.</p>
  </div>
  <div class="category" id="cat-lena" data-category="lena">
    <div class="category-head"><h2 class="display">Pizzas a la leña</h2></div>
    <p class="cat-lead">Horneadas en nuestro horno de leña. Mediana, grande o familiar, hasta 2 sabores de leña; se cobra el más caro.</p>
    <div class="group" data-group>
      <div class="group-head"><h3 class="sr-only">Sabores a la leña</h3>${priceTable(LENA[0].prices, LENA_SIZES, "Precios de pizzas a la leña por tamaño")}
      <p>Mediterránea: ${LENA_SIZES.map((s) => `${SIZE[s].label.toLowerCase()} ${formatPrice(LENA[1].prices[s])}`).join(" · ")}</p></div>
      <ul class="items">${LENA.map((f) => flavorCard(f, "lena", f.prices.m)).join("")}</ul>
    </div>
  </div>`;
}

/* Resto del menú */
export function menuHTML(menu, imgTag) {
  return menu
    .map((c) => {
      const single = c.groups.length === 1;
      return `<div class="category" id="cat-${c.id}" data-category="${c.id}">
      <div class="category-head"><h2 class="display">${esc(c.label)}</h2>${
        c.image ? imgTag(c.image.name, c.image.alt, c.image.w, c.image.h, "(min-width: 640px) 12rem, 1px", "cat-img") : ""
      }</div>
      ${c.groups
        .map(
          (g) => `<div class="group" data-group>
          ${
            !single || g.subtitle
              ? `<div class="group-head">${!single ? `<h3 class="display">${esc(g.title)}</h3>` : ""}${g.subtitle ? `<p>${esc(g.subtitle)}</p>` : ""}</div>`
              : ""
          }
          <ul class="items">${g.items
            .map((i) => `<li data-search="${searchText(i.name, i.description, g.title, c.label)}">${cardHTML(i, single ? 3 : 4)}</li>`)
            .join("")}</ul>
          ${
            g.options
              ? `<div class="options">${g.options.map((o) => `<div><b>${esc(o.title)}</b><p>${o.values.map(esc).join(" · ")}</p></div>`).join("")}</div>`
              : ""
          }
          ${(g.notes ?? []).map((n) => `<p class="note">${esc(n)}</p>`).join("")}
        </div>`,
        )
        .join("")}
    </div>`;
    })
    .join("");
}

/* ---------------- Arma tu pizza ---------------- */
export const DEFAULT_PIZZA = { type: "normal", size: "g", flavors: [], crust: false, extras: [] };

export const maxFlavors = (s) => (s.type === "lena" ? LENA_MAX_FLAVORS : SIZE[s.size].maxFlavors);
const FRACTIONS = { 1: "Entera", 2: "½", 3: "⅓" };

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
function pieHTML(names, img, rect = false) {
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

export function builderHTML(s, pieImg = "") {
  const lena = s.type === "lena";
  const size = SIZE[s.size];
  const max = maxFlavors(s);
  const q = pizzaQuote(s);
  const sizes = lena ? SIZES.filter((x) => LENA_SIZES.includes(x.id)) : SIZES;
  const chosen = s.flavors.map((id) => (lena ? LENA : FLAVORS).find((f) => f.id === id)).filter(Boolean);
  const full = chosen.length >= max;
  const radio = (name, value, checked, inner, cls) =>
    `<label class="${cls}"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}>${inner}</label>`;

  const fromPrice = (sid) => Math.min(...(lena ? LENA : FLAVORS).map((f) => f.prices[sid]));
  const sizeCards = sizes
    .map((x) =>
      radio(
        "size",
        x.id,
        x.id === s.size,
        `<b>${x.label}</b><small class="people">${forPeople(x)}</small><small>${x.slices} rebanadas${shapeNote(x)}</small><small>${
          lena ? `Hasta ${LENA_MAX_FLAVORS} sabores` : x.maxFlavors === 1 ? "1 sabor" : `Hasta ${x.maxFlavors} sabores`
        }</small><span class="from">Desde ${formatPrice(fromPrice(x.id))}</span>${x.delivery ? "" : `<em class="pickup">Solo para recoger</em>`}`,
        "size-card",
      ),
    )
    .join("");

  const flavorBox = (f) => {
    const on = s.flavors.includes(f.id);
    const disabled = !on && full && max > 1;
    return `<label class="flavor${disabled ? " is-off" : ""}"><input type="checkbox" name="flavor" value="${f.id}"${on ? " checked" : ""}${
      disabled ? " disabled" : ""
    }><span class="flavor-name">${esc(f.name)}</span><span class="flavor-price">${formatPrice(f.prices[s.size])}</span>${
      f.description ? `<small>${esc(f.description)}</small>` : ""
    }</label>`;
  };
  const flavorGroups = lena
    ? `<div class="flavor-grid">${LENA.map(flavorBox).join("")}</div>`
    : PIZZA_LINES.map(
        (line) => `<p class="flavor-line">${esc(line.title)} <span>${formatPrice(line.prices[s.size])}</span></p>
        <div class="flavor-grid">${FLAVORS.filter((f) => f.line === line.id).map(flavorBox).join("")}</div>`,
      ).join("");

  const extrasStep = lena
    ? ""
    : `<fieldset class="b-step"><legend><span class="step-n">4</span> Orilla e ingredientes extra <span class="hint">Opcional</span></legend>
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
      ).join("")}</div>
    </fieldset>`;

  const frac = FRACTIONS[chosen.length] ?? "";
  const legend = chosen.length
    ? `<ol class="legend">${chosen
        .map((f) => `<li><span class="pie-n">${chosen.indexOf(f) + 1}</span> ${frac === "Entera" ? "" : frac + " "}${esc(f.name)} <small>${formatPrice(f.prices[s.size])}</small></li>`)
        .join("")}</ol>`
    : `<p class="legend-empty">Elige ${max === 1 ? "1 sabor" : `hasta ${max} sabores`}.</p>`;
  const expensive = chosen.length > 1 ? chosen.reduce((a, b) => (b.prices[s.size] > a.prices[s.size] ? b : a)) : null;

  return `<div class="b-main">
    <fieldset class="b-step"><legend><span class="step-n">1</span> Tipo de pizza</legend>
      <div class="seg">${radio("type", "normal", !lena, "Tradicional", "seg-opt")}${radio("type", "lena", lena, "A la leña", "seg-opt")}</div>
    </fieldset>
    <fieldset class="b-step"><legend><span class="step-n">2</span> Tamaño</legend>
      <div class="size-grid">${sizeCards}</div>
    </fieldset>
    <fieldset class="b-step"><legend><span class="step-n">3</span> Sabores <span class="hint" id="flavor-hint">${
      max === 1 ? "Elige 1 sabor" : `Elige hasta ${max} · se cobra el más caro`
    }</span></legend>
      ${flavorGroups}
    </fieldset>
    ${extrasStep}
  </div>
  <aside class="b-summary" aria-label="Tu pizza">
    ${pieHTML(chosen.map((f) => f.name), pieImg, !lena && !!size.rect)}
    <div class="b-sum-text">
      <p class="b-size display">${q.ok ? esc(q.label) : `Pizza ${size.label.toLowerCase()}${lena ? " a la leña" : ""}`}</p>
      ${legend}
      ${expensive ? `<p class="fine">Se cobra al precio de ${esc(expensive.name)}.</p>` : ""}
      <dl class="b-break">
        ${q.ok && q.crust ? `<div><dt>Orilla de queso</dt><dd>+${formatPrice(q.crust)}</dd></div>` : ""}
        ${q.ok && q.extras ? `<div><dt>Extras</dt><dd>+${formatPrice(q.extras)}</dd></div>` : ""}
      </dl>
      ${size.delivery ? "" : `<p class="pickup-note">${icon("bag", "icon icon-sm")} La chica es solo para recoger en sucursal.</p>`}
    </div>
    <div class="b-total"><span>Total</span><strong aria-live="polite">${q.ok ? formatPrice(q.total) : "—"}</strong></div>
    <button type="submit" class="btn btn-red btn-big"${q.ok ? "" : " disabled"}>${icon("plus")} Agregar al pedido</button>
  </aside>`;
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
      <p class="size-rule">${x.maxFlavors === 1 ? "1 sabor" : `Hasta ${x.maxFlavors} sabores`}${x.delivery ? "" : " · solo para recoger"}</p>
      <p class="from">Desde <b>${formatPrice(Math.min(...FLAVORS.map((f) => f.prices[x.id])))}</b></p>
    </li>`,
  ).join("");
}

export { slug };
