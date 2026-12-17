/* Carta digital (página de menú): las páginas del menú impreso, con precios de precios.js.
   build.mjs la escribe en el HTML; carta.js le da el paso de página. */
import { SIZES, SIZE, PIZZA_LINES, FLAVORS, LENA, LENA_SIZES, PROMO, PROMO_FLAVORS, MENU, BRANCHES, SITE, formatPrice, telHref } from "./precios.js";
import { esc } from "./vistas.js";

const $p = (n) => formatPrice(n);
const people = (x) => `${x.people} ${x.people === 1 ? "persona" : "personas"}`;
const cat = (id) => MENU.find((c) => c.id === id);
const img = (name, alt, w, h, cls) =>
  `<img data-img="${name}" sizes="(min-width: 1024px) 22rem, 60vw" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" class="c-photo ${cls}">`;
const blob = (cls) =>
  `<svg class="c-blob ${cls}" viewBox="0 0 200 200" aria-hidden="true"><path fill="#f5b82e" d="M44 18c22-14 60-18 86-6s52 30 58 58-4 60-26 82-58 36-88 30-56-26-64-56 12-94 34-108z"/><path fill="#e63b2e" d="M52 26c20-12 54-14 78-4s46 28 50 54-6 54-26 72-52 30-78 24-48-24-54-50 10-84 30-96z"/></svg>`;
const plus = `<span class="c-add" aria-hidden="true">+</span>`;

// Renglón de platillo: es un botón que abre la ventanita para agregarlo
function itemRow(i) {
  const multi = i.variants.length > 1;
  const vars = multi ? `<span class="c-vars">${i.variants.map((v) => `<span>${esc(v.label)} <b>${$p(v.price)}</b></span>`).join("")}</span>` : "";
  return `<li><button type="button" class="c-row" data-item="${i.id}" aria-label="${esc(i.name)}${i.orderable === false ? ", solo en sucursal" : ", agregar"}">
    <span class="c-name">${esc(i.name)}</span><span class="c-dots"></span><span class="c-price">${multi ? "" : $p(i.variants[0].price)}</span>${
      i.orderable === false ? "" : plus
    }
    ${i.description ? `<small class="c-desc">${esc(i.description)}</small>` : ""}${vars}
  </button></li>`;
}
function flavorRow(f, type) {
  return `<li><button type="button" class="c-row" data-flavor="${f.id}" data-type="${type}" aria-label="Pizza ${esc(f.name)}, elegir tamaño">
    <span class="c-name">${esc(f.name)}</span><span class="c-dots"></span><span class="c-price"><small>desde</small> ${$p(Math.min(...Object.values(f.prices)))}</span>${plus}
    ${f.description ? `<small class="c-desc">${esc(f.description)}</small>` : ""}
  </button></li>`;
}
const priceBox = (prices, ids) =>
  `<dl class="c-box">${ids.map((id) => `<div><dt>${SIZE[id].label} <small>${people(SIZE[id])}</small></dt><dd>${$p(prices[id])}</dd></div>`).join("")}</dl>`;
// ---------- Reparto en páginas ----------
// Cada bloque tiene un "peso" aproximado (en renglones). Las secciones largas se parten
// en varias páginas para que la letra se pueda ver grande sin que nada se corte.
export const BUDGET = 18;
const lines = (text, perLine) => Math.ceil(String(text ?? "").length / perLine);
const W = {
  item: (i) => 1.15 + (i.description ? 0.75 * lines(i.description, 46) : 0) + (i.variants.length > 1 ? 1.1 * lines(i.variants.map((v) => v.label + " $000").join("  "), 52) : 0),
  flavor: (f) => 1.2 + (f.description ? 0.8 * lines(f.description, 40) : 0),
  label: 1.6,
  sub: (t) => 0.85 * lines(t, 48),
  note: (t) => 0.7 * lines(t, 58),
};
const TITLE = 2.4;
const PHOTO = 1.6;

const block = (w, html, kind = "") => ({ w, html, kind });
const liBlock = (w, html) => block(w, html, "li");
const keepNext = (b) => ({ ...b, keepNext: true }); // no se queda solo al final de la página

