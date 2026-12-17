/* Carta digital (menú): paso de página, buscador y ventanita para armar la pizza o agregar platillos.
   En pantallas grandes se ve como libro abierto (2 páginas); en celular, una página a la vez. */
import { ITEMS, formatPrice } from "./precios.js";
import { esc, normalize, pizzaSheetHTML, updatePizza, DEFAULT_PIZZA } from "./vistas.js";
import { $, $$, addItem, addPizza } from "./carrito.js";
import { rerender } from "./arma-pizza.js";

// Enlaces viejos del menú (#arma, #cat-…) → página de la carta
const ALIAS = {
  arma: "tamanos", "cat-pizzas": "tamanos", "cat-lena": "lena", "cat-entradas": "entradas", "cat-alitas": "alitas",
  "cat-hamburguesas": "hamburguesas", "cat-pastas": "pastas-pastas", "cat-ensaladas": "ensaladas",
  "cat-bebidas": "bebidas-sin-alcohol", "cat-cafeteria": "cafeteria-cafe",
};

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
  const hash = decodeURIComponent(location.hash.slice(1));
  const startBuild = hash === "arma";
  const aliasPage = pages.findIndex((p) => p.dataset.id === ALIAS[hash]);
  let cur = aliasPage >= 0 ? aliasPage : Math.min(N - 1, Math.max(0, (Number(hash.replace(/^pag(ina)?-/, "")) || 1) - 1));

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
      pages.forEach((p) => p.classList.remove("past", "current", "next"));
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
        p.classList.toggle("next", i === cur + 1); // queda lista debajo para cuando regresas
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
    // "#pag-N" no coincide con ningún id: así el navegador no salta hasta el libro
    history.replaceState(null, "", `#pag-${cur + 1}`);
    // Pestaña de la sección visible
    const ids = show.map((i) => String(i));
    let best = null;
    $$("[data-go]").forEach((b) => {
      if (Number(b.dataset.go) <= Math.max(...show)) best = b;
      b.removeAttribute("aria-current");
    });
    if (best && !ids.includes("0")) best.setAttribute("aria-current", "true");
    if (best) {
      arc(Number(best.dataset.i));
    }
  }

  // ---------- Secciones en arco (computadora): los títulos giran sobre un arco junto a la foto ----------
  const arcNav = $("#c-arc");
  const arcItems = $$(".arc-item", arcNav);
  const arcPhotos = $$(".arc-preview img", arcNav);
  const arcList = $(".arc-list", arcNav);
  const ARC_STEP = 6.4; // grados entre títulos
  let arcActive = 0;
  function arc(idx) {
    arcActive = Math.max(0, Math.min(arcItems.length - 1, idx));
    const photo = arcItems[arcActive]?.dataset.photo;
    arcPhotos.forEach((img) => img.classList.toggle("on", img.dataset.photo === photo));
    if (!wide.matches) {
      arcMobile();
      return;
    }
    // Centro del círculo fuera del panel, a la derecha: el arco se abre hacia el libro
    const H = arcList.clientHeight;
    const R = Math.max(360, H * 0.85);
    const left = 12;
    const cx = left + R;
    const cy = H / 2;
    arcItems.forEach((b, i) => {
      const d = i - arcActive;
      // Un poco más de aire junto al título activo (es más grande)
      const deg = d * ARC_STEP + Math.sign(d) * ARC_STEP * 0.45;
      const rad = Math.PI - (deg * Math.PI) / 180; // los siguientes quedan abajo
      const x = cx + R * Math.cos(rad);
      const y = cy + R * Math.sin(rad);
      const far = Math.abs(d);
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(-deg).toFixed(2)}deg) translateY(-50%)`;
      b.style.opacity = far > 6 ? "0" : String(Math.max(0.18, 1 - far * 0.15));
      b.style.visibility = far > 6 ? "hidden" : "";
      b.tabIndex = far > 6 ? -1 : 0;
    });
  }
  // Celular: arco horizontal debajo del libro (el centro del círculo queda abajo, fuera de la vista)
  function arcMobile() {
    const W = arcList.clientWidth;
    const H = arcList.clientHeight;
    if (!W) return;
    const R = Math.max(W * 1.15, 380);
    const cx = W / 2;
    const cy = H * 0.58 + R;
    const step = (Math.min(W * 0.36, 150) / R) * (180 / Math.PI); // grados entre títulos (máx. 150 px de separación)
    arcItems.forEach((b, i) => {
      const d = i - arcActive;
      const deg = d * step + Math.sign(d) * step * 0.25;
      const rad = ((-90 + deg) * Math.PI) / 180;
      const x = cx + R * Math.cos(rad);
      const y = cy + R * Math.sin(rad);
      const far = Math.abs(d);
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${deg.toFixed(2)}deg)`;
      // En el celular solo caben la sección actual y sus vecinas
      b.style.opacity = far > 1 ? "0" : far ? "0.55" : "1";
      b.style.visibility = far > 1 ? "hidden" : "";
      b.tabIndex = far > 1 ? -1 : 0;
    });
  }
  // Deslizar el arco con el dedo cambia de sección
  let arcX = null;
  let arcMoved = false;
  arcList.addEventListener("pointerdown", (e) => {
    if (wide.matches) return;
    arcX = e.clientX;
    arcMoved = false;
  });
  arcList.addEventListener("pointerup", (e) => {
    if (arcX === null) return;
    const dx = e.clientX - arcX;
    arcX = null;
    if (Math.abs(dx) < 30) return;
    arcMoved = true;
    const i = Math.max(0, Math.min(arcItems.length - 1, arcActive + (dx < 0 ? 1 : -1) * (Math.abs(dx) > 140 ? 2 : 1)));
    if (i !== arcActive) go(pageOfItem(i));
  });
  arcList.addEventListener("pointercancel", () => (arcX = null));
  // Un deslizamiento no cuenta como toque en un título
  arcList.addEventListener("click", (e) => {
    if (arcMoved) {
      e.stopPropagation();
      e.preventDefault();
      arcMoved = false;
    }
  }, true);
  const pageOfItem = (i) => Number(arcItems[i].dataset.go);
  let wheelLock = 0;
  arcNav.addEventListener(
    "wheel",
    (e) => {
      if (!wide.matches) return;
      e.preventDefault();
      const now = Date.now();
      if (now < wheelLock || Math.abs(e.deltaY) < 4) return;
      wheelLock = now + 220;
      const i = Math.max(0, Math.min(arcItems.length - 1, arcActive + Math.sign(e.deltaY)));
      if (i !== arcActive) go(pageOfItem(i));
    },
    { passive: false },
  );
  arcNav.addEventListener("keydown", (e) => {
    if (!wide.matches || !e.target.closest(".arc-item")) return;
    const k = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(arcItems.length - 1, arcActive + k));
    go(pageOfItem(i));
    arcItems[i].focus({ preventScroll: true });
  });
  new ResizeObserver(() => arc(arcActive)).observe(arcList);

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

  // ---------- Ventanita: armar pizza o agregar platillo ----------
  const sheet = $("#c-sheet");
  const body = $("#c-sheet-body");
  const coverImg = $(".cover-pizza", book);
  const pieImg = coverImg
    ? `<img src="${coverImg.getAttribute("src") ?? coverImg.dataset.src ?? ""}" srcset="${coverImg.getAttribute("srcset") ?? coverImg.dataset.srcset ?? ""}" sizes="10rem" alt="" width="360" height="360" decoding="async">`
    : "";
  let mode = null; // "pizza" | "item"
  let pz = null; // estado de la pizza
  let qty = 1;
  let picking = false;
  let item = null;

  const qtyHTML = () => `<div class="qty pz-qty" role="group" aria-label="Cantidad">
      <button type="button" data-qty="-1" aria-label="Uno menos"${qty <= 1 ? " disabled" : ""}><svg class="icon icon-sm" aria-hidden="true"><use href="#i-minus"/></svg></button>
      <output aria-live="polite">${qty}</output>
      <button type="button" data-qty="1" aria-label="Uno más"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-plus"/></svg></button>
    </div>`;

  function itemHTML() {
    const head = `<h2 class="display" id="c-sheet-title">${esc(item.name)}</h2>${item.description ? `<p class="sheet-desc">${esc(item.description)}</p>` : ""}`;
    if (item.orderable === false) return `${head}<p class="sheet-note">Se sirve solo en sucursal.</p><button type="button" class="btn btn-outline" data-sheet-close>Cerrar</button>`;
    const v = item.variants.find((x) => x.id === item.sel);
    const opts =
      item.variants.length > 1
        ? `<fieldset class="sheet-opts"><legend class="sr-only">Elige una opción</legend>${item.variants
            .map(
              (o) => `<label class="sheet-opt"><input type="radio" name="opt" value="${o.id}"${o.id === item.sel ? " checked" : ""}>
          <span><b>${esc(o.label)}</b>${o.detail ? `<small>${esc(o.detail)}</small>` : ""}</span><strong>${formatPrice(o.price)}</strong></label>`,
            )
            .join("")}</fieldset>`
        : "";
    return `${head}${opts}<div class="pz-foot">${qtyHTML()}<button type="submit" class="btn btn-red btn-big">Agregar · <span aria-live="polite">${formatPrice(
      v.price * qty,
    )}</span></button></div>`;
  }

  const scroller = body.parentElement;
  function draw(active) {
    const html = mode === "pizza" ? pizzaSheetHTML(pz, { qty, picking, img: pieImg }) : itemHTML();
    const keep = scroller.scrollTop;
    rerender(body, `<form class="pz" novalidate>${html}</form>`, active);
    scroller.scrollTop = keep;
  }
  function openSheet() {
    draw();
    if (!sheet.open) sheet.showModal();
    scroller.scrollTop = 0;
  }
  function openPizza(flavorId, type) {
    mode = "pizza";
    qty = 1;
    picking = false;
    pz = { ...DEFAULT_PIZZA, type: type === "lena" ? "lena" : "normal", flavors: flavorId ? [flavorId] : [], extras: [] };
    openSheet();
  }
  function openItem(i) {
    mode = "item";
    qty = 1;
    item = { ...i, sel: i.variants[0].id };
    openSheet();
  }

  book.addEventListener("click", (e) => {
    if (swiped) return;
    const row = e.target.closest(".c-row");
    if (!row) return;
    if (row.dataset.item) openItem(ITEMS.get(row.dataset.item));
    else openPizza(row.dataset.flavor, row.dataset.type);
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-build]")) openPizza(null, "normal");
  });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-sheet-close]")) return sheet.close();
    const b = e.target.closest("button[type=button]");
    if (!b) return;
    if (b.dataset.qty) {
      qty = Math.max(1, Math.min(20, qty + Number(b.dataset.qty)));
      draw();
      $(`[data-qty="${b.dataset.qty}"]`, body)?.focus({ preventScroll: true });
    } else if ("more" in b.dataset) {
      picking = true;
      draw();
      $("#pz-list .pz-opt", body)?.focus({ preventScroll: true });
    } else if (b.dataset.add) {
      pz = updatePizza(pz, "add-flavor", b.dataset.add);
      picking = false;
      draw();
      $(".pz-flavors", body)?.scrollIntoView({ block: "nearest" });
      ($("[data-more]", body) ?? $("button[type=submit]", body))?.focus({ preventScroll: true });
    } else if (b.dataset.remove) {
      pz = updatePizza(pz, "remove-flavor", b.dataset.remove);
      draw();
    }
  });
  body.addEventListener("change", (e) => {
    const t = e.target;
    if (mode === "item") {
      if (t.name === "opt") item.sel = t.value;
      draw(t);
      return;
    }
    if (!["type", "size", "crust", "extra"].includes(t.name)) return;
    pz = updatePizza(pz, t.name, t.value, t.checked);
    if (t.name === "type") picking = false;
    draw(t);
  });
  body.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = mode === "pizza" ? addPizza(pz, qty) : addItem(item.id, item.sel, qty);
    if (ok) sheet.close();
  });

  // ---------- Buscador: salta a la página del platillo ----------
  const search = $("#c-search");
  const msg = $("#c-search-msg");
  const rows = $$(".c-row", book).map((r) => ({ r, text: normalize(r.textContent), page: pages.indexOf(r.closest(".c-page")) }));
  let tSearch;
  search?.addEventListener("input", () => {
    clearTimeout(tSearch);
    tSearch = setTimeout(() => {
      const term = normalize(search.value.trim());
      rows.forEach((x) => x.r.classList.toggle("hit", false));
      if (term.length < 2) return (msg.textContent = "");
      const found = rows.filter((x) => x.text.includes(term));
      if (!found.length) return (msg.textContent = `No encontramos “${search.value.trim()}” en la carta.`);
      go(found[0].page);
      found.forEach((x) => x.r.classList.toggle("hit", true));
      const where = [...new Set(found.map((x) => x.page + 1))];
      msg.textContent = `${found.length} ${found.length === 1 ? "resultado" : "resultados"} · página${where.length > 1 ? "s" : ""} ${where.join(", ")}`;
    }, 180);
  });

  apply();
  if (startBuild) openPizza(null, "normal");
}
