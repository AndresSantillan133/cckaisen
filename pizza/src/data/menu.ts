/**
 * Menú completo, transcrito del PDF "pdf_nuevo_julio.pdf" del sitio anterior.
 * Para cambiar un precio, edítalo aquí: el carrito, el mensaje de WhatsApp
 * y los datos para Google toman los precios de este archivo.
 */

export interface Variant {
  id: string;
  label: string;
  detail?: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  variants: Variant[];
  /** false: se muestra pero no se pide en línea (ej. bebidas con alcohol). */
  orderable?: boolean;
  /** Solo se puede pedir los miércoles de temporada. */
  promoOnly?: boolean;
}

export interface MenuGroup {
  id: string;
  title: string;
  subtitle?: string;
  items: MenuItem[];
  notes?: string[];
  /** Listas de opciones, como "Arma tu ensalada en 5 pasos". */
  options?: { title: string; values: string[] }[];
}

export interface MenuCategory {
  id: string;
  label: string;
  image?: string;
  imageAlt?: string;
  groups: MenuGroup[];
}

const one = (price: number, label = "Orden"): Variant[] => [{ id: "u", label, price }];

const pizzaSizes = (m: number, g: number, f: number, fi: number): Variant[] => [
  { id: "m", label: "Mediana", detail: "3 personas", price: m },
  { id: "g", label: "Grande", detail: "4 personas", price: g },
  { id: "f", label: "Familiar", detail: "5 personas", price: f },
  { id: "fi", label: "Fiestera", detail: "12 personas", price: fi },
];

const pizzas = (
  prefix: string,
  sizes: Variant[],
  list: [string, string][],
): MenuItem[] =>
  list.map(([name, description]) => ({
    id: `${prefix}-${slug(name)}`,
    name,
    description,
    variants: sizes,
  }));

const burger = (d: number, a: number, s: number): Variant[] => [
  { id: "diezmillo", label: "Diezmillo", detail: "110 g", price: d },
  { id: "arrachera", label: "Arrachera", detail: "110 g", price: a },
  { id: "sirloin", label: "Sirloin", detail: "110 g", price: s },
];

function slug(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const DOUBLE_COST = "Camarón, carne deshebrada, arrachera, pollo, pastor y pulpo cuentan doble.";
const SAUCES = "BBQ, adobadas, búfalo, diabla, ajo parmesano, habanero cremoso o BBQ tamarindo.";

export const MENU: MenuCategory[] = [
  {
    id: "pizzas",
    label: "Pizzas",
    image: "/img/pizza-pepperoni.webp",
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
    image: "/img/papas.webp",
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
    image: "/img/alitas.webp",
    imageAlt: "Alitas bañadas en salsa BBQ",
    groups: [
      {
        id: "alitas",
        title: "Alitas y boneless",
        subtitle: SAUCES,
        items: [
          {
            id: "alitas",
            name: "Alitas",
            variants: [
              { id: "400", label: "400 g", price: 135 },
              { id: "600", label: "600 g", price: 190 },
            ],
          },
          {
            id: "boneless",
            name: "Boneless",
            variants: [
              { id: "400", label: "400 g", price: 190 },
              { id: "600", label: "600 g", price: 250 },
            ],
          },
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
          {
            id: "nachos-gratinados",
            name: "Nachos gratinados",
            variants: [
              { id: "u", label: "Sin carne", price: 110 },
              { id: "carne", label: "Con carne", price: 155 },
            ],
          },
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
    image: "/img/hamburguesa.webp",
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
    image: "/img/pasta-carbonara.webp",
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

const INDEX = new Map<string, MenuItem>();
for (const c of MENU) for (const g of c.groups) for (const i of g.items) INDEX.set(i.id, i);

export function getItem(id: string): MenuItem | undefined {
  return INDEX.get(id);
}

export function getVariant(itemId: string, variantId: string): Variant | undefined {
  return getItem(itemId)?.variants.find((v) => v.id === variantId);
}

/** Ids repetidos romperían el carrito: se avisa en desarrollo. */
if (import.meta.env.DEV) {
  let count = 0;
  for (const c of MENU) for (const g of c.groups) count += g.items.length;
  if (count !== INDEX.size) console.warn(`menu.ts: hay ids repetidos (${count} platillos, ${INDEX.size} ids)`);
}