/** Reparte bloques en páginas. head: bloque que se repite arriba de cada página (p. ej. la caja de precios). */
function pack(id, title, blocks, { head = null, photo = "" } = {}) {
  const pages = [];
  let cur = [];
  let used = 0;
  const base = () => TITLE + (head ? head.w : 0) + (photo && pages.length === 0 ? PHOTO : 0);
  const flush = () => {
    if (cur.length) pages.push(cur);
    cur = [];
    used = 0;
  };
  blocks.forEach((b, i) => {
    const need = b.w + (b.keepNext && blocks[i + 1] ? blocks[i + 1].w : 0);
    if (cur.length && base() + used + need > BUDGET) flush();
    cur.push(b);
    used += b.w;
  });
  flush();
  return pages.map((bs, k) => {
    // Junta los renglones seguidos en una sola lista
    let html = head ? head.html : "";
    let open = false;
    for (const b of bs) {
      if (b.kind === "li" && !open) (html += `<ul class="c-list">`), (open = true);
      if (b.kind !== "li" && open) (html += `</ul>`), (open = false);
      html += b.html;
    }
    if (open) html += `</ul>`;
    const more = pages.length > 1 ? (k === 0 ? `<p class="c-more">Sigue en la página siguiente →</p>` : "") : "";
    return page(k ? `${id}-${k + 1}` : id, title, html + more, k === 0 ? photo : "", k > 0 ? title : null);
  });
}

function page(id, title, body, extra = "", contTitle = null) {
  return {
    id,
    title: contTitle ? `${contTitle} (continuación)` : title,
    html: `<div class="c-inner">${title ? `<h2 class="c-title">${esc(title)}</h2>` : ""}${body}</div>${extra}`,
  };
}

const groupBlocks = (g, showTitle) => [
  ...(showTitle ? [keepNext(block(W.label, `<h3 class="c-label">${esc(g.title)}</h3>`))] : []),
  ...(g.subtitle ? [keepNext(block(W.sub(g.subtitle), `<p class="c-sub">${esc(g.subtitle)}</p>`))] : []),
  ...g.items.map((i) => liBlock(W.item(i), itemRow(i))),
  ...(g.notes ?? []).map((n) => block(W.note(n), `<p class="c-note">${esc(n)}</p>`)),
];

