/* =========================================================
   Irma & Giuseppe Pizza — menú, carrito y pedido por WhatsApp
   Para cambiar precios o platillos, edita la sección MENÚ.
   ========================================================= */
"use strict";

/* ---------------- CONFIGURACIÓN ---------------- */
const SITE = {
  shortCode: "IG", // prefijo del folio, ej. IG-1216-4X5E
  since: 1988,
  whatsapp: "5214521203886", // código de país + número, sin "+"
  openMinute: 13 * 60, // 1:00 pm
  closeMinute: 22 * 60, // 10:00 pm
  timeZone: "America/Mexico_City",
  promoFromMonth: 2, // febrero
  promoToMonth: 11, // noviembre
};

const BRANCHES = [
  { id: "latinoamericana", name: "Matriz Latinoamericana", address: "Av. Latinoamericana 2020, Col. San José Obrero" },
  { id: "la-fuente", name: "Calzada la Fuente", address: "Calzada la Fuente 2526" },
  { id: "americas", name: "Av. Américas", address: "Av. Américas 40-A" },
];

/* ---------------- MENÚ ---------------- */
// Ayudantes para no repetir precios
const one = (price, label = "Orden") => [{ id: "u", label, price }];

const pizzaSizes = (m, g, f, fi) => [
  { id: "m", label: "Mediana", detail: "3 personas", price: m },
  { id: "g", label: "Grande", detail: "4 personas", price: g },
  { id: "f", label: "Familiar", detail: "5 personas", price: f },
  { id: "fi", label: "Fiestera", detail: "12 personas", price: fi },
];

const burger = (d, a, s) => [
  { id: "diezmillo", label: "Diezmillo", detail: "110 g", price: d },
  { id: "arrachera", label: "Arrachera", detail: "110 g", price: a },
  { id: "sirloin", label: "Sirloin", detail: "110 g", price: s },
];

const slug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Varios platillos con los mismos precios: [nombre, descripción]
const pizzas = (prefix, variants, list) =>
  list.map(([name, description]) => ({ id: `${prefix}-${slug(name)}`, name, description, variants }));

const DOUBLE_COST = "Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.";
const SAUCES = "BBQ, adobadas, búfalo, diabla, ajo parmesano, habanero cremoso o BBQ tamarindo.";

