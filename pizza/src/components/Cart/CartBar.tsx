import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import { formatPrice } from "../../config/site";
import { useCart } from "../../lib/cart";

/** Barra fija abajo (celular) y aviso breve al agregar un platillo. */
export default function CartBar() {
  const { itemCount, total, open, isOpen, lastAdded } = useCart();
  const [dismissedAt, setDismissedAt] = useState(0);
  const toast = lastAdded && lastAdded.at !== dismissedAt ? lastAdded.name : null;

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => setDismissedAt(lastAdded.at), 1800);
    return () => clearTimeout(t);
  }, [lastAdded]);

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 md:bottom-8">
        <AnimatePresence>
          {toast && !isOpen && (
            <motion.p
              key={lastAdded?.at}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              className="flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-semibold text-ink shadow-xl"
            >
              <Check className="size-4 text-red-deep" aria-hidden /> {toast} agregado
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {itemCount > 0 && !isOpen && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 p-3 backdrop-blur md:hidden"
          >
            <button
              type="button"
              onClick={open}
              className="flex h-14 w-full items-center justify-between rounded-full bg-red px-5 font-semibold text-white"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="size-5" aria-hidden /> Ver pedido · {itemCount}
              </span>
              <span className="font-display text-xl font-bold">{formatPrice(total)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
