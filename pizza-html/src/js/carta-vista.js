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
const groupBlock = (g, showTitle) =>
  `${showTitle ? `<h3 class="c-label">${esc(g.title)}</h3>` : ""}${g.subtitle ? `<p class="c-sub">${esc(g.subtitle)}</p>` : ""}
  <ul class="c-list">${g.items.map(itemRow).join("")}</ul>${(g.notes ?? []).map((n) => `<p class="c-note">${esc(n)}</p>`).join("")}`;

function page(id, title, body, extra = "") {
  return { id, title, html: `<div class="c-inner">${title ? `<h2 class="c-title">${esc(title)}</h2>` : ""}${body}</div>${extra}` };
}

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

  P.push(
    page(
      "tamanos",
      "Pizzas",
      `<h3 class="c-label">Elige tu tamaño</h3>
      <ul class="c-sizes">${SIZES.map(
        (x) => `<li><b>${x.label}</b><span>Para ${people(x)} · ${x.slices} ${x.rect ? "cuadros · rectangular" : "rebanadas"}</span><em>${
          x.maxFlavors === 1 ? "1 sabor" : `Hasta ${x.maxFlavors} sabores`
        }${x.delivery ? "" : " · solo para recoger"}</em></li>`,
      ).join("")}</ul>
      <h3 class="c-label">Mitad y mitad</h3>
      <p class="c-text">Combina sabores en la misma pizza: se cobra el precio del sabor más caro.</p>
      <p class="c-note">Orilla de queso: mediana ${$p(SIZE.m.crust)}, grande ${$p(SIZE.g.crust)}, familiar ${$p(SIZE.f.crust)}.</p>
      <p class="c-note">Ingrediente extra: ${SIZES.map((s) => `${s.label.toLowerCase()} ${$p(s.extra)}`).join(", ")}. Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.</p>
      <button type="button" class="c-btn" data-build>Arma tu pizza mitad y mitad</button>`,
    ),
  );

  const pizzaPage = (id, photo) =>
    page(
      id,
      `Pizzas ${line(id).title}`,
      `${priceBox(line(id).prices, allIds)}<ul class="c-list">${flavorsOf(id).map((f) => flavorRow(f, "normal")).join("")}</ul>`,
      photo,
    );
  P.push(pizzaPage("clasicas", `${blob("b-br")}${img("pizza-mexicana", "Pizza mexicana con chorizo y rajas de jalapeño", 360, 360, "ph-br")}`));
  P.push(pizzaPage("especialidades", `${blob("b-br")}${img("pizza-pastor", "Pizza al pastor con piña y cebolla", 360, 360, "ph-br")}`));
  P.push(pizzaPage("gourmet", `${blob("b-br")}${img("pizza-pepperoni", "Pizza recién horneada con queso gratinado", 640, 640, "ph-br")}`));

  P.push(
    page(
      "lena",
      "A la leña",
      `<p class="c-sub">Horneadas en nuestro horno de leña. Hasta 2 sabores; se cobra el más caro.</p>
      ${priceBox(LENA[0].prices, LENA_SIZES)}
      <p class="c-note">Mediterránea: ${LENA_SIZES.map((s) => `${SIZE[s].label.toLowerCase()} ${$p(LENA[1].prices[s])}`).join(", ")}.</p>
      <ul class="c-list">${LENA.map((f) => flavorRow(f, "lena")).join("")}</ul>`,
      `${blob("b-br")}${img("pizza-veggie", "Pizza veggie a la leña con aceitunas y tomate", 360, 360, "ph-br")}`,
    ),
  );

  P.push(
    page(
      "promociones",
      "Promociones",
      `<h3 class="c-label">Miércoles 2×1 en clásicas</h3>
      <div class="c-promo">${Object.values(PROMO.sizes).map((s) => `<p><span>${esc(s.label)}</span><b>${$p(s.price)}</b></p>`).join("")}</div>
      <p class="c-text">Sabores: ${PROMO_FLAVORS.map((f) => esc(f.name)).join(", ")}.</p>
      ${PROMO.notes.map((n) => `<p class="c-note">${esc(n)}</p>`).join("")}
      <a class="c-btn" href="{{root}}promociones/">Pide tu 2×1 aquí</a>`,
      `${blob("b-br")}${img("papas", "Canasta de papas a la francesa", 600, 381, "ph-br wide")}`,
    ),
  );

  const catPage = (id, photo, groups) => {
    const c = cat(id);
    const list = groups ? c.groups.filter((g) => groups.includes(g.id)) : c.groups;
    const title = groups && list.length === 1 ? list[0].title : c.label;
    return page(`${id}${groups ? "-" + groups.join("-") : ""}`, title, list.map((g) => groupBlock(g, list.length > 1)).join(""), photo);
  };
  P.push(catPage("entradas", `${blob("b-br")}${img("papas", "Papas a la francesa con sal y paprika", 600, 381, "ph-br wide")}`));
  P.push(catPage("alitas", `${blob("b-br")}${img("alitas", "Alitas bañadas en salsa BBQ", 560, 400, "ph-br wide")}`));
  P.push(catPage("hamburguesas", `${blob("b-br")}${img("hamburguesa", "Hamburguesa con queso y papas", 697, 455, "ph-br wide")}`));

  const salad = cat("ensaladas").groups[0];
  P.push(
    page(
      "ensaladas",
      "Ensaladas",
      `<p class="c-sub">${esc(salad.subtitle)}</p><ul class="c-list">${salad.items.map(itemRow).join("")}</ul>
      <ol class="c-steps">${salad.options.map((o) => `<li><b>${esc(o.title.replace(/^\d+\.\s*/, ""))}</b> ${o.values.map(esc).join(", ")}</li>`).join("")}</ol>
      ${(salad.notes ?? []).map((n) => `<p class="c-note">${esc(n)}</p>`).join("")}`,
    ),
  );
  P.push(catPage("pastas", `${blob("b-br")}${img("pasta-carbonara", "Fetuccini a la carbonara", 700, 719, "ph-br")}`, ["pastas"]));
  P.push(catPage("pastas", "", ["calzones"]));
  P.push(catPage("bebidas", "", ["sin-alcohol"]));
  P.push(catPage("bebidas", "", ["con-alcohol"]));
  P.push(catPage("cafeteria", "", ["cafe"]));
  P.push(catPage("cafeteria", "", ["postres"]));

  P.push({
    id: "contraportada",
    title: "Contraportada",
    html: `<div class="c-inner c-back">
      <img data-img="logo" sizes="7rem" alt="" width="192" height="178" class="back-logo">
      <h2 class="c-label">Nuestra mezcla de quesos</h2>
      <p class="c-text">Todo lo gratinado lleva nuestra mezcla de gouda, cheddar, mozzarella y Oaxaca, con su toque mexicano.</p>
      <h2 class="c-label">Nuestra masa</h2>
      <p class="c-text">La hacemos todos los días: masa integral con ingredientes de la mejor calidad.</p>
      <h2 class="c-label">Sucursales</h2>
      <ul class="c-branches">${BRANCHES.map(
        (b) => `<li><b>${esc(b.name)}</b> ${esc(b.address)} · <a href="${telHref(b.phones[0])}">${b.phones[0]}</a></li>`,
      ).join("")}</ul>
      <p class="c-note">Lunes a domingo, 1:00 a 10:00 pm. Precios sujetos a cambio sin previo aviso.</p>
    </div>`,
  });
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

// Índice para saltar a cada sección
export function cartaIndexHTML() {
  const P = cartaPages();
  const want = [
    ["tamanos", "Tamaños"], ["clasicas", "Clásicas"], ["especialidades", "Especialidades"], ["gourmet", "Gourmet"], ["lena", "Leña"],
    ["promociones", "2×1"], ["entradas", "Entradas"], ["alitas", "Alitas"], ["hamburguesas", "Hamburguesas"], ["ensaladas", "Ensaladas"],
    ["pastas-pastas", "Pastas"], ["bebidas-sin-alcohol", "Bebidas"], ["bebidas-con-alcohol", "Bar"], ["cafeteria-cafe", "Café y postres"],
  ];
  for (const [id] of want) if (!P.some((p) => p.id === id)) throw new Error(`Índice de la carta: no existe la página ${id}`);
  return want.map(([id, label]) => `<button type="button" class="tab" data-go="${P.findIndex((p) => p.id === id)}">${label}</button>`).join("");
}