// orderable: false → se muestra pero no se pide en línea.  promoOnly: true → solo miércoles de temporada.
const MENU = [
  {
    id: "pizzas",
    label: "Pizzas",
    image: "img/pizza-pepperoni.webp",
    imageAlt: "Pizza de pepperoni recién horneada",
    groups: [
      {
        id: "clasicas",
        title: "Clásicas",
        subtitle: "Mediana $215 · Grande $255 · Familiar $310 · Fiestera $650",
        items: pizzas("clasica", pizzaSizes(215, 255, 310, 650), [
          ["Hawaiana", "Jamón y piña."],
          ["Romana", "Jamón, salami y salchicha."],
          ["Mexicana", "Chorizo, elote y rajas de jalapeño."],
          ["Vegetariana", "Elote, champiñones y aceitunas."],
          ["Pepperonísima", "Pepperoni, champiñones y jalapeño."],
        ]),
        notes: ["Ingrediente extra: $30. " + DOUBLE_COST],
      },
      {
        id: "especialidades",
        title: "Especialidades",
        subtitle: "Mediana $260 · Grande $305 · Familiar $355 · Fiestera $750",
        items: pizzas("esp", pizzaSizes(260, 305, 355, 750), [
          ["Mamma Mía", "Pepperoni, champiñones, morrón y aceitunas."],
          ["Margarita", "Jitomate, albahaca fresca y ajo."],
          ["Italiana", "Carne molida, champiñones, morrón y cebolla."],
          ["Cacciatore", "Pollo deshebrado, champiñones, morrón y cebolla."],
          ["Pastor", "Carne al pastor, piña, cebolla y tocino."],
          ["Tinga", "Carne deshebrada, elote y jalapeño."],
          ["Tex-Mex", "Carne molida, elote, tocino y cebolla."],
          ["Piola", "Jamón, salchicha, chorizo y deshebrada."],
        ]),
      },
      {
        id: "especialidades-premium",
        title: "Especialidades de la casa",
        subtitle: "Mediana $305 · Grande $355 · Familiar $410 · Fiestera $830",
        items: [
          ...pizzas("casa", pizzaSizes(305, 355, 410, 830), [
            ["Especial", "Carnes frías, chorizo, carne molida y champiñones."],
            ["Mar y tierra", "Camarón, arrachera, tocino, morrón y cebolla."],
            ["Arrachera", "Arrachera, frijoles, cebolla y chiles toreados."],
            ["Taquera", "Chorizo, carne molida de res, tocino, cebolla, cilantro y salsa de aguacate."],
          ]),
          {
            id: "casa-marinera",
            name: "Marinera",
            description: "Atún, camarón y pulpo. No disponible en tamaño fiestera.",
            variants: pizzaSizes(305, 355, 410, 830).slice(0, 3),
          },
        ],
      },
      {
        id: "lena",
        title: "A la leña",
        subtitle: "Grande de 10 rebanadas, para 3–4 personas · $370",
        items: pizzas("lena", one(370, "Grande"), [
          ["Venecia", "Salmón ahumado, aceituna negra y gajos de tomate."],
          ["Mediterránea", "Trucha al ajillo y camarón."],
          ["Margarita a la leña", "Jitomate, albahaca fresca y ajo."],
          ["Venutti", "Salchicha italiana, pepperoni y pimiento morrón."],
          ["Alba", "Jamón serrano, aceitunas y hongos."],
          ["Veggie", "Tomate, pimiento morrón, elote amarillo, aceituna negra y nuestra salsa de ajo y finas hierbas."],
        ]),
      },
    ],
  },
  {
    id: "promo",
    label: "Miércoles 2x1",
    groups: [
      {
        id: "miercoles",
        title: "Miércoles de promoción",
        subtitle: "2 pizzas clásicas: Hawaiana, Romana, Vegetariana, Mexicana o Pepperoni",
        items: [
          {
            id: "promo-2x1",
            name: "2 pizzas clásicas",
            description: "Dinos los 2 sabores en las indicaciones del pedido.",
            promoOnly: true,
            variants: [
              { id: "m", label: "2 medianas", price: 350 },
              { id: "g", label: "2 grandes", price: 400 },
            ],
          },
        ],
        notes: [
          "Incluye 1 cátsup y 1 aderezo por pizza. Ingrediente extra por pizza: mediana $30, grande $35; carnes y mariscos cuentan doble.",
          "Válida los miércoles del 1 de febrero al 30 de noviembre. No aplica en pizzas con borde de queso, días festivos ni con otras promociones.",
        ],
      },
    ],
  },
  {
    id: "entradas",
    label: "Entradas",
    image: "img/papas.webp",
    imageAlt: "Canasta de papas a la francesa",
    groups: [
      {
        id: "entradas",
        title: "Entradas",
        items: [
          { id: "salchipulpos", name: "Salchipulpos", description: "8 piezas.", variants: one(60) },
          { id: "nuggets", name: "Nuggets", description: "6 piezas, con aderezo ranch y salchicha doradita.", variants: one(90) },
          { id: "aros", name: "Aros de cebolla", description: "10 piezas.", variants: one(70) },
          { id: "pan-ajo", name: "Pan de ajo gratinado", description: "Pieza de 30 cm.", variants: one(90) },
          {
            id: "papas-francesa",
            name: "Papas a la francesa",
            description: "350 g, con sal y paprika o lemon pepper.",
            variants: [
              { id: "u", label: "Sencillas", price: 80 },
              { id: "salchicha", label: "Con salchicha", price: 100 },
            ],
          },
          { id: "papas-gajo", name: "Papas gajo", description: "300 g, con sal.", variants: one(80) },
          { id: "papas-francesa-grat", name: "Papas a la francesa gratinadas", description: "350 g, con nuestra mezcla de quesos.", variants: one(110) },
          { id: "papas-gajo-grat", name: "Papas gajo gratinadas", description: "350 g, con nuestra mezcla de quesos.", variants: one(110) },
          { id: "palitos-queso", name: "Palitos de queso", description: "5 piezas de queso mozzarella.", variants: one(110) },
        ],
      },
    ],
  },
  {
    id: "alitas",
    label: "Alitas y más",
    image: "img/alitas.webp",
    imageAlt: "Alitas bañadas en salsa BBQ",
    groups: [
      {
        id: "alitas",
        title: "Alitas y boneless",
        subtitle: SAUCES,
        items: [
          { id: "alitas", name: "Alitas", variants: [{ id: "400", label: "400 g", price: 135 }, { id: "600", label: "600 g", price: 190 }] },
          { id: "boneless", name: "Boneless", variants: [{ id: "400", label: "400 g", price: 190 }, { id: "600", label: "600 g", price: 250 }] },
        ],
        notes: ["Dinos tu salsa en las indicaciones del pedido."],
      },
      {
        id: "costillas",
        title: "Costillas",
        items: [
          {
            id: "costillar",
            name: "Costillar",
            description: "400 g, BBQ o adobadas, con 2 guarniciones: papas a la francesa o gajo, guacamole, pan de ajo o elote amarillo.",
            variants: one(255),
          },
        ],
      },
      {
        id: "nachos",
        title: "Nachos",
        items: [
          { id: "nachos-sencillos", name: "Nachos sencillos", variants: one(85) },
          { id: "nachos-gratinados", name: "Nachos gratinados", variants: [{ id: "u", label: "Sin carne", price: 110 }, { id: "carne", label: "Con carne", price: 155 }] },
          {
            id: "arma-nachos",
            name: "Arma tus nachos",
            description: "Base de frijol, queso fresco, queso amarillo y jalapeño. Agrega queso gratinado +$25, tocino +$30, carne +$45 (arrachera, pastor, deshebrada o pollo), pico de gallo +$15 o salsa de aguacate +$15.",
            variants: one(95, "Base"),
          },
        ],
      },
    ],
  },
  {
    id: "hamburguesas",
    label: "Hamburguesas",
    image: "img/hamburguesa.webp",
    imageAlt: "Hamburguesa con papas a la francesa",
    groups: [
      {
        id: "hamburguesas",
        title: "Hamburguesas",
        subtitle: "Elige la carne: diezmillo, arrachera o sirloin (110 g)",
        items: [
          { id: "h-sencilla", name: "Sencilla", description: "Carne a elegir y queso amarillo.", variants: burger(100, 115, 120) },
          { id: "h-texana", name: "Texana", description: "Tocino y queso amarillo.", variants: burger(110, 125, 130) },
          { id: "h-especial", name: "Especial", description: "Salchicha, jamón, salami y queso amarillo.", variants: burger(115, 130, 135) },
          { id: "h-hawaiana", name: "Hawaiana", description: "Jamón, piña y queso blanco.", variants: burger(115, 130, 135) },
          { id: "h-italiana", name: "Italiana", description: "Champiñón, morrón, cebolla y queso blanco.", variants: burger(115, 130, 135) },
          { id: "h-bbq", name: "BBQ", description: "Cebolla caramelizada, queso blanco, queso amarillo, BBQ, piña y tocino.", variants: burger(125, 140, 145) },
          { id: "h-mar-tierra", name: "Mar y tierra", description: "Camarón, champiñones, tocino y queso blanco.", variants: burger(165, 180, 195) },
        ],
        notes: [
          "Agrega papas: $25. Doble carne: diezmillo $40, arrachera $50, sirloin $60.",
          "Ingrediente extra: $25. Camarón, carne deshebrada, pollo, pastor y pulpo cuentan doble.",
        ],
      },
    ],
  },
  {
    id: "ensaladas",
    label: "Ensaladas",
    groups: [
      {
        id: "ensaladas",
        title: "Arma tu ensalada",
        subtitle: "En 5 pasos. Dinos tu combinación en las indicaciones del pedido.",
        items: [
          { id: "ensalada-chica", name: "Ensalada chica", description: "4 frutas o verduras + 1 carne o queso.", variants: one(135) },
          { id: "ensalada-grande", name: "Ensalada grande", description: "7 frutas o verduras + 2 carnes o quesos.", variants: one(180) },
        ],
        options: [
          { title: "1. Lechuga", values: ["Italiana", "Romana", "Sangría", "Mix de lechugas"] },
          {
            title: "2. Verduras o frutas",
            values: ["Aceitunas negras", "Elote", "Aguacate", "Apio", "Arándanos", "Brócoli", "Champiñón", "Germen de alfalfa", "Pepino", "Pimiento morrón", "Tomate", "Zanahoria", "Fresa", "Jícama", "Mango", "Manzana", "Piña", "Coliflor"],
          },
          {
            title: "3. Carnes o quesos",
            values: ["Jamón de pavo", "Atún", "Arrachera", "Pollo spicy", "Camarón al mojo de ajo", "Queso gouda", "Pollo al grill", "Pollo chipotle", "Camarón al grill", "Camarón al ajillo", "Queso panela", "Queso mozzarella", "Carne de hamburguesa"],
          },
          { title: "4. Aderezo", values: ["Ranch", "Italiano", "Aceite de oliva", "Vinagre balsámico", "César", "Mil islas"] },
          { title: "5. Topping", values: ["Crutones", "Ajonjolí", "Tocino"] },
        ],
        notes: ["Extra de frutas y verduras: $20 chica, $30 grande. Carnes y quesos: $40 chica, $60 grande. Frutas sujetas a temporada."],
      },
    ],
  },
  {
    id: "pastas",
    label: "Pastas y calzones",
    image: "img/pasta-carbonara.webp",
    imageAlt: "Fetuccini a la carbonara con pan de ajo",
    groups: [
      {
        id: "pastas",
        title: "Pastas",
        items: [
          { id: "carbonara", name: "Carbonara", description: "Fetuccini con salsa Alfredo, queso parmesano, jamón y tocino.", variants: one(145) },
          { id: "bolognesa", name: "Bolognesa", description: "Fetuccini con carne de ternera, verduras salteadas y nuestra salsa especial de tomate.", variants: one(145) },
          { id: "alfredo", name: "Alfredo", description: "Fetuccini con salsa Alfredo, queso parmesano, jamón y champiñones.", variants: one(145) },
          { id: "marinero", name: "Marinero", description: "Fetuccini con verduras a la mantequilla, camarón, pulpo y atún.", variants: one(175) },
        ],
        notes: ["Complementa con pan de ajo gratinado ($90, en Entradas)."],
      },
      {
        id: "calzones",
        title: "Calzones",
        subtitle: "Clásicos $130 · Especiales $155",
        items: [
          ...pizzas("calzon", one(130, "Clásico"), [
            ["Romano", "Jamón, salami y salchicha."],
            ["Hawaiano", "Jamón y piña."],
            ["Vegetariano", "Elote, champiñón y aceituna negra."],
            ["Mexicano", "Elote, chorizo y jalapeño."],
          ]),
          ...pizzas("calzon", one(155, "Especial"), [
            ["Giuseppe Especial", "Pollo, tocino, cebolla y salsa Alfredo."],
            ["Italiano", "Carne molida, morrón, cebolla y champiñón."],
            ["Cacciatore", "Pollo, morrón, cebolla y champiñón."],
            ["Mamma Mía", "Pepperoni, champiñón, morrón y aceitunas."],
          ]),
        ],
        notes: ["Ingrediente extra en pastas y calzones: $25. " + DOUBLE_COST],
      },
    ],
  },
  {
    id: "bebidas",
    label: "Bebidas",
    groups: [
      {
        id: "sin-alcohol",
        title: "Sin alcohol",
        items: [
          { id: "juguito", name: "Juguito", description: "Mango, manzana o durazno.", variants: one(20) },
          { id: "agua-fresca", name: "Agua fresca", variants: one(45, "Vaso") },
          { id: "jarra-agua", name: "Jarra de agua", variants: one(145, "Jarra") },
          { id: "refresco-vidrio", name: "Refresco", description: "Envase de vidrio.", variants: one(40) },
          { id: "refresco-600", name: "Refresco 600 ml", variants: one(45) },
          { id: "agua-600", name: "Agua 600 ml", variants: one(25) },
          { id: "pinada", name: "Piñada", variants: one(90) },
          { id: "limonada", name: "Limonada", variants: one(60) },
          { id: "naranjada", name: "Naranjada", variants: one(60) },
          { id: "smoothie", name: "Smoothie", description: "Mango, fresa, guayaba, piña o zarzamora.", variants: one(95) },
          { id: "malteada", name: "Malteada", description: "Fresa, vainilla, chocolate u Oreo.", variants: one(105) },
        ],
      },
      {
        id: "con-alcohol",
        title: "Bar",
        subtitle: "Bebidas con alcohol solo en sucursal, para mayores de 18 años.",
        items: [
          { id: "cerveza", name: "Cerveza", description: "XX Lager / Ámbar, Indio, Tecate, Heineken, Miller, Bohemia.", orderable: false, variants: [{ id: "m", label: "Media", price: 45 }, { id: "c", label: "Caguama", price: 85 }] },
          { id: "strongbow", name: "Strongbow", orderable: false, variants: one(70) },
          { id: "clericot", name: "Clericot", orderable: false, variants: one(250, "Jarra") },
          { id: "cocteleria", name: "Coctelería", description: "Piña colada, margaritas, martini, vodka tonic, mojitos y gin tonic.", orderable: false, variants: one(125) },
          { id: "vino", name: "Vino de mesa", description: "Cabernet o Merlot Concha y Toro, Lambrusco.", orderable: false, variants: [{ id: "copa", label: "Copa", price: 95 }, { id: "botella", label: "Botella", price: 295 }] },
          { id: "tequila", name: "Tequila", description: "Shot. Puesto con refresco +$45.", orderable: false, variants: [{ id: "centenario", label: "Centenario plata", price: 75 }, { id: "dj70", label: "Don Julio 70", price: 240 }] },
          { id: "brandy", name: "Brandy", description: "Shot. Puesto con refresco +$45.", orderable: false, variants: [{ id: "t5", label: "Torres 5", price: 75 }, { id: "t10", label: "Torres 10", price: 95 }] },
          { id: "vodka", name: "Vodka", description: "Shot. Puesto con refresco +$45.", orderable: false, variants: [{ id: "smirnoff", label: "Smirnoff", price: 60 }, { id: "absolut", label: "Absolut azul", price: 70 }] },
          { id: "whisky", name: "Whisky", description: "Shot. Puesto con refresco +$45.", orderable: false, variants: [{ id: "roja", label: "Etiqueta roja", price: 95 }, { id: "buchanans", label: "Buchanan's 12", price: 165 }] },
          { id: "digestivos", name: "Digestivos", description: "Licor 43, Amaretto o Baileys.", orderable: false, variants: one(120) },
        ],
      },
    ],
  },
  {
    id: "cafeteria",
    label: "Café y postres",
    groups: [
      {
        id: "cafe",
        title: "Cafetería",
        items: [
          { id: "espresso", name: "Espresso", variants: one(40) },
          { id: "americano", name: "Americano", variants: one(40) },
          { id: "cappuccino", name: "Cappuccino", description: "Moka, crema irlandesa, avellana, caramelo o chocolate blanco.", variants: one(55) },
          { id: "frapuccino", name: "Frapuccino", variants: one(60) },
          { id: "iced-macchiato", name: "Iced caramel macchiato", description: "Espresso sobre leche helada, jarabe de vainilla y caramelo.", variants: one(60) },
          { id: "tisana", name: "Tisana fría o caliente", description: "Manzana y arándano, mango y durazno, fresa kiwi o moras del bosque.", variants: one(65) },
          { id: "carajillo", name: "Carajillo", orderable: false, variants: one(125) },
        ],
      },
      {
        id: "postres",
        title: "Postres",
        items: [
          { id: "affogato", name: "Affogato", description: "Helado de vainilla bañado con espresso recién hecho.", variants: one(85) },
          { id: "helado", name: "Helado", variants: one(60) },
          { id: "chocoflan", name: "Chocoflan", variants: one(60) },
          { id: "parfait", name: "Parfait", variants: one(80) },
          { id: "cheesecake", name: "Cheesecake", variants: one(60) },
          { id: "pan-dulce", name: "Pan dulce", variants: one(15, "Pieza") },
        ],
      },
    ],
  },
];

