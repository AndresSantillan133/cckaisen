import { ShoppingBag } from "lucide-react";
import { useCart } from "../lib/cart";

const NAV = [
  { href: "#menu", label: "Menú" },
  { href: "#promo", label: "Promociones" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#sucursales", label: "Sucursales" },
];

export default function Header() {
  const { itemCount, open } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <a href="#inicio" className="flex shrink-0 items-center gap-2.5" aria-label="Irma & Giuseppe Pizza, inicio">
          <img src="/img/logo.webp" alt="" width={44} height={41} className="h-10 w-auto" />
          <span className="font-display text-lg font-bold uppercase leading-none tracking-wide">
            Irma <span className="text-red">&amp;</span> Giuseppe
          </span>
        </a>

        <nav aria-label="Principal" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-cream/85 transition-colors hover:bg-ink-3 hover:text-cream"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={open}
          className="relative ml-auto flex h-11 items-center gap-2 rounded-full bg-red px-4 font-semibold text-white transition-colors hover:bg-red-deep md:ml-2"
          aria-label={itemCount ? `Ver pedido, ${itemCount} ${itemCount === 1 ? "platillo" : "platillos"}` : "Ver pedido"}
        >
          <ShoppingBag className="size-5" aria-hidden />
          <span className="hidden sm:inline">Mi pedido</span>
          {itemCount > 0 && (
            <span className="grid min-w-6 place-items-center rounded-full bg-yellow px-1.5 text-xs font-bold text-ink">
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
