import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { BRANCHES, formatPrice, whatsappHref } from "../../config/site";
import { useCart } from "../../lib/cart";
import { buildOrderMessage, orderNumber, validateOrder } from "../../lib/order";
import type { OrderErrors, OrderForm, Payment } from "../../lib/order";

const SAVED_KEY = "ig-pizza-customer-v1";
const PAYMENTS: Payment[] = ["Efectivo", "Tarjeta", "Transferencia"];

const EMPTY: OrderForm = {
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

function loadSaved(): OrderForm {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as Partial<OrderForm> | null;
    // Se recuerdan solo los datos de contacto, nunca las indicaciones.
    return saved ? { ...EMPTY, ...saved, notes: "", cashWith: "" } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const field =
  "mt-1 h-12 w-full rounded-xl border bg-ink px-4 text-cream placeholder:text-muted focus:border-yellow focus:outline-none";

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-yellow">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Checkout() {
  const { lines, total, clear, close } = useCart();
  const [form, setForm] = useState<OrderForm>(loadSaved);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [sent, setSent] = useState<string | null>(null);

  const set = <K extends keyof OrderForm>(k: K, v: OrderForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  useEffect(() => {
    const { name, phone, branchId, fulfillment, address, references, payment } = form;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify({ name, phone, branchId, fulfillment, address, references, payment }));
    } catch {
      // sin almacenamiento, no pasa nada
    }
  }, [form]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateOrder(form);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const folio = orderNumber();
    const url = whatsappHref(buildOrderMessage(folio, lines, total, form));
    window.open(url, "_blank", "noopener");
    setSent(url);
  };

  if (sent) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <MessageCircle className="size-12 text-yellow" aria-hidden />
        <p className="font-display text-2xl font-bold uppercase">Envía el mensaje en WhatsApp</p>
        <p className="text-cream/80">
          Tu pedido ya está escrito en WhatsApp. Solo toca <strong>Enviar</strong> y te confirmamos el tiempo de entrega.
        </p>
        <a href={sent} target="_blank" rel="noopener" className="font-semibold text-yellow underline">
          ¿No se abrió? Ábrelo aquí
        </a>
        <button
          type="button"
          onClick={() => {
            clear();
            close();
          }}
          className="mt-2 h-12 rounded-full border-2 border-cream/30 px-6 font-semibold hover:border-cream"
        >
          Listo, vaciar mi pedido
        </button>
      </div>
    );
  }

  const describedBy = (k: keyof OrderForm) => (errors[k] ? `f-${k}-error` : undefined);
  const border = (k: keyof OrderForm) => (errors[k] ? "border-yellow" : "border-line");

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <fieldset>
          <legend className="text-sm font-semibold">¿Cómo lo quieres?</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(
              [
                ["domicilio", "A domicilio"],
                ["recoger", "Paso a recoger"],
              ] as const
            ).map(([v, label]) => (
              <label
                key={v}
                className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-yellow ${
                  form.fulfillment === v ? "border-yellow bg-yellow/15" : "border-line text-cream/80"
                }`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  value={v}
                  checked={form.fulfillment === v}
                  onChange={() => set("fulfillment", v)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Sucursal" id="f-branchId" error={errors.branchId}>
          <select
            id="f-branchId"
            value={form.branchId}
            onChange={(e) => set("branchId", e.target.value)}
            className={`${field} ${border("branchId")}`}
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} — {b.address}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Nombre" id="f-name" error={errors.name}>
          <input
            id="f-name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy("name")}
            className={`${field} ${border("name")}`}
          />
        </Field>

        <Field label="Teléfono" id="f-phone" error={errors.phone}>
          <input
            id="f-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="452 123 4567"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={describedBy("phone")}
            className={`${field} ${border("phone")}`}
          />
        </Field>

        {form.fulfillment === "domicilio" && (
          <>
            <Field label="Dirección" id="f-address" error={errors.address}>
              <input
                id="f-address"
                autoComplete="street-address"
                placeholder="Calle, número y colonia"
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                aria-invalid={!!errors.address}
                aria-describedby={describedBy("address")}
                className={`${field} ${border("address")}`}
              />
            </Field>
            <Field label="Referencias (opcional)" id="f-references">
              <input
                id="f-references"
                placeholder="Portón negro, frente a la tienda…"
                value={form.references}
                onChange={(e) => set("references", e.target.value)}
                className={`${field} border-line`}
              />
            </Field>
          </>
        )}

        <fieldset>
          <legend className="text-sm font-semibold">Forma de pago</legend>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {PAYMENTS.map((p) => (
              <label
                key={p}
                className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-yellow ${
                  form.payment === p ? "border-yellow bg-yellow/15" : "border-line text-cream/80"
                }`}
              >
                <input type="radio" name="payment" value={p} checked={form.payment === p} onChange={() => set("payment", p)} className="sr-only" />
                {p}
              </label>
            ))}
          </div>
        </fieldset>

        {form.payment === "Efectivo" && (
          <Field label="¿Con cuánto pagas? (opcional)" id="f-cashWith">
            <input
              id="f-cashWith"
              inputMode="numeric"
              placeholder="Ej. $500, para llevarte cambio"
              value={form.cashWith}
              onChange={(e) => set("cashWith", e.target.value)}
              className={`${field} border-line`}
            />
          </Field>
        )}

        <Field label="Indicaciones (opcional)" id="f-notes">
          <textarea
            id="f-notes"
            rows={3}
            placeholder="Sabores del 2×1, salsa de las alitas, ingredientes extra…"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            className={`${field} h-auto border-line py-3`}
          />
        </Field>
      </div>

      <div className="border-t border-line p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-cream/80">Total</span>
          <span className="font-display text-3xl font-bold text-yellow">{formatPrice(total)}</span>
        </div>
        <button
          type="submit"
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#1f8f4e] font-display text-xl font-bold uppercase tracking-wide text-white hover:bg-[#187a41]"
        >
          <MessageCircle className="size-6" aria-hidden /> Enviar por WhatsApp
        </button>
      </div>
    </form>
  );
}