/* =========================================================
   A partir de aquí: funcionamiento de la página.
   No hace falta tocarlo para cambiar precios o textos.
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const formatPrice = (n) => money.format(n);
const whatsappHref = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

const ITEMS = new Map();
MENU.forEach((c) => c.groups.forEach((g) => g.items.forEach((i) => ITEMS.set(i.id, i))));
const getVariant = (itemId, variantId) => ITEMS.get(itemId)?.variants.find((v) => v.id === variantId);

/* ---------- Hora de Uruapan ---------- */
function localParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SITE.timeZone,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    weekday: "short",
    month: "numeric",
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return { minutes: Number(get("hour")) * 60 + Number(get("minute")), weekday: get("weekday"), month: Number(get("month")) };
}
const isOpenNow = () => {
  const { minutes } = localParts();
  return minutes >= SITE.openMinute && minutes < SITE.closeMinute;
};
const isPromoSeason = () => {
  const { month } = localParts();
  return month >= SITE.promoFromMonth && month <= SITE.promoToMonth;
};
const isPromoDay = () => isPromoSeason() && localParts().weekday === "Wed";

/* ---------- Datos dinámicos de la portada ---------- */
function initStatic() {
  const year = new Date().getFullYear();
  $("#years").textContent = year - SITE.since;
  $("#year").textContent = year;
  const open = isOpenNow();
  $("#open-dot").classList.toggle("open", open);
  $("#open-text").textContent = open ? "Abierto ahora" : "Cerrado ahora";
  $("#promo-status").textContent = isPromoDay()
    ? "¡Hoy es miércoles de promoción!"
    : isPromoSeason()
      ? "Todos los miércoles"
      : "Regresa el 1 de febrero";
  $$("[data-whatsapp]").forEach((a) => (a.href = whatsappHref(a.dataset.whatsapp)));
}

