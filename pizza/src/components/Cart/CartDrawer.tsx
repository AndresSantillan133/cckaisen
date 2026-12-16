import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { formatPrice } from "../../config/site";
import { useCart } from "../../lib/cart";
import Checkout from "./Checkout";

export default function CartDrawer() {
  const { isOpen, close: closeCart, lines, total, itemCount, setQuantity } = useCart();
  const [chosenStep, setStep] = useState<"cart" | "checkout">("cart");
  const step = lines.length ? chosenStep : "cart";
  const close = useCallback(() => {
    setStep("cart");
    closeCart();
  }, [closeCart]);
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape cierra; el foco entra al panel y el fondo no se desplaza.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ink-2 shadow-2xl focus:outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28 }}
          >
            <div className="flex h-16 items-center gap-2 border-b border-line px-3">
              {step === "checkout" && (
                <button
                  type="button"
                  onClick={() => setStep("cart")}
                  className="grid size-11 place-items-center rounded-full hover:bg-ink-3"
                  aria-label="Volver al pedido"
                >
                  <ArrowLeft className="size-5" />
                </button>
              )}
              <h2 id="cart-title" className="px-2 font-display text-2xl font-bold uppercase">
                {step === "cart" ? "Mi pedido" : "Datos de entrega"}
              </h2>
              <button
                type="button"
                onClick={close}
                className="ml-auto grid size-11 place-items-center rounded-full hover:bg-ink-3"
                aria-label="Cerrar"
              >
                <X className="size-5" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <ShoppingBag className="size-12 text-muted" aria-hidden />
                <p className="text-lg">Tu pedido está vacío.</p>
                <a
                  href="#menu"
                  onClick={close}
                  className="inline-flex h-12 items-center rounded-full bg-yellow px-6 font-display text-lg font-bold uppercase text-ink"
                >
                  Ver menú
                </a>
              </div>
            ) : step === "cart" ? (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {lines.map((l) => (
                    <li key={`${l.itemId}:${l.variantId}`} className="flex items-center gap-3 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-tight">{l.name}</p>
                        <p className="text-sm text-cream/70">
                          {l.showVariant ? `${l.variantLabel} · ` : ""}
                          {formatPrice(l.unitPrice)}
                        </p>
                      </div>
                      <div className="flex items-center rounded-full bg-ink-3">
                        <button
                          type="button"
                          onClick={() => setQuantity(l.itemId, l.variantId, l.quantity - 1)}
                          className="grid size-11 place-items-center rounded-full hover:bg-line"
                          aria-label={l.quantity === 1 ? `Quitar ${l.name}` : `Uno menos de ${l.name}`}
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-6 text-center font-semibold tabular-nums" aria-label={`${l.quantity} unidades`}>
                          {l.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(l.itemId, l.variantId, l.quantity + 1)}
                          className="grid size-11 place-items-center rounded-full hover:bg-line"
                          aria-label={`Uno más de ${l.name}`}
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <span className="w-16 text-right font-semibold tabular-nums">{formatPrice(l.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line p-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-cream/80">
                      Total · {itemCount} {itemCount === 1 ? "platillo" : "platillos"}
                    </span>
                    <span className="font-display text-3xl font-bold text-yellow">{formatPrice(total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-cream/60">El envío a domicilio se confirma por WhatsApp.</p>
                  <button
                    type="button"
                    onClick={() => setStep("checkout")}
                    className="mt-4 h-14 w-full rounded-full bg-red font-display text-xl font-bold uppercase tracking-wide text-white hover:bg-red-deep"
                  >
                    Continuar
                  </button>
                </div>
              </>
            ) : (
              <Checkout />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
