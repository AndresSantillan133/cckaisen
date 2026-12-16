/**
 * Configuración central del sitio. Teléfonos, horario, sucursales y redes
 * viven SOLO aquí: los componentes nunca los escriben a mano.
 */

export interface Branch {
  id: string;
  name: string;
  address: string;
  reference: string;
  phones: string[];
  /** Consulta para Google Maps (dirección completa). */
  mapsQuery: string;
  main?: boolean;
}

export const SITE = {
  name: "Irma & Giuseppe Pizza",
  shortCode: "IG", // prefijo del folio de pedido, ej. IG-1216-4X5E
  city: "Uruapan, Michoacán",
  since: 1988,
  url: "https://www.irmaygiuseppepizza.com",
  email: "giuseppe9293@gmail.com",

  /** Número de WhatsApp para pedidos: código de país + número, sin "+". */
  whatsapp: {
    number: "5214521203886",
    display: "452 120 3886",
  },

  /** Horario igual todos los días, hora del centro de México. */
  hours: {
    label: "Lunes a domingo, 1:00 pm – 10:00 pm",
    openMinute: 13 * 60,
    closeMinute: 22 * 60,
    timeZone: "America/Mexico_City",
  },

  /** Promoción de miércoles: válida del 1 de febrero al 30 de noviembre. */
  wednesdayPromo: {
    fromMonth: 2, // febrero
    toMonth: 11, // noviembre
  },

  /** Deja vacío lo que no tenga cuenta real: no se muestra. */
  social: {
    facebook: "",
    instagram: "",
    tripadvisor: "",
  },

  currency: { code: "MXN", locale: "es-MX" },
} as const;

export const BRANCHES: Branch[] = [
  {
    id: "latinoamericana",
    name: "Matriz Latinoamericana",
    address: "Av. Latinoamericana 2020, Col. San José Obrero",
    reference: "Muy cerca del aeropuerto",
    phones: ["452 524 3619", "452 523 5971", "452 120 3886"],
    mapsQuery: "Av. Latinoamericana 2020, San José Obrero, 60160 Uruapan, Michoacán",
    main: true,
  },
  {
    id: "la-fuente",
    name: "Calzada la Fuente",
    address: "Calzada la Fuente 2526",
    reference: "Frente al Colegio Hidalgo",
    phones: ["452 524 4685"],
    mapsQuery: "Calzada la Fuente 2526, Uruapan, Michoacán",
  },
  {
    id: "americas",
    name: "Av. Américas",
    address: "Av. Américas 40-A",
    reference: "Casi esquina con Francisco Villa",
    phones: ["452 119 6096", "452 119 6097"],
    mapsQuery: "Av. Américas 40-A, Uruapan, Michoacán",
  },
];

export const PAYMENT_GROUPS: { title: string; items: string[] }[] = [
  { title: "Efectivo", items: ["Efectivo", "Vales"] },
  {
    title: "Tarjeta",
    items: ["Visa", "Mastercard", "AMEX", "Carnet", "Débito"],
  },
  {
    title: "Digital",
    items: ["Transferencia / SPEI", "CoDi", "Mercado Pago", "PayPal", "Apple Pay", "Samsung Pay", "Claro Pay"],
  },
  { title: "En tienda", items: ["OXXO", "7-Eleven", "Baz"] },
];

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(SITE.currency.locale, {
    style: "currency",
    currency: SITE.currency.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function telHref(phone: string): string {
  return `tel:+52${phone.replace(/\D/g, "")}`;
}

export function mapsHref(branch: Branch): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapsQuery)}`;
}

export function whatsappHref(message: string): string {
  return `https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/** Hora y día actuales en Uruapan, sin importar la zona del visitante. */
function localParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SITE.hours.timeZone,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    weekday: "short",
    month: "numeric",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
    weekday: get("weekday"),
    month: Number(get("month")),
  };
}

export function isOpenNow(now = new Date()): boolean {
  const { minutes } = localParts(now);
  return minutes >= SITE.hours.openMinute && minutes < SITE.hours.closeMinute;
}

export function isPromoSeason(now = new Date()): boolean {
  const { month } = localParts(now);
  return month >= SITE.wednesdayPromo.fromMonth && month <= SITE.wednesdayPromo.toMonth;
}

export function isPromoDay(now = new Date()): boolean {
  return isPromoSeason(now) && localParts(now).weekday === "Wed";
}
