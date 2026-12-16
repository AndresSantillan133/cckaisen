/* Carta digital: paso de página y ventanita para agregar platillos.
   En pantallas grandes se ve como libro abierto (2 páginas); en celular, una página a la vez. */
import { ITEMS, SIZES, SIZE, FLAVOR, LENA_BY_ID, LENA_SIZES, formatPrice } from "./precios.js";
import { esc } from "./vistas.js";
import { $, $$, addItem, addPizza } from "./carrito.js";

export function initCarta() {
  const book = $("#book");
  if (!book) return;
  const leaves = $$(".leaf", book);
  const pages = $$(".c-page", book);
  const N = pages.length;
  const L = leaves.length;
  const wide = matchMedia("(min-width: 1024px)");
  const counter = $("#c-counter");
  const prevBtn = $("#c-prev");
  const nextBtn = $("#c-next");
  let cur = Math.min(N - 1, Math.max(0, (Number(location.hash.replace("#pagina-", "")) || 1) - 1));

  const spreadView = () => Math.ceil(cur / 2); // hojas volteadas en modo libro
  const visible = () => {
    if (!wide.matches) return [cur];
    const k = spreadView();
    return [2 * k - 1, 2 * k].filter((p) => p >= 0 && p < N);
  };

  // Ajusta la letra de cada página para que todo quepa sin desplazarse dentro de ella
  const inners = pages.map((p) => p.querySelector(".c-inner")).filter(Boolean);
  function fit() {
    for (const el of inners) {
      el.style.fontSize = "";
      let fs = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollHeight > el.clientHeight + 1 && fs > 10.5) {
        fs -= 0.25;
        el.style.fontSize = `${fs}px`;
      }
    }
  }
  let fitW = 0;
  new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width + e.contentRect.height);
    if (w !== fitW) {
      fitW = w;
      fit();
    }
  }).observe(book);
  document.fonts?.ready.then(fit);

  function apply() {
    const spread = wide.matches;
    book.classList.toggle("spread", spread);
    book.classList.toggle("single", !spread);
    if (spread) {
      const k = spreadView();
      leaves.forEach((leaf, i) => {
        const turned = i < k;
        if (leaf.classList.contains("turned") !== turned) {
          leaf.classList.add("moving");
          setTimeout(() => leaf.classList.remove("moving"), 800);
        }
        leaf.classList.toggle("turned", turned);
        leaf.style.zIndex = turned ? i + 1 : L - i;
      });
      // Libro cerrado: la portada (o contraportada) se centra
      book.style.setProperty("--shift", k === 0 ? "-25%" : k === L ? "25%" : "0%");
      pages.forEach((p) => p.classList.remove("past", "current"));
    } else {
      leaves.forEach((leaf) => {
        leaf.classList.remove("turned", "moving");
        leaf.style.zIndex = "";
      });
      book.style.setProperty("--shift", "0%");
      pages.forEach((p, i) => {
        p.style.zIndex = N - i;
        p.classList.toggle("past", i < cur);
        p.classList.toggle("current", i === cur);
      });
    }
    const show = visible();
    pages.forEach((p, i) => {
      const on = show.includes(i);
      p.toggleAttribute("inert", !on);
      p.setAttribute("aria-hidden", String(!on));
    });
    const atStart = spread ? spreadView() === 0 : cur === 0;
    const atEnd = spread ? spreadView() === L : cur === N - 1;
    prevBtn.disabled = atStart;
    nextBtn.disabled = atEnd;
    counter.textContent = show.length === 2 ? `Páginas ${show[0] + 1} y ${show[1] + 1} de ${N}` : `Página ${show[0] + 1} de ${N}`;
    history.replaceState(null, "", `#pagina-${cur + 1}`);
    // Pestaña de la sección visible
    const ids = show.map((i) => String(i));
    let best = null;
    $$("[data-go]").forEach((b) => {
      if (Number(b.dataset.go) <= Math.max(...show)) best = b;
      b.removeAttribute("aria-current");
    });
    if (best && !ids.includes("0")) best.setAttribute("aria-current", "true");
    best?.parentElement.scrollTo({ left: best.offsetLeft - 40, behavior: "smooth" });
  }

  function go(page) {
    cur = Math.max(0, Math.min(N - 1, page));
    apply();
  }
  function next() {
    if (wide.matches) {
      const k = spreadView() + 1;
      if (k <= L) go(Math.min(2 * k, N - 1));
    } else go(cur + 1);
  }
  function prev() {
    if (wide.matches) {
      const k = spreadView() - 1;
      if (k >= 0) go(Math.min(2 * k, N - 1));
    } else go(cur - 1);
  }

  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.go))));
  wide.addEventListener("change", apply);
  document.addEventListener("keydown", (e) => {
    if (document.body.classList.contains("locked") || $("#c-sheet").open) return;
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Deslizar con el dedo (o arrastrar con el mouse)
  let startX = 0;
  let startY = 0;
  let swiped = false;
  book.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    startY = e.clientY;
    swiped = false;
  });
  book.addEventListener("pointerup", (e) => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - startY) * 1.5) {
      swiped = true;
      dx < 0 ? next() : prev();
    }
  });

  // Tocar un platillo abre la ventanita para agregarlo
  const sheet = $("#c-sheet");
  const body = $("#c-sheet-body");
  const root = document.body.dataset.root;
  book.addEventListener("click", (e) => {
    if (swiped) return;
    const row = e.target.closest(".c-row");
    if (!row) return;
    if (row.dataset.item) openItem(ITEMS.get(row.dataset.item));
    else openPizza(row.dataset.flavor, row.dataset.type);
  });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-sheet-close]")) sheet.close();
  });

  const radios = (opts) =>
    `<fieldset class="sheet-opts"><legend class="sr-only">Elige una opción</legend>${opts
      .map(
        (o, i) => `<label class="sheet-opt"><input type="radio" name="opt" value="${o.value}"${i === o.checkedIndex || (o.checked ?? i === 0) ? " checked" : ""}>
        <span><b>${esc(o.label)}</b>${o.detail ? `<small>${esc(o.detail)}</small>` : ""}</span><strong>${formatPrice(o.price)}</strong></label>`,
      )
      .join("")}</fieldset>`;

  function show(html, onAdd) {
    body.innerHTML = html;
    const form = $("form", body);
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      onAdd(new FormData(form).get("opt"));
      sheet.close();
    });
    sheet.showModal();
  }

  function openItem(item) {
    const head = `<h2 class="display">${esc(item.name)}</h2>${item.description ? `<p class="sheet-desc">${esc(item.description)}</p>` : ""}`;
    if (item.orderable === false) {
      show(`${head}<p class="sheet-note">Se sirve solo en sucursal.</p><button type="button" class="btn btn-outline" data-sheet-close>Cerrar</button>`);
      return;
    }
    const opts = item.variants.length > 1 ? radios(item.variants.map((v) => ({ value: v.id, label: v.label, detail: v.detail, price: v.price }))) : `<input type="hidden" name="opt" value="${item.variants[0].id}"><p class="sheet-price">${formatPrice(item.variants[0].price)}</p>`;
    show(`${head}<form>${opts}<button type="submit" class="btn btn-red btn-big">Agregar al pedido</button></form>`, (v) => addItem(item.id, v));
  }

  function openPizza(id, type) {
    const lena = type === "lena";
    const f = lena ? LENA_BY_ID[id] : FLAVOR[id];
    const sizes = lena ? LENA_SIZES.map((s) => SIZE[s]) : SIZES;
    const opts = sizes.map((s) => ({
      value: s.id,
      label: s.label,
      detail: `Para ${s.people} ${s.people === 1 ? "persona" : "personas"} · ${s.slices} rebanadas${s.delivery ? "" : " · solo para recoger"}`,
      price: f.prices[s.id],
      checked: s.id === "g",
    }));
    show(
      `<h2 class="display">Pizza ${esc(f.name)}${lena ? " a la leña" : ""}</h2>${f.description ? `<p class="sheet-desc">${esc(f.description)}</p>` : ""}
      <form>${radios(opts)}<button type="submit" class="btn btn-red btn-big">Agregar pizza entera</button></form>
      <a class="sheet-link" href="${root}menu/?sabor=${encodeURIComponent(f.id)}#arma">Combinar con otro sabor (mitad y mitad)</a>`,
      (size) => addPizza({ type: lena ? "lena" : "normal", size, flavors: [f.id], crust: false, extras: [] }),
    );
  }

  apply();
}
