/* Página del menú: buscador, pestañas y botones "Agregar" */
import { ITEMS, getVariant, formatPrice } from "./precios.js";
import { normalize } from "./vistas.js";
import { $, $$, addItem } from "./carrito.js";

export function initMenu() {
  const list = $("#menu-list");
  if (!list) return;
  const search = $("#search");
  const clear = $("#search-clear");
  const empty = $("#menu-empty");
  const builder = $("#arma");

  // Búsqueda: oculta lo que no coincide (el contenido ya está en el HTML)
  function filter() {
    const raw = search.value.trim();
    const q = normalize(raw);
    clear.hidden = !raw;
    builder.hidden = !!q;
    let any = false;
    $$("[data-category]", list).forEach((cat) => {
      let catHit = false;
      $$("[data-group]", cat).forEach((g) => {
        let hit = false;
        $$("li[data-search]", g).forEach((li) => {
          const show = !q || li.dataset.search.includes(q);
          li.hidden = !show;
          hit ||= show;
        });
        g.hidden = !hit;
        catHit ||= hit;
      });
      cat.hidden = !catHit;
      any ||= catHit;
      $(`.tab[href="#${cat.id}"]`)?.toggleAttribute("hidden", !catHit);
    });
    empty.hidden = any;
    $("#empty-term").textContent = raw;
  }
  search.addEventListener("input", filter);
  clear.addEventListener("click", () => {
    search.value = "";
    filter();
    search.focus();
  });
  $("#show-all").addEventListener("click", () => {
    search.value = "";
    filter();
  });
  if (search.value) filter(); // el navegador puede recordar la búsqueda

  // Pestaña activa según la sección visible
  const bar = $("#tabs");
  let active = "";
  const setActive = (id) => {
    if (id === active) return;
    active = id;
    $$(".tab", bar).forEach((t) => (t.getAttribute("href") === `#${id}` ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
    const tab = $(`.tab[href="#${id}"]`, bar);
    // Solo mueve la barra en horizontal (scrollIntoView movería la página)
    if (tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  };
  const io = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id);
    },
    { rootMargin: "-130px 0px -60% 0px" },
  );
  [builder, ...$$("[data-category]", list)].forEach((el) => io.observe(el));

  // Cambio de tamaño: actualiza precio y botón de la tarjeta
  list.addEventListener("change", (e) => {
    const input = e.target.closest("input[data-item]");
    if (!input) return;
    const item = ITEMS.get(input.dataset.item);
    const v = getVariant(item.id, input.value);
    const card = input.closest("[data-card]");
    $("[data-price]", card).textContent = formatPrice(v.price);
    $("[data-add]", card)?.setAttribute("aria-label", `Agregar ${item.name}, ${v.label}, ${formatPrice(v.price)}`);
  });
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const item = ITEMS.get(btn.dataset.add);
    const checked = $("input[data-item]:checked", btn.closest("[data-card]"));
    addItem(item.id, checked?.value ?? item.variants[0].id);
  });
}
