/* =========================================================
   Irma & Giuseppe Pizza — PRECIOS, SABORES Y DATOS DEL NEGOCIO
   Este es el único archivo que hay que tocar para cambiar precios,
   sabores, sucursales o platillos. Después corre:  npm run build
   ========================================================= */

/* ---------------- NEGOCIO ---------------- */
export const SITE = {
  name: "Irma & Giuseppe Pizza",
  url: "https://www.irmaygiuseppepizza.com", // dominio real, sin "/" al final
  shortCode: "IG", // prefijo del folio, ej. IG-1216-4X5E
  since: 1988,
  whatsapp: "5214521203886", // código de país + número, sin "+"
  email: "giuseppe9293@gmail.com",
  openMinute: 13 * 60, // 1:00 pm
  closeMinute: 22 * 60, // 10:00 pm
  timeZone: "America/Mexico_City",
  promoFromMonth: 2, // febrero
  promoToMonth: 11, // noviembre
};

export const BRANCHES = [
  {
    id: "latinoamericana",
    name: "Matriz Latinoamericana",
    address: "Av. Latinoamericana 2020, Col. San José Obrero",
    reference: "Muy cerca del aeropuerto",
    phones: ["452 524 3619", "452 523 5971", "452 120 3886"],
    mapsQuery: "Av. Latinoamericana 2020, San José Obrero, 60160 Uruapan, Michoacán",
    whatsapp: "5214521203886",
    main: true,
  },
  {
    id: "la-fuente",
    name: "Calzada la Fuente",
    address: "Calzada la Fuente 2526",
    reference: "Frente al Colegio Hidalgo",
    phones: ["452 524 4685"],
    mapsQuery: "Calzada la Fuente 2526, Uruapan, Michoacán",
    // TODO: falta el WhatsApp de esta sucursal. Mientras tanto, sus pedidos llegan al de la matriz.
    whatsapp: null,
  },
];

/* ---------------- TAMAÑOS DE PIZZA ----------------
   maxFlavors: cuántos sabores se pueden combinar.
   delivery: false → no se envía a domicilio.
   dineInOnly: true → solo para comer en el restaurante (ni a domicilio ni para recoger).
   crust: precio de la orilla de queso (null = no disponible).
   extra: precio de cada ingrediente extra.
   rect: true → pizza rectangular, cortada en cuadros.           */
export const SIZES = [
  { id: "ind", label: "Individual", people: 1, slices: 6, maxFlavors: 1, delivery: true, crust: null, extra: 20 },
  { id: "ch", label: "Chica", people: 2, slices: 8, maxFlavors: 1, delivery: false, dineInOnly: true, crust: null, extra: 25 },
  { id: "m", label: "Mediana", people: 3, slices: 10, maxFlavors: 2, delivery: true, crust: 70, extra: 35 },
  { id: "g", label: "Grande", people: 4, slices: 12, maxFlavors: 2, delivery: true, crust: 80, extra: 40 },
  { id: "f", label: "Familiar", people: 5, slices: 16, maxFlavors: 2, delivery: true, crust: 90, extra: 45 },
  { id: "fi", label: "Fiestera", people: 12, slices: 40, maxFlavors: 3, delivery: true, crust: null, extra: 70, rect: true },
];

// Precio de cada línea de sabores por tamaño:   ind, ch,  m,   g,   f,   fi
const price = (ind, ch, m, g, f, fi) => ({ ind, ch, m, g, f, fi });