export function cartaPages() {
  const line = (id) => PIZZA_LINES.find((l) => l.id === id);
  const flavorsOf = (id) => FLAVORS.filter((f) => f.line === id);
  const allIds = SIZES.map((s) => s.id);
  const P = [];

  P.push({
    id: "portada",
    title: "Portada",
    html: `<div class="c-cover">${blob("b-tr")}${blob("b-bl")}
      ${img("pizza-pepperoni", "Pizza de pepperoni con mezcla de quesos", 640, 640, "cover-pizza")}
      <img data-img="logo" sizes="8rem" alt="" width="192" height="178" class="cover-logo">
      <img data-img="lettering" sizes="20rem" alt="Irma &amp; Giuseppe" width="800" height="152" class="cover-lettering">
      <p class="cover-sub">Pizzería en Uruapan desde ${SITE.since}</p>
      <p class="cover-hint">Desliza o usa las flechas para pasar la página →</p></div>`,
  });

  // Tamaños: personas, rebanadas y cuántos sabores lleva cada uno
  P.push(
    ...pack("tamanos", "Pizzas", [
      keepNext(block(W.label, `<h3 class="c-label">Elige tu tamaño</h3>`)),
      ...SIZES.map((x) =>
        block(
          1.55,
          `<div class="c-size"><b>${x.label}</b><span>Para ${people(x)} · ${x.slices} ${x.rect ? "cuadros · rectangular" : "rebanadas"}</span><em>${
            x.maxFlavors === 1 ? "1 sabor" : `Hasta ${x.maxFlavors} sabores`
          }${x.dineInOnly ? " · solo en restaurante" : ""}</em></div>`,
        ),
      ),
    ]),
  );
  P.push(
    ...pack("mitad", "Mitad y mitad", [
      block(W.sub("x".repeat(110)), `<p class="c-text">Combina sabores en la misma pizza: mitad y mitad en mediana, grande y familiar, o hasta 3 sabores en la fiestera. Se cobra el precio del sabor más caro.</p>`),
      keepNext(block(W.label, `<h3 class="c-label">Orilla de queso</h3>`)),
      block(1.3, `<p class="c-text">Mediana ${$p(SIZE.m.crust)} · grande ${$p(SIZE.g.crust)} · familiar ${$p(SIZE.f.crust)}</p>`),
      keepNext(block(W.label, `<h3 class="c-label">Ingrediente extra</h3>`)),
      block(2.4, `<dl class="c-box c-box-sm">${SIZES.map((s) => `<div><dt>${s.label}</dt><dd>${$p(s.extra)}</dd></div>`).join("")}</dl>`),
      block(1.5, `<p class="c-note">Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.</p>`),
      block(2.2, `<button type="button" class="c-btn" data-build>Arma tu pizza</button>`),
    ], { photo: `${blob("b-br")}${img("pizza-pastor", "Pizza al pastor con piña y cebolla", 360, 360, "ph-br")}` }),
  );

  const pizzaPages = (id, photo) =>
    pack(
      id,
      `Pizzas ${line(id).title}`,
      flavorsOf(id).map((f) => liBlock(W.flavor(f), flavorRow(f, "normal"))),
      { head: block(4.4, priceBox(line(id).prices, allIds)), photo },
    );
  P.push(...pizzaPages("clasicas", `${blob("b-br")}${img("pizza-mexicana", "Pizza mexicana con chorizo y rajas de jalapeño", 360, 360, "ph-br")}`));
  P.push(...pizzaPages("especialidades", `${blob("b-br")}${img("pizza-pastor", "Pizza al pastor con piña y cebolla", 360, 360, "ph-br")}`));
  P.push(...pizzaPages("gourmet", `${blob("b-br")}${img("pizza-pepperoni", "Pizza recién horneada con queso gratinado", 640, 640, "ph-br")}`));

  P.push(
    ...pack(
      "lena",
      "A la leña",
      [
        block(W.sub("x".repeat(70)), `<p class="c-sub">Horneadas en nuestro horno de leña. Hasta 2 sabores; se cobra el más caro.</p>`),
        block(1, `<p class="c-note">Mediterránea: ${LENA_SIZES.map((s) => `${SIZE[s].label.toLowerCase()} ${$p(LENA[1].prices[s])}`).join(", ")}.</p>`),
        ...LENA.map((f) => liBlock(W.flavor(f), flavorRow(f, "lena"))),
      ],
      { head: block(2, priceBox(LENA[0].prices, LENA_SIZES)), photo: `${blob("b-br")}${img("pizza-veggie", "Pizza veggie a la leña con aceitunas y tomate", 360, 360, "ph-br")}` },
    ),
  );

  P.push(
    ...pack(
      "promociones",
      "Promociones",
      [
        keepNext(block(W.label, `<h3 class="c-label">Miércoles 2×1 en clásicas</h3>`)),
        block(3.4, `<div class="c-promo">${Object.values(PROMO.sizes).map((s) => `<p><span>${esc(s.label)}</span><b>${$p(s.price)}</b></p>`).join("")}</div>`),
        block(W.sub("Sabores: " + PROMO_FLAVORS.map((f) => f.name).join(", ")), `<p class="c-text">Sabores: ${PROMO_FLAVORS.map((f) => esc(f.name)).join(", ")}.</p>`),
        ...PROMO.notes.map((n) => block(W.note(n), `<p class="c-note">${esc(n)}</p>`)),
        block(2.2, `<a class="c-btn" href="{{root}}promociones/">Pide tu 2×1 aquí</a>`),
      ],
      { photo: `${blob("b-br")}${img("papas", "Canasta de papas a la francesa", 600, 381, "ph-br wide")}` },
    ),
  );

  const catPages = (id, photo, groups) => {
    const c = cat(id);
    const list = groups ? c.groups.filter((g) => groups.includes(g.id)) : c.groups;
    const title = groups && list.length === 1 ? list[0].title : c.label;
    return pack(`${id}${groups ? "-" + groups.join("-") : ""}`, title, list.flatMap((g) => groupBlocks(g, list.length > 1)), { photo });
  };
  P.push(...catPages("entradas", `${blob("b-br")}${img("papas", "Papas a la francesa con sal y paprika", 600, 381, "ph-br wide")}`));
  P.push(...catPages("alitas", `${blob("b-br")}${img("alitas", "Alitas bañadas en salsa BBQ", 560, 400, "ph-br wide")}`));
  P.push(...catPages("hamburguesas", `${blob("b-br")}${img("hamburguesa", "Hamburguesa con queso y papas", 697, 455, "ph-br wide")}`));

  const salad = cat("ensaladas").groups[0];
  P.push(
    ...pack("ensaladas", "Ensaladas", [
      ...(salad.subtitle ? [block(W.sub(salad.subtitle), `<p class="c-sub">${esc(salad.subtitle)}</p>`)] : []),
      ...salad.items.map((i) => liBlock(W.item(i), itemRow(i))),
      keepNext(block(W.label, `<h3 class="c-label">Ármala en 5 pasos</h3>`)),
      ...salad.options.map((o) =>
        block(
          0.75 + 0.7 * lines(o.values.join(", "), 50),
          `<p class="c-step"><b>${esc(o.title.replace(/^\d+\.\s*/, ""))}</b> ${o.values.map(esc).join(", ")}</p>`,
        ),
      ),
      ...(salad.notes ?? []).map((n) => block(W.note(n), `<p class="c-note">${esc(n)}</p>`)),
    ]),
  );
  P.push(...catPages("pastas", `${blob("b-br")}${img("pasta-carbonara", "Fetuccini a la carbonara", 700, 719, "ph-br")}`, ["pastas"]));
  P.push(...catPages("pastas", "", ["calzones"]));
  P.push(...catPages("bebidas", "", ["sin-alcohol"]));
  P.push(...catPages("bebidas", "", ["con-alcohol"]));
  P.push(...catPages("cafeteria", "", ["cafe"]));
  P.push(...catPages("cafeteria", "", ["postres"]));

  const back = [
    {
      id: "nosotros",
      title: "Nuestra receta",
      html: `<div class="c-inner c-back">
      <h2 class="c-title">Nuestra receta</h2>
      <h3 class="c-label">La mezcla de quesos</h3>
      <p class="c-text">Todo lo gratinado lleva nuestra mezcla de gouda, cheddar, mozzarella y Oaxaca, con su toque mexicano.</p>
      <h3 class="c-label">La masa</h3>
      <p class="c-text">La hacemos todos los días: masa integral con ingredientes de la mejor calidad.</p>
      <h3 class="c-label">El horno de leña</h3>
      <p class="c-text">Nuestras pizzas a la leña se hornean a fuego directo, como en Italia.</p>
    </div>${blob("b-br")}${img("pizza-veggie", "Pizza recién salida del horno de leña", 360, 360, "ph-br")}`,
    },
    {
      id: "contraportada",
      title: "Contraportada",
      html: `<div class="c-inner c-back">
      <img data-img="logo" sizes="7rem" alt="" width="192" height="178" class="back-logo">
      <h2 class="c-label">Sucursales</h2>
      <ul class="c-branches">${BRANCHES.map(
        (b) => `<li><b>${esc(b.name)}</b> ${esc(b.address)} · <a href="${telHref(b.phones[0])}">${b.phones[0]}</a></li>`,
      ).join("")}</ul>
      <p class="c-note">Lunes a domingo, 1:00 a 10:00 pm. Precios sujetos a cambio sin previo aviso.</p>
    </div>`,
    },
  ];
  // El libro necesita un número par de páginas: la hoja de la receta solo entra si hace falta
  P.push(...(P.length % 2 ? [back[1]] : back));
  if (P.length % 2) throw new Error("La carta debe tener un número par de páginas");
  return P;
}

