import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { MENU } from "../data/menu";
import type { MenuCategory, MenuGroup } from "../data/menu";
import ItemCard from "./ItemCard";

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function filterCategory(c: MenuCategory, q: string): MenuCategory | null {
  if (!q) return c;
  const groups = c.groups
    .map<MenuGroup>((g) => ({
      ...g,
      items: g.items.filter((i) => normalize(`${i.name} ${i.description ?? ""} ${g.title}`).includes(q)),
    }))
    .filter((g) => g.items.length);
  return groups.length ? { ...c, groups } : null;
}

export default function Menu() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(MENU[0].id);
  const tabsRef = useRef<HTMLDivElement>(null);
  const q = normalize(query.trim());

  const categories = useMemo(
    () => MENU.map((c) => filterCategory(c, q)).filter((c): c is MenuCategory => c !== null),
    [q],
  );

  // Resalta la categoría visible mientras se recorre el menú.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id.replace("cat-", ""));
      },
      { rootMargin: "-130px 0px -60% 0px" },
    );
    document.querySelectorAll("[data-category]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [categories]);

  // Mantiene visible la pestaña activa en la barra desplazable.
  useEffect(() => {
    // Solo desplaza la barra en horizontal: scrollIntoView movería la página.
    const bar = tabsRef.current;
    const tab = bar?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <section id="menu" aria-labelledby="menu-title" className="pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="menu-title" className="tape inline-block bg-red px-6 py-2 font-display text-4xl font-bold uppercase text-cream sm:text-5xl">
              Nuestro menú
            </h2>
            <p className="mt-3 text-cream/80">Elige tamaño, agrega a tu pedido y envíalo por WhatsApp.</p>
          </div>
          <label className="relative block w-full md:w-80">
            <span className="sr-only">Buscar en el menú</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: pastor, alitas, malteada…"
              className="h-12 w-full rounded-full border border-line bg-ink-2 pl-12 pr-11 text-cream placeholder:text-muted focus:border-yellow focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-cream"
                aria-label="Borrar búsqueda"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
      </div>

      <nav aria-label="Categorías del menú" className="sticky top-16 z-30 mt-6 border-y border-line/60 bg-ink/95 backdrop-blur">
        <div ref={tabsRef} className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#cat-${c.id}`}
              data-tab={c.id}
              aria-current={active === c.id ? "true" : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                active === c.id ? "bg-yellow text-ink" : "bg-ink-3 text-cream/85 hover:text-cream"
              }`}
            >
              {c.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {categories.length === 0 && (
          <p className="py-16 text-center text-lg text-cream/80">
            No encontramos “{query}”. Prueba con otra palabra o{" "}
            <button type="button" onClick={() => setQuery("")} className="font-semibold text-yellow underline">
              ve todo el menú
            </button>
            .
          </p>
        )}

        {categories.map((c) => (
          <div key={c.id} id={`cat-${c.id}`} data-category className="pt-12">
            <div className="flex items-end justify-between gap-4">
              <h3 className="font-display text-3xl font-bold uppercase sm:text-4xl">{c.label}</h3>
              {c.image && !q && (
                <img src={c.image} alt={c.imageAlt ?? ""} loading="lazy" className="-mb-4 hidden h-28 w-auto drop-shadow-xl sm:block" />
              )}
            </div>

            {c.groups.map((g) => (
              <div key={g.id} className="mt-6">
                {(c.groups.length > 1 || g.subtitle) && (
                  <div className="mb-4 border-b border-line pb-3">
                    {c.groups.length > 1 && <h4 className="font-display text-xl font-bold uppercase text-yellow">{g.title}</h4>}
                    {g.subtitle && <p className="text-sm text-cream/75">{g.subtitle}</p>}
                  </div>
                )}

                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((item) => (
                    <li key={item.id}>
                      <ItemCard item={item} />
                    </li>
                  ))}
                </ul>

                {g.options && !q && (
                  <div className="mt-4 grid gap-3 rounded-2xl bg-ink-2 p-5 sm:grid-cols-2 lg:grid-cols-5">
                    {g.options.map((o) => (
                      <div key={o.title}>
                        <p className="font-display font-bold uppercase text-yellow">{o.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-cream/80">{o.values.join(" · ")}</p>
                      </div>
                    ))}
                  </div>
                )}

                {g.notes?.map((n) => (
                  <p key={n} className="mt-3 text-sm text-cream/70">
                    {n}
                  </p>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