export const PIZZA_LINES = [
  {
    id: "clasicas",
    title: "Clásicas",
    prices: price(120, 180, 225, 265, 320, 675),
    flavors: [
      ["Hawaiana", "Jamón y piña."],
      ["Mexicana", "Chorizo, elote y rajas de jalapeño."],
      ["Pepperonísima", "Pepperoni, champiñones y jalapeño."],
      ["Ranchera", "Frijoles, queso, chorizo, jalapeño y cebolla."],
      ["Romana", "Jamón, salami y salchicha."],
      ["Vegetariana", "Elote, champiñones y aceitunas."],
    ],
  },
  {
    id: "especialidades",
    title: "Especialidades",
    prices: price(130, 205, 270, 315, 365, 775),
    flavors: [
      ["Lux", ""], // TODO: ingredientes pendientes
      ["Mamma Mía", "Pepperoni, champiñones, morrón y aceitunas."],
      ["Italiana", "Carne molida, champiñones, morrón y cebolla."],
      ["Cacciatore", "Pollo deshebrado, champiñones, morrón y cebolla."],
      ["Pastor", "Carne al pastor, piña, cebolla y tocino."],
      ["Tinga", "Carne deshebrada, elote y jalapeño."],
      ["Margarita", "Jitomate, albahaca fresca y ajo."],
      ["Piola", "Jamón, salchicha, chorizo y deshebrada."],
      ["Chicken BBQ", "Pollo a la plancha, piña, tocino, cebolla, BBQ y queso."],
    ],
  },
  {
    id: "gourmet",
    title: "Gourmet",
    prices: price(145, 240, 315, 365, 420, 855),
    flavors: [
      ["Alambre", "Arrachera, chorizo, tocino, cebolla, cilantro y queso."],
      ["Taquera", "Chorizo, carne molida de res, tocino, cebolla, cilantro y salsa de aguacate."],
      ["Arrachera", "Arrachera, frijoles, cebolla y chiles toreados."],
      ["Mar y tierra", "Camarón, arrachera, tocino, morrón y cebolla."],
      ["Marinera", "Atún, camarón y pulpo."],
      ["Especial", "Carnes frías, chorizo, carne molida y champiñones."],
      ["Mar Margarita", "Camarón, tomate, salami, carne molida, chorizo y queso."],
    ],
  },
];

/* Pizzas a la leña: solo mediana, grande y familiar; hasta 2 sabores de leña. */
export const LENA_SIZES = ["m", "g", "f"];
export const LENA_MAX_FLAVORS = 2;
export const LENA_FLAVORS = [
  ["Venecia", "Salmón ahumado, aceituna negra y gajos de tomate.", { m: 320, g: 390, f: 435 }],
  ["Mediterránea", "Trucha al ajillo y camarón.", { m: 330, g: 400, f: 445 }],
  ["Arborea", "Queso, brócoli, morrón y champiñones, bañada con aderezo de ajo.", { m: 320, g: 390, f: 435 }],
  ["Venuti", "Salchicha italiana, pepperoni y pimiento morrón.", { m: 320, g: 390, f: 435 }],
  ["Alba", "Jamón serrano, aceitunas y hongos.", { m: 320, g: 390, f: 435 }],
  ["Veggie", "Tomate, pimiento morrón, elote amarillo, aceituna negra y nuestra salsa de ajo y finas hierbas.", { m: 320, g: 390, f: 435 }],
  ["Prosciutto", "Queso, jamón serrano y piña.", { m: 320, g: 390, f: 435 }],
];

/* Ingredientes extra. double: true → cuesta el doble. */
export const EXTRAS = [
  ["Jamón"], ["Salami"], ["Salchicha"], ["Pepperoni"], ["Chorizo"], ["Tocino"], ["Carne molida"],
  ["Piña"], ["Champiñones"], ["Elote"], ["Jalapeño"], ["Cebolla"], ["Morrón"], ["Aceitunas"], ["Frijoles"],
  ["Camarón", true], ["Carne deshebrada", true], ["Arrachera", true], ["Pollo", true], ["Pastor", true], ["Pulpo", true],
];

/* Miércoles 2x1 en clásicas */
export const PROMO = {
  flavors: ["Hawaiana", "Mexicana", "Pepperonísima", "Romana", "Vegetariana"],
  sizes: { m: { label: "2 medianas", price: 370, extra: 30 }, g: { label: "2 grandes", price: 420, extra: 40 } },
  notes: [
    "El ingrediente extra aplica solo a una de las dos pizzas. Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.",
    "Incluye 1 cátsup y 1 aderezo por pizza.",
    "Válida los miércoles del 1 de febrero al 30 de noviembre. No aplica con orilla de queso, días festivos ni con otras promociones.",
  ],
};

/* ---------------- RESTO DEL MENÚ ---------------- */
const one = (p, label = "Orden") => [{ id: "u", label, price: p }];
const burger = (d, a, s) => [
  { id: "diezmillo", label: "Diezmillo", detail: "110 g", price: d },
  { id: "arrachera", label: "Arrachera", detail: "110 g", price: a },
  { id: "sirloin", label: "Sirloin", detail: "110 g", price: s },
];
export const slug = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const many = (prefix, variants, list) =>
  list.map(([name, description]) => ({ id: `${prefix}-${slug(name)}`, name, description, variants }));