/* ---------- Menú ---------- */
const selected = new Map(); // itemId -> variantId elegido

function cardHTML(item) {
  const multi = item.variants.length > 1;
  const variantId = selected.get(item.id) ?? item.variants[0].id;
  const variant = item.variants.find((v) => v.id === variantId) ?? item.variants[0];
  const orderable = item.orderable !== false && (!item.promoOnly || isPromoDay());
  const reason = item.orderable === false ? "Solo en sucursal" : "Solo los miércoles";

  const sizes = multi
    ? `<fieldset class="sizes"><legend class="sr-only">Tamaño de ${esc(item.name)}</legend>${item.variants
        .map(
          (v) => `<label class="size"><input type="radio" name="size-${item.id}" value="${v.id}" data-item="${item.id}"${
            v.id === variant.id ? " checked" : ""
          }><b>${esc(v.label)}</b><small>${formatPrice(v.price)}</small></label>`,
        )
        .join("")}</fieldset>`
    : "";

  const action = orderable
    ? `<button type="button" class="btn btn-red add-btn" data-add="${item.id}" aria-label="Agregar ${esc(item.name)}${
        multi ? `, ${esc(variant.label)}` : ""
      }, ${formatPrice(variant.price)}">${icon("plus")} Agregar</button>`
    : `<span class="only">${reason}</span>`;

  return `<article class="card" data-card="${item.id}">
    <div class="card-top"><h5 class="display">${esc(item.name)}</h5>${multi ? "" : `<span class="price">${formatPrice(variant.price)}</span>`}</div>
    ${item.description ? `<p class="card-desc">${esc(item.description)}</p>` : ""}
    ${sizes}
    <div class="card-foot">${multi ? `<span class="price" data-price>${formatPrice(variant.price)}</span>` : "<span></span>"}${action}</div>
  </article>`;
}