// Hojas: cada una lleva una página al frente y otra atrás (como un libro)
export function cartaHTML() {
  const P = cartaPages();
  const leaves = [];
  for (let i = 0; i < P.length; i += 2) {
    const face = (p, n, side) =>
      `<section class="c-page ${side}" id="pagina-${n + 1}" data-page="${n}" data-id="${p.id}" style="z-index:${P.length - n}" aria-label="Página ${n + 1} de ${P.length}: ${esc(p.title)}">${p.html}<span class="c-num" aria-hidden="true">${n + 1}</span></section>`;
    leaves.push(`<div class="leaf">${face(P[i], i, "front")}${face(P[i + 1], i + 1, "back")}</div>`);
  }
  return leaves.join("");
}

// Índice para saltar a cada sección: botones + foto de cada una (en computadora giran en arco)
const SECTION_PHOTO = {
  "pizza-pepperoni": [640, 640], "pizza-mexicana": [360, 360], "pizza-pastor": [360, 360], "pizza-veggie": [360, 360],
  "horno-lena": [566, 677], papas: [600, 381], alitas: [560, 400], hamburguesa: [697, 455], "pasta-carbonara": [700, 719], restaurante: [675, 400],
};
export function cartaIndexHTML() {
  const P = cartaPages();
  const want = [
    ["tamanos", "Tamaños", "pizza-pepperoni"], ["mitad", "Mitad y mitad", "pizza-pastor"], ["clasicas", "Clásicas", "pizza-mexicana"],
    ["especialidades", "Especialidades", "pizza-pastor"], ["gourmet", "Gourmet", "pizza-pepperoni"], ["lena", "A la leña", "horno-lena"],
    ["promociones", "2×1 miércoles", "pizza-mexicana"], ["entradas", "Entradas", "papas"], ["alitas", "Alitas y más", "alitas"],
    ["hamburguesas", "Hamburguesas", "hamburguesa"], ["ensaladas", "Ensaladas", "pizza-veggie"], ["pastas-pastas", "Pastas", "pasta-carbonara"],
    ["bebidas-sin-alcohol", "Bebidas", "restaurante"], ["bebidas-con-alcohol", "Bar", "restaurante"], ["cafeteria-cafe", "Café y postres", "restaurante"],
  ];
  for (const [id] of want) if (!P.some((p) => p.id === id)) throw new Error(`Índice de la carta: no existe la página ${id}`);
  const photos = [...new Set(want.map((w) => w[2]))];
  return `<div class="arc-preview" aria-hidden="true">${photos
    .map((n) => `<img data-img="${n}" sizes="12rem" alt="" width="${SECTION_PHOTO[n][0]}" height="${SECTION_PHOTO[n][1]}" loading="lazy" data-photo="${n}">`)
    .join("")}</div><div class="arc-list">${want
    .map(([id, label, photo], i) => `<button type="button" class="tab arc-item" data-go="${P.findIndex((p) => p.id === id)}" data-i="${i}" data-photo="${photo}">${label}</button>`)
    .join("")}</div>`;
}