const DOUBLE_COST = "Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.";
const SAUCES = "BBQ, adobadas, búfalo, diabla, ajo parmesano, habanero cremoso o BBQ tamarindo.";

// orderable: false → se muestra pero no se pide en línea.
export const MENU = [
  {
    id: "entradas",
    label: "Entradas",
    image: { name: "papas", alt: "Canasta de papas a la francesa con sal y paprika", w: 600, h: 381 },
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
    image: { name: "alitas", alt: "Alitas de pollo bañadas en salsa BBQ", w: 560, h: 400 },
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
    image: { name: "hamburguesa", alt: "Hamburguesa con queso, lechuga y papas a la francesa", w: 697, h: 455 },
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
    image: { name: "pasta-carbonara", alt: "Fetuccini a la carbonara con tocino y pan de ajo", w: 700, h: 719 },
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
          ...many("calzon", one(130, "Clásico"), [
            ["Romano", "Jamón, salami y salchicha."],
            ["Hawaiano", "Jamón y piña."],
            ["Vegetariano", "Elote, champiñón y aceituna negra."],
            ["Mexicano", "Elote, chorizo y jalapeño."],
          ]),
          ...many("calzon", one(155, "Especial"), [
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
   A partir de aquí: cálculos. No hace falta tocarlos.
   ========================================================= */

export const SIZE = Object.fromEntries(SIZES.map((s) => [s.id, s]));

// Sabores con id, línea y precio por tamaño
export const FLAVORS = PIZZA_LINES.flatMap((line) =>
  line.flavors.map(([name, description]) => ({ id: slug(name), name, description, line: line.id, lineTitle: line.title, prices: line.prices })),
);
export const FLAVOR = Object.fromEntries(FLAVORS.map((f) => [f.id, f]));
export const LENA = LENA_FLAVORS.map(([name, description, prices]) => ({ id: "lena-" + slug(name), name, description, prices }));
export const LENA_BY_ID = Object.fromEntries(LENA.map((f) => [f.id, f]));
export const EXTRA_LIST = EXTRAS.map(([name, double]) => ({ id: slug(name), name, double: !!double }));
export const EXTRA = Object.fromEntries(EXTRA_LIST.map((e) => [e.id, e]));
export const PROMO_FLAVORS = PROMO.flavors.map((n) => FLAVOR[slug(n)]);

export const ITEMS = new Map();
MENU.forEach((c) => c.groups.forEach((g) => g.items.forEach((i) => ITEMS.set(i.id, i))));
export const getVariant = (itemId, variantId) => ITEMS.get(itemId)?.variants.find((v) => v.id === variantId);

const FRACTION = { 1: "", 2: "½ ", 3: "⅓ " };
const unique = (a) => new Set(a).size === a.length;

/** Pizza armada: { type: "normal"|"lena", size, flavors: [ids], crust: bool, extras: [ids] }
 *  Devuelve { ok, error, total, base, crust, extras, label, detail }.
 *  Regla: se cobra el precio del sabor más caro en ese tamaño. */
export function pizzaQuote(cfg) {
  const fail = (error) => ({ ok: false, error, total: 0 });
  if (!cfg || !Array.isArray(cfg.flavors)) return fail("Pizza no válida.");
  const lena = cfg.type === "lena";
  const size = SIZE[cfg.size];
  if (!size || (lena && !LENA_SIZES.includes(size.id))) return fail("Elige un tamaño.");
  const max = lena ? LENA_MAX_FLAVORS : size.maxFlavors;
  const list = cfg.flavors.map((id) => (lena ? LENA_BY_ID[id] : FLAVOR[id]));
  if (!list.length) return fail("Elige al menos un sabor.");
  if (list.some((f) => !f) || !unique(cfg.flavors)) return fail("Sabor no válido.");
  if (list.length > max) return fail(`La ${size.label.toLowerCase()} lleva máximo ${max} ${max === 1 ? "sabor" : "sabores"}.`);

  const base = Math.max(...list.map((f) => f.prices[size.id]));
  const crust = !lena && cfg.crust ? size.crust : 0;
  if (!lena && cfg.crust && !size.crust) return fail("La orilla de queso solo es para mediana, grande o familiar.");
  const extras = lena ? [] : (cfg.extras ?? []).map((id) => EXTRA[id]);
  if (extras.some((e) => !e) || !unique(cfg.extras ?? [])) return fail("Ingrediente no válido.");
  const extrasTotal = extras.reduce((s, e) => s + size.extra * (e.double ? 2 : 1), 0);

  const frac = FRACTION[list.length];
  const label = `Pizza ${size.label.toLowerCase()}${lena ? " a la leña" : ""}`;
  const parts = [list.map((f) => frac + f.name).join(" + ")];
  if (crust) parts.push("orilla de queso");
  if (extras.length) parts.push("extra: " + extras.map((e) => e.name.toLowerCase()).join(", "));
  return { ok: true, total: base + crust + extrasTotal, base, crust, extras: extrasTotal, label, detail: parts.join(" · "), size };
}

/** Miércoles 2x1: { size: "m"|"g", flavors: [id1, id2], extras: [ids], extraOn: 0|1 } */
export function promoQuote(cfg) {
  const fail = (error) => ({ ok: false, error, total: 0 });
  const size = PROMO.sizes[cfg?.size];
  if (!size) return fail("Elige el tamaño.");
  const allowed = new Set(PROMO_FLAVORS.map((f) => f.id));
  if (!Array.isArray(cfg.flavors) || cfg.flavors.length !== 2 || !cfg.flavors.every((id) => allowed.has(id)))
    return fail("Elige el sabor de cada pizza.");
  const extras = (cfg.extras ?? []).map((id) => EXTRA[id]);
  if (extras.some((e) => !e) || !unique(cfg.extras ?? [])) return fail("Ingrediente no válido.");
  const extrasTotal = extras.reduce((s, e) => s + size.extra * (e.double ? 2 : 1), 0);
  const on = cfg.extraOn === 1 ? 1 : 0;
  const names = cfg.flavors.map((id, i) => {
    const n = FLAVOR[id].name;
    return extras.length && i === on ? `${n} (extra: ${extras.map((e) => e.name.toLowerCase()).join(", ")})` : n;
  });
  return { ok: true, total: size.price + extrasTotal, base: size.price, extras: extrasTotal, label: `2x1 miércoles · ${size.label}`, detail: names.join(" + "), size: { id: cfg.size, delivery: true } };
}

/* ---------------- Fecha y hora de Uruapan ---------------- */
export function localParts(now = new Date()) {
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
export const isOpenNow = (now) => {
  const { minutes } = localParts(now);
  return minutes >= SITE.openMinute && minutes < SITE.closeMinute;
};
export const isPromoSeason = (now) => {
  const { month } = localParts(now);
  return month >= SITE.promoFromMonth && month <= SITE.promoToMonth;
};
export const isPromoDay = (now) => isPromoSeason(now) && localParts(now).weekday === "Wed";

const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const formatPrice = (n) => money.format(n);
/** ¿Es celular o tablet? (ahí se abre la app de WhatsApp; en computadora, WhatsApp Web) */
export function isMobileDevice() {
  if (typeof navigator === "undefined") return false;
  if (navigator.userAgentData && typeof navigator.userAgentData.mobile === "boolean" && navigator.userAgentData.mobile) return true;
  const ua = navigator.userAgent || "";
  // iPad moderno se presenta como Mac, pero tiene pantalla táctil
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}
/** Enlace de WhatsApp: en celular abre la app; en computadora abre WhatsApp Web directo en el navegador
    (sin la página intermedia que pregunta por la app de escritorio). */
export const whatsappHref = (msg, number = SITE.whatsapp) =>
  isMobileDevice()
    ? `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
    : `https://web.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(msg)}`;
/** WhatsApp al que llega el pedido de una sucursal (el de la matriz si esa sucursal aún no tiene). */
export function branchWhatsapp(id) {
  const b = BRANCHES.find((x) => x.id === id);
  return { number: b?.whatsapp ?? SITE.whatsapp, own: !!b?.whatsapp, branch: b };
}
export const prettyWhatsapp = (n) => n.slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
export const telHref = (phone) => `tel:+52${phone.replace(/\D/g, "")}`;
export const mapsHref = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