function filteredMenu(q) {
  if (!q) return MENU;
  return MENU.map((c) => ({
    ...c,
    groups: c.groups
      .map((g) => ({ ...g, items: g.items.filter((i) => normalize(`${i.name} ${i.description ?? ""} ${g.title}`).includes(q)) }))
      .filter((g) => g.items.length),
  })).filter((c) => c.groups.length);
}

let observer = null;
let activeTab = MENU[0].id;

function renderMenu() {
  const raw = $("#search").value.trim();
  const q = normalize(raw);
  const cats = filteredMenu(q);
  $("#search-clear").hidden = !raw;

  $("#tabs").innerHTML = cats
    .map((c) => `<a class="tab" href="#cat-${c.id}" data-tab="${c.id}"${c.id === activeTab ? ' aria-current="true"' : ""}>${esc(c.label)}</a>`)
    .join("");

  if (!cats.length) {
    $("#menu-list").innerHTML = `<p class="empty">No encontramos “${esc(raw)}”. Prueba con otra palabra o <button type="button" class="link" id="show-all">ve todo el menú</button>.</p>`;
    $("#show-all").onclick = () => {
      $("#search").value = "";
      renderMenu();
    };
    return;
  }

  $("#menu-list").innerHTML = cats
    .map(
      (c) => `<div class="category" id="cat-${c.id}" data-category="${c.id}">
      <div class="category-head"><h3 class="display">${esc(c.label)}</h3>${
        c.image && !q ? `<img src="${c.image}" alt="${esc(c.imageAlt ?? "")}" loading="lazy">` : ""
      }</div>
      ${c.groups
        .map(
          (g) => `<div class="group">
          ${
            c.groups.length > 1 || g.subtitle
              ? `<div class="group-head">${c.groups.length > 1 ? `<h4 class="display">${esc(g.title)}</h4>` : ""}${
                  g.subtitle ? `<p>${esc(g.subtitle)}</p>` : ""
                }</div>`
              : ""
          }
          <ul class="items">${g.items.map((i) => `<li>${cardHTML(i)}</li>`).join("")}</ul>
          ${
            g.options && !q
              ? `<div class="options">${g.options.map((o) => `<div><b>${esc(o.title)}</b><p>${o.values.map(esc).join(" · ")}</p></div>`).join("")}</div>`
              : ""
          }
          ${(g.notes ?? []).map((n) => `<p class="note">${esc(n)}</p>`).join("")}
        </div>`,
        )
        .join("")}
    </div>`,
    )
    .join("");

  // Resalta la categoría visible al recorrer el menú
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActiveTab(hit.target.dataset.category);
    },
    { rootMargin: "-130px 0px -60% 0px" },
  );
  $$("[data-category]").forEach((el) => observer.observe(el));
}

