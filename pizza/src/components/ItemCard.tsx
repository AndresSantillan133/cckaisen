import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { formatPrice, isPromoDay } from "../config/site";
import type { MenuItem } from "../data/menu";
import { useCart } from "../lib/cart";

export default function ItemCard({ item }: { item: MenuItem }) {
  const { add } = useCart();
  const [variantId, setVariantId] = useState(item.variants[0].id);
  const variant = item.variants.find((v) => v.id === variantId) ?? item.variants[0];
  const name = useId();
  const multi = item.variants.length > 1;
  const orderable = item.orderable !== false && (!item.promoOnly || isPromoDay());
  const reason = item.orderable === false ? "Solo en sucursal" : "Solo los miércoles";

  return (
    <article className="flex h-full flex-col rounded-2xl bg-ink-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <h5 className="font-display text-xl font-bold uppercase leading-tight">{item.name}</h5>
        {!multi && <span className="shrink-0 font-display text-xl font-bold text-yellow">{formatPrice(variant.price)}</span>}
      </div>
      {item.description && <p className="mt-1 text-sm leading-snug text-cream/75">{item.description}</p>}

      {multi && (
        <fieldset className="mt-3">
          <legend className="sr-only">Tamaño de {item.name}</legend>
          <div className="flex flex-wrap gap-1.5">
            {item.variants.map((v) => (
              <label
                key={v.id}
                className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-center text-sm leading-tight transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-yellow ${
                  v.id === variant.id ? "border-yellow bg-yellow/15 text-cream" : "border-line text-cream/80 hover:border-cream/50"
                }`}
              >
                <input
                  type="radio"
                  name={name}
                  value={v.id}
                  checked={v.id === variant.id}
                  onChange={() => setVariantId(v.id)}
                  className="sr-only"
                />
                <span className="block font-semibold">{v.label}</span>
                <span className="block text-xs text-cream/70">{formatPrice(v.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        {multi ? (
          <span className="font-display text-xl font-bold text-yellow">{formatPrice(variant.price)}</span>
        ) : (
          <span />
        )}
        {orderable ? (
          <button
            type="button"
            onClick={() => add(item.id, variant.id)}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-red pl-3.5 pr-4 font-semibold text-white transition-colors hover:bg-red-deep active:scale-95"
            aria-label={`Agregar ${item.name}${multi ? `, ${variant.label}` : ""}, ${formatPrice(variant.price)}`}
          >
            <Plus className="size-5" aria-hidden /> Agregar
          </button>
        ) : (
          <span className="py-2 text-sm text-cream/70">{reason}</span>
        )}
      </div>
    </article>
  );
}
