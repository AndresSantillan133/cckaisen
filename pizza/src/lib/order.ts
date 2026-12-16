import { BRANCHES, SITE, formatPrice } from "../config/site";
import type { CartLineDetail } from "./cart";

export type Fulfillment = "domicilio" | "recoger";
export type Payment = "Efectivo" | "Tarjeta" | "Transferencia";

export interface OrderForm {
  name: string;
  phone: string;
  branchId: string;
  fulfillment: Fulfillment;
  address: string;
  references: string;
  payment: Payment;
  /** Para pagos en efectivo: con cuánto paga, para llevar cambio. */
  cashWith: string;
  notes: string;
}

export type OrderErrors = Partial<Record<keyof OrderForm, string>>;

/** Quita caracteres de control y espacios sobrantes (de store/src/lib/validation.ts). */
export function clean(value: string): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function validateOrder(form: OrderForm): OrderErrors {
  const e: OrderErrors = {};
  if (clean(form.name).length < 2) e.name = "Escribe tu nombre.";
  const digits = form.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) e.phone = "Escribe un teléfono de 10 dígitos.";
  if (!BRANCHES.some((b) => b.id === form.branchId)) e.branchId = "Elige una sucursal.";
  if (form.fulfillment === "domicilio" && clean(form.address).length < 8)
    e.address = "Escribe calle, número y colonia.";
  return e;
}

/**
 * Folio corto: IG-MMDD-XXXX. Sin backend no hay contador real; el sufijo
 * aleatorio evita repetidos (ver store/src/lib/orders.ts).
 */
export function orderNumber(date = new Date()): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `${SITE.shortCode}-${md}-${suffix}`;
}

/** Mensaje de WhatsApp con todo el pedido en texto plano. */
export function buildOrderMessage(folio: string, lines: CartLineDetail[], total: number, form: OrderForm): string {
  const branch = BRANCHES.find((b) => b.id === form.branchId);
  const out: string[] = [];
  out.push(`¡Hola! Quiero hacer un pedido 🍕`);
  out.push(`Folio: ${folio}`);
  out.push("");
  for (const l of lines) {
    const variant = l.showVariant ? ` (${l.variantLabel})` : "";
    out.push(`• ${l.quantity} × ${l.name}${variant} — ${formatPrice(l.lineTotal)}`);
  }
  out.push("");
  out.push(`Total: ${formatPrice(total)}`);
  if (form.fulfillment === "domicilio") out.push("(Más costo de envío, si aplica)");
  out.push("");
  out.push(`Sucursal: ${branch?.name ?? ""}`);
  out.push(form.fulfillment === "domicilio" ? "Entrega: a domicilio" : "Entrega: paso a recoger");
  out.push(`Nombre: ${clean(form.name)}`);
  out.push(`Teléfono: ${form.phone.replace(/\D/g, "")}`);
  if (form.fulfillment === "domicilio") {
    out.push(`Dirección: ${clean(form.address)}`);
    if (clean(form.references)) out.push(`Referencias: ${clean(form.references)}`);
  }
  const cash = form.payment === "Efectivo" && clean(form.cashWith) ? ` (pago con ${clean(form.cashWith)})` : "";
  out.push(`Pago: ${form.payment}${cash}`);
  if (clean(form.notes)) out.push(`Indicaciones: ${clean(form.notes)}`);
  return out.join("\n");
}