function setActiveTab(id) {
  if (id === activeTab) return;
  activeTab = id;
  $$(".tab").forEach((t) => (t.dataset.tab === id ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
  // Solo mueve la barra en horizontal (scrollIntoView movería la página)
  const bar = $("#tabs");
  const tab = $(`[data-tab="${id}"]`, bar);
  if (tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
}

function initMenu() {
  renderMenu();
  $("#search").addEventListener("input", renderMenu);
  $("#search-clear").addEventListener("click", () => {
    $("#search").value = "";
    renderMenu();
    $("#search").focus();
  });

  const list = $("#menu-list");
  // Cambio de tamaño: actualiza precio y botón de la tarjeta
  list.addEventListener("change", (e) => {
    const input = e.target.closest("input[data-item]");
    if (!input) return;
    const item = ITEMS.get(input.dataset.item);
    const variant = getVariant(item.id, input.value);
    selected.set(item.id, variant.id);
    const card = input.closest("[data-card]");
    $("[data-price]", card).textContent = formatPrice(variant.price);
    const btn = $("[data-add]", card);
    if (btn) btn.setAttribute("aria-label", `Agregar ${item.name}, ${variant.label}, ${formatPrice(variant.price)}`);
  });
  // Agregar al pedido
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const item = ITEMS.get(btn.dataset.add);
    addToCart(item.id, selected.get(item.id) ?? item.variants[0].id);
  });
}

/* ---------- Carrito ---------- */
const CART_KEY = "ig-pizza-cart-v1";
const MAX_QTY = 20;
let cart = loadCart();

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) ?? "null");
    return parsed && Array.isArray(parsed.lines) ? parsed.lines.filter((l) => getVariant(l.itemId, l.variantId)) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify({ lines: cart }));
  } catch {
    /* modo privado: el carrito sigue en memoria */
  }
}

function cartDetails() {
  return cart.map((l) => {
    const item = ITEMS.get(l.itemId);
    const v = getVariant(l.itemId, l.variantId);
    return {
      ...l,
      name: item.name,
      variantLabel: v.label,
      showVariant: item.variants.length > 1 || v.label !== "Orden",
      unitPrice: v.price,
      lineTotal: v.price * l.quantity,
    };
  });
}
const cartCount = () => cart.reduce((s, l) => s + l.quantity, 0);
const cartTotal = () => cartDetails().reduce((s, l) => s + l.lineTotal, 0);

function addToCart(itemId, variantId) {
  const line = cart.find((l) => l.itemId === itemId && l.variantId === variantId);
  if (line) line.quantity = Math.min(line.quantity + 1, MAX_QTY);
  else cart.push({ itemId, variantId, quantity: 1 });
  saveCart();
  updateCartUI();
  showToast(`${ITEMS.get(itemId).name} agregado`);
}

function setQuantity(itemId, variantId, qty) {
  const q = Math.max(0, Math.min(qty, MAX_QTY));
  cart = q === 0
    ? cart.filter((l) => !(l.itemId === itemId && l.variantId === variantId))
    : cart.map((l) => (l.itemId === itemId && l.variantId === variantId ? { ...l, quantity: q } : l));
  saveCart();
  updateCartUI();
}

let toastTimer = 0;
function showToast(text) {
  if (drawerOpen) return;
  const t = $("#toast");
  t.innerHTML = `${icon("check", "icon icon-sm")} ${esc(text)}`;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

function updateCartUI() {
  const count = cartCount();
  const badge = $("#cart-count");
  badge.hidden = count === 0;
  badge.textContent = count;
  $("#open-cart").setAttribute("aria-label", count ? `Ver pedido, ${count} ${count === 1 ? "platillo" : "platillos"}` : "Ver pedido");
  $("#cart-bar").classList.toggle("show", count > 0 && !drawerOpen);
  $("#cart-bar-count").textContent = `Ver pedido · ${count}`;
  $("#cart-bar-total").textContent = formatPrice(cartTotal());
  if (drawerOpen) renderDrawer();
}

/* ---------- Panel del pedido ---------- */
let drawerOpen = false;
let step = "cart"; // "cart" | "checkout" | "sent"
let lastFocus = null;
let sentUrl = "";

function openDrawer() {
  drawerOpen = true;
  step = "cart";
  lastFocus = document.activeElement;
  $("#drawer").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  $("#toast").classList.remove("show");
  renderDrawer();
  updateCartUI();
  $("#drawer-panel").focus();
}

function closeDrawer() {
  drawerOpen = false;
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  updateCartUI();
  lastFocus?.focus();
}

function renderDrawer() {
  if (!cart.length && step !== "sent") step = "cart";
  $("#drawer-title").textContent = step === "checkout" ? "Datos de entrega" : "Mi pedido";
  $("#drawer-back").hidden = step !== "checkout";
  const body = $("#drawer-body");

  if (step === "sent") {
    body.innerHTML = `<div class="center-state">
      ${icon("chat", "icon big-icon text-yellow")}
      <p class="display title">Envía el mensaje en WhatsApp</p>
      <p class="text-soft">Tu pedido ya está escrito en WhatsApp. Solo toca <strong>Enviar</strong> y te confirmamos el tiempo de entrega.</p>
      <a href="${esc(sentUrl)}" target="_blank" rel="noopener" class="link">¿No se abrió? Ábrelo aquí</a>
      <button type="button" class="btn btn-outline" id="done">Listo, vaciar mi pedido</button>
    </div>`;
    $("#done").onclick = () => {
      cart = [];
      saveCart();
      closeDrawer();
    };
    return;
  }

  if (!cart.length) {
    body.innerHTML = `<div class="center-state">
      ${icon("bag", "icon big-icon")}
      <p>Tu pedido está vacío.</p>
      <a href="#menu" class="btn btn-yellow" id="go-menu">Ver menú</a>
    </div>`;
    $("#go-menu").onclick = closeDrawer;
    return;
  }

  if (step === "cart") {
    const lines = cartDetails();
    const count = cartCount();
    body.innerHTML = `<ul class="lines">${lines
      .map(
        (l) => `<li class="line">
        <div class="line-info"><b>${esc(l.name)}</b><small>${l.showVariant ? esc(l.variantLabel) + " · " : ""}${formatPrice(l.unitPrice)}</small></div>
        <div class="qty">
          <button type="button" class="icon-btn" data-qty="-1" data-item="${l.itemId}" data-variant="${l.variantId}" aria-label="${
            l.quantity === 1 ? `Quitar ${esc(l.name)}` : `Uno menos de ${esc(l.name)}`
          }">${icon("minus", "icon icon-sm")}</button>
          <span>${l.quantity}</span>
          <button type="button" class="icon-btn" data-qty="1" data-item="${l.itemId}" data-variant="${l.variantId}" aria-label="Uno más de ${esc(
            l.name,
          )}">${icon("plus", "icon icon-sm")}</button>
        </div>
        <span class="line-total">${formatPrice(l.lineTotal)}</span>
      </li>`,
      )
      .join("")}</ul>
      <div class="drawer-foot">
        <div class="total-row"><span>Total · ${count} ${count === 1 ? "platillo" : "platillos"}</span><strong>${formatPrice(cartTotal())}</strong></div>
        <p class="fine">El envío a domicilio se confirma por WhatsApp.</p>
        <button type="button" class="btn btn-red btn-big" id="to-checkout">Continuar</button>
      </div>`;
    $("#to-checkout").onclick = () => {
      step = "checkout";
      renderDrawer();
      $("#drawer-panel").focus();
    };
    return;
  }

  renderCheckout(body);
}

