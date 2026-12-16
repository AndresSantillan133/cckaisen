import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { ReactNode } from "react";
import { getItem, getVariant } from "../data/menu";

/** Adaptado de store/src/lib/cart.tsx: platillo + variante, sin límite de stock. */

const STORAGE_KEY = "ig-pizza-cart-v1";
const MAX_QTY = 20;

export interface CartLine {
  itemId: string;
  variantId: string;
  quantity: number;
}

type CartState = { lines: CartLine[] };

type CartAction =
  | { type: "ADD"; itemId: string; variantId: string }
  | { type: "SET"; itemId: string; variantId: string; quantity: number }
  | { type: "CLEAR" };

const same = (l: CartLine, itemId: string, variantId: string) => l.itemId === itemId && l.variantId === variantId;

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      if (!getVariant(action.itemId, action.variantId)) return state;
      const existing = state.lines.find((l) => same(l, action.itemId, action.variantId));
      if (existing) {
        return {
          lines: state.lines.map((l) => (l === existing ? { ...l, quantity: Math.min(l.quantity + 1, MAX_QTY) } : l)),
        };
      }
      return { lines: [...state.lines, { itemId: action.itemId, variantId: action.variantId, quantity: 1 }] };
    }
    case "SET": {
      const q = Math.max(0, Math.min(action.quantity, MAX_QTY));
      if (q === 0) return { lines: state.lines.filter((l) => !same(l, action.itemId, action.variantId)) };
      return { lines: state.lines.map((l) => (same(l, action.itemId, action.variantId) ? { ...l, quantity: q } : l)) };
    }
    case "CLEAR":
      return { lines: [] };
    default:
      return state;
  }
}

function loadInitialState(): CartState {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as CartState | null;
    if (!parsed || !Array.isArray(parsed.lines)) return { lines: [] };
    // Descarta platillos que ya no existan en el menú.
    return { lines: parsed.lines.filter((l) => getVariant(l.itemId, l.variantId)) };
  } catch {
    return { lines: [] };
  }
}

export interface CartLineDetail extends CartLine {
  name: string;
  variantLabel: string;
  /** Vacío cuando el platillo tiene una sola presentación. */
  showVariant: boolean;
  unitPrice: number;
  lineTotal: number;
}

interface CartContextValue {
  lines: CartLineDetail[];
  itemCount: number;
  total: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (itemId: string, variantId: string) => void;
  setQuantity: (itemId: string, variantId: string, quantity: number) => void;
  clear: () => void;
  /** Último platillo agregado, para el aviso breve. */
  lastAdded: { name: string; at: number } | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);
  const [isOpen, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartContextValue["lastAdded"]>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Modo privado: el carrito sigue en memoria.
    }
  }, [state]);

  const add = useCallback((itemId: string, variantId: string) => {
    dispatch({ type: "ADD", itemId, variantId });
    const item = getItem(itemId);
    if (item) setLastAdded({ name: item.name, at: Date.now() });
  }, []);
  const setQuantity = useCallback(
    (itemId: string, variantId: string, quantity: number) => dispatch({ type: "SET", itemId, variantId, quantity }),
    [],
  );
  const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const lines = useMemo<CartLineDetail[]>(
    () =>
      state.lines.flatMap((line) => {
        const item = getItem(line.itemId);
        const variant = getVariant(line.itemId, line.variantId);
        if (!item || !variant) return [];
        return [
          {
            ...line,
            name: item.name,
            variantLabel: variant.label,
            showVariant: item.variants.length > 1 || variant.label !== "Orden",
            unitPrice: variant.price,
            lineTotal: variant.price * line.quantity,
          },
        ];
      }),
    [state.lines],
  );

  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);

  return (
    <CartContext.Provider
      value={{ lines, itemCount, total, isOpen, open, close, add, setQuantity, clear, lastAdded }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