/* ---------- Formulario y mensaje de WhatsApp ---------- */
const CUSTOMER_KEY = "ig-pizza-customer-v1";
const EMPTY_FORM = {
  name: "",
  phone: "",
  branchId: BRANCHES[0].id,
  fulfillment: "domicilio",
  address: "",
  references: "",
  payment: "Efectivo",
  cashWith: "",
  notes: "",
};

function loadCustomer() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "null");
    // Se recuerdan solo los datos de contacto, nunca las indicaciones
    return saved ? { ...EMPTY_FORM, ...saved, notes: "", cashWith: "" } : { ...EMPTY_FORM };
  } catch {
    return { ...EMPTY_FORM };
  }
}
let form = loadCustomer();

function saveCustomer() {
  const { name, phone, branchId, fulfillment, address, references, payment } = form;
  try {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, branchId, fulfillment, address, references, payment }));
  } catch {
    /* sin almacenamiento */
  }
}

// Quita caracteres de control y espacios sobrantes
// eslint-disable-next-line no-control-regex
const clean = (v) => v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s{2,}/g, " ").trim();

function validate(f) {
  const e = {};
  if (clean(f.name).length < 2) e.name = "Escribe tu nombre.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) e.phone = "Escribe un teléfono de 10 dígitos.";
  if (!BRANCHES.some((b) => b.id === f.branchId)) e.branchId = "Elige una sucursal.";
  if (f.fulfillment === "domicilio" && clean(f.address).length < 8) e.address = "Escribe calle, número y colonia.";
  return e;
}

// Folio corto IG-MMDD-XXXX (sin servidor no hay contador real; el sufijo aleatorio evita repetidos)
function orderNumber(date = new Date()) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `${SITE.shortCode}-${md}-${suffix}`;
}

function buildOrderMessage(folio, lines, total, f) {
  const branch = BRANCHES.find((b) => b.id === f.branchId);
  const out = ["¡Hola! Quiero hacer un pedido 🍕", `Folio: ${folio}`, ""];
  for (const l of lines) out.push(`• ${l.quantity} × ${l.name}${l.showVariant ? ` (${l.variantLabel})` : ""} — ${formatPrice(l.lineTotal)}`);
  out.push("", `Total: ${formatPrice(total)}`);
  if (f.fulfillment === "domicilio") out.push("(Más costo de envío, si aplica)");
  out.push("", `Sucursal: ${branch?.name ?? ""}`);
  out.push(f.fulfillment === "domicilio" ? "Entrega: a domicilio" : "Entrega: paso a recoger");
  out.push(`Nombre: ${clean(f.name)}`, `Teléfono: ${f.phone.replace(/\D/g, "")}`);
  if (f.fulfillment === "domicilio") {
    out.push(`Dirección: ${clean(f.address)}`);
    if (clean(f.references)) out.push(`Referencias: ${clean(f.references)}`);
  }
  const cash = f.payment === "Efectivo" && clean(f.cashWith) ? ` (pago con ${clean(f.cashWith)})` : "";
  out.push(`Pago: ${f.payment}${cash}`);
  if (clean(f.notes)) out.push(`Indicaciones: ${clean(f.notes)}`);
  return out.join("\n");
}

function field(key, label, attrs = "", errors = {}) {
  const err = errors[key];
  return `<div>
    <label class="field-label" for="f-${key}">${label}</label>
    <input class="input" id="f-${key}" name="${key}" value="${esc(form[key])}" ${attrs}${
      err ? ` aria-invalid="true" aria-describedby="f-${key}-error"` : ""
    }>
    ${err ? `<p class="error" id="f-${key}-error">${err}</p>` : ""}
  </div>`;
}

function renderCheckout(body, errors = {}) {
  const radio = (name, value, label, cls = "") =>
    `<label class="choice ${cls}"><input type="radio" name="${name}" value="${value}"${form[name] === value ? " checked" : ""}>${label}</label>`;
  const delivery = form.fulfillment === "domicilio";

  body.innerHTML = `<form class="form" id="order-form" novalidate>
    <div class="form-fields">
      <fieldset><legend>¿Cómo lo quieres?</legend>
        <div class="choices two">${radio("fulfillment", "domicilio", "A domicilio")}${radio("fulfillment", "recoger", "Paso a recoger")}</div>
      </fieldset>
      <div>
        <label class="field-label" for="f-branchId">Sucursal</label>
        <select class="input" id="f-branchId" name="branchId">${BRANCHES.map(
          (b) => `<option value="${b.id}"${form.branchId === b.id ? " selected" : ""}>${esc(b.name)} — ${esc(b.address)}</option>`,
        ).join("")}</select>
      </div>
      ${field("name", "Nombre", 'autocomplete="name"', errors)}
      ${field("phone", "Teléfono", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="452 123 4567"', errors)}
      ${
        delivery
          ? field("address", "Dirección", 'autocomplete="street-address" placeholder="Calle, número y colonia"', errors) +
            field("references", "Referencias (opcional)", 'placeholder="Portón negro, frente a la tienda…"')
          : ""
      }
      <fieldset><legend>Forma de pago</legend>
        <div class="choices three">${["Efectivo", "Tarjeta", "Transferencia"].map((p) => radio("payment", p, p, "small")).join("")}</div>
      </fieldset>
      ${form.payment === "Efectivo" ? field("cashWith", "¿Con cuánto pagas? (opcional)", 'inputmode="numeric" placeholder="Ej. $500, para llevarte cambio"') : ""}
      <div>
        <label class="field-label" for="f-notes">Indicaciones (opcional)</label>
        <textarea class="input" id="f-notes" name="notes" rows="3" placeholder="Sabores del 2×1, salsa de las alitas, ingredientes extra…">${esc(form.notes)}</textarea>
      </div>
    </div>
    <div class="drawer-foot">
      <div class="total-row"><span>Total</span><strong>${formatPrice(cartTotal())}</strong></div>
      <button type="submit" class="btn btn-green btn-big">${icon("chat")} Enviar por WhatsApp</button>
    </div>
  </form>`;

  const f = $("#order-form");
  f.addEventListener("input", (e) => {
    const { name, value } = e.target;
    if (!(name in form)) return;
    form[name] = value;
    saveCustomer();
    // Al cambiar entrega o pago, se muestran u ocultan campos
    if (e.target.type === "radio") {
      const scroll = $(".form-fields").scrollTop;
      renderCheckout(body);
      $(".form-fields").scrollTop = scroll;
      $(`input[name="${name}"]:checked`)?.focus();
    } else if (e.target.getAttribute("aria-invalid")) {
      e.target.removeAttribute("aria-invalid");
      $(`#f-${name}-error`)?.remove();
    }
  });
  f.addEventListener("change", (e) => {
    if (e.target.name === "branchId") {
      form.branchId = e.target.value;
      saveCustomer();
    }
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const errs = validate(form);
    const first = Object.keys(errs)[0];
    if (first) {
      renderCheckout(body, errs);
      $(`#f-${first}`)?.focus();
      return;
    }
    sentUrl = whatsappHref(buildOrderMessage(orderNumber(), cartDetails(), cartTotal(), form));
    window.open(sentUrl, "_blank", "noopener");
    step = "sent";
    renderDrawer();
  });
}

function initDrawer() {
  $("#open-cart").addEventListener("click", openDrawer);
  $("#cart-bar-btn").addEventListener("click", openDrawer);
  $$("[data-close]").forEach((el) => el.addEventListener("click", closeDrawer));
  $("#drawer-back").addEventListener("click", () => {
    step = "cart";
    renderDrawer();
  });
  $("#drawer-body").addEventListener("click", (e) => {
    const b = e.target.closest("[data-qty]");
    if (!b) return;
    const line = cart.find((l) => l.itemId === b.dataset.item && l.variantId === b.dataset.variant);
    if (!line) return;
    setQuantity(line.itemId, line.variantId, line.quantity + Number(b.dataset.qty));
    // Tras redibujar, el foco vuelve al mismo botón (o al panel si se quitó el platillo)
    const again = $(`[data-qty="${b.dataset.qty}"][data-item="${line.itemId}"][data-variant="${line.variantId}"]`, $("#drawer-body"));
    (again ?? $("#drawer-panel")).focus();
  });
  // Escape cierra; Tab no sale del panel
  document.addEventListener("keydown", (e) => {
    if (!drawerOpen) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      const focusables = $$("button, a[href], input, select, textarea", $("#drawer-panel")).filter((el) => !el.hidden && el.offsetParent);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $("#drawer-panel"))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------- Arranque ---------- */
initStatic();
initMenu();
initDrawer();
updateCartUI();
