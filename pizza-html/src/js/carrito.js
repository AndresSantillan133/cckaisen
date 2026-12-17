/* Carrito, panel del pedido y envío por WhatsApp. Es igual en todas las páginas. */
import {
  SITE, BRANCHES, ITEMS, getVariant, pizzaQuote, promoQuote, isPromoDay, formatPrice, whatsappHref, branchWhatsapp, prettyWhatsapp,
} from "./precios.js";
import { ticketFile, downloadFile } from "./ticket-img.js";
import { esc, icon } from "./vistas.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const CART_KEY = "ig-pizza-cart-v2";
const MAX_QTY = 20;

/* Una línea del carrito guarda solo lo que se eligió; el precio se calcula siempre desde precios.js.
   { kind: "item", itemId, variantId, quantity }
   { kind: "pizza", cfg: {type,size,flavors,crust,extras}, quantity }
   { kind: "promo", cfg: {size,flavors,extras,extraOn}, quantity } */
const keyOf = (l) => (l.kind === "item" ? `item:${l.itemId}:${l.variantId}` : `${l.kind}:${JSON.stringify(l.cfg)}`);

// Normaliza la configuración para que dos pizzas iguales se junten en una línea
export function cleanPizza(cfg) {
  const lena = cfg.type === "lena";
  return {
    type: lena ? "lena" : "normal",
    size: cfg.size,
    flavors: [...cfg.flavors],
    crust: !lena && !!cfg.crust,
    extras: lena ? [] : [...cfg.extras].sort(),
  };
}
export function cleanPromo(cfg) {
  const extras = [...cfg.extras].sort();
  return { size: cfg.size, flavors: [...cfg.flavors], extras, extraOn: extras.length ? (cfg.extraOn === 1 ? 1 : 0) : 0 };
}

export function describe(l) {
  if (l.kind === "item") {
    const item = ITEMS.get(l.itemId);
    const v = getVariant(l.itemId, l.variantId);
    if (!item || !v || item.orderable === false) return null;
    const showVariant = item.variants.length > 1 || v.label !== "Orden";
    return { name: item.name, detail: showVariant ? v.label : "", unitPrice: v.price, dineInOnly: false };
  }
  if (l.kind === "pizza") {
    const q = pizzaQuote(l.cfg);
    return q.ok ? { name: q.label, detail: q.detail, unitPrice: q.total, dineInOnly: !!q.size.dineInOnly } : null;
  }
  if (l.kind === "promo") {
    const q = promoQuote(l.cfg);
    return q.ok && isPromoDay() ? { name: q.label, detail: q.detail, unitPrice: q.total, dineInOnly: false, promo: true } : null;
  }
  return null;
}

let cart = loadCart();

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) ?? "null");
    if (!parsed || !Array.isArray(parsed.lines)) return [];
    // Se descartan platillos que ya no existen y promociones fuera de día
    return parsed.lines
      .filter((l) => l && Number.isInteger(l.quantity) && l.quantity > 0 && describe(l))
      .map((l) => ({ ...l, quantity: Math.min(l.quantity, MAX_QTY), key: keyOf(l) }));
  } catch {
    return [];
  }
}
function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify({ lines: cart.map(({ key, ...l }) => l) }));
  } catch {
    /* modo privado: el carrito sigue en memoria */
  }
}

export const cartDetails = () =>
  cart.map((l) => {
    const d = describe(l);
    return { ...l, ...d, lineTotal: d.unitPrice * l.quantity };
  });
const cartCount = () => cart.reduce((s, l) => s + l.quantity, 0);
const cartTotal = () => cartDetails().reduce((s, l) => s + l.lineTotal, 0);
const hasDineInOnly = () => cartDetails().some((l) => l.dineInOnly);

export function addLine(line, qty = 1) {
  const n = Math.max(1, Math.min(Math.floor(qty) || 1, MAX_QTY));
  const l = { ...line, key: keyOf(line) };
  const d = describe(l);
  if (!d) return false;
  const found = cart.find((x) => x.key === l.key);
  if (found) found.quantity = Math.min(found.quantity + n, MAX_QTY);
  else cart.push({ ...l, quantity: n });
  saveCart();
  updateCartUI();
  showToast(`Agregado: ${n > 1 ? n + " × " : ""}${d.name}`);
  return true;
}
export const addItem = (itemId, variantId, qty) => addLine({ kind: "item", itemId, variantId }, qty);
export const addPizza = (cfg, qty) => addLine({ kind: "pizza", cfg: cleanPizza(cfg) }, qty);
export const addPromo = (cfg) => addLine({ kind: "promo", cfg: cleanPromo(cfg) });

function setQuantity(key, qty) {
  const q = Math.max(0, Math.min(qty, MAX_QTY));
  cart = q === 0 ? cart.filter((l) => l.key !== key) : cart.map((l) => (l.key === key ? { ...l, quantity: q } : l));
  saveCart();
  updateCartUI();
}

let toastTimer = 0;
function showToast(text) {
  if (drawerOpen) return;
  const t = $("#toast");
  t.innerHTML = `${icon("check", "icon icon-sm")} ${esc(text)}`;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}

function updateCartUI() {
  const count = cartCount();
  const badge = $("#cart-count");
  badge.hidden = count === 0;
  badge.textContent = count;
  $("#open-cart").setAttribute("aria-label", count ? `Ver pedido, ${count} ${count === 1 ? "platillo" : "platillos"}` : "Ver pedido");
  const showBar = count > 0 && !drawerOpen;
  $("#cart-bar").classList.toggle("show", showBar);
  document.body.classList.toggle("has-cart", count > 0);
  $("#cart-bar-count").textContent = `Ver pedido · ${count}`;
  $("#cart-bar-total").textContent = formatPrice(cartTotal());
  if (drawerOpen) renderDrawer();
}

/* ---------- Panel del pedido ---------- */
let drawerOpen = false;
let step = "cart"; // "cart" | "checkout" | "sent"
let lastFocus = null;
let sentUrl = "";
let lastOrder = null; // datos del ticket del último pedido enviado

function openDrawer() {
  drawerOpen = true;
  step = "cart";
  lastFocus = document.activeElement;
  $("#drawer").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  $("#drawer").removeAttribute("inert");
  document.body.classList.add("locked");
  $("#toast").classList.remove("show");
  renderDrawer();
  updateCartUI();
  $("#drawer-panel").focus();
}
function closeDrawer() {
  drawerOpen = false;
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  $("#drawer").setAttribute("inert", "");
  document.body.classList.remove("locked");
  updateCartUI();
  lastFocus?.focus();
}

function renderDrawer() {
  if (!cart.length && step !== "sent") step = "cart";
  $("#drawer-title").textContent = step === "checkout" ? "Datos de entrega" : "Mi pedido";
  $("#drawer-back").hidden = step !== "checkout";
  const body = $("#drawer-body");

  if (step === "sent") {
    renderSent(body);
    return;
  }

  if (!cart.length) {
    body.innerHTML = `<div class="center-state">
      ${icon("bag", "icon big-icon")}
      <p>Tu pedido está vacío.</p>
      <a href="${document.body.dataset.root}menu/" class="btn btn-yellow">Ver el menú</a>
    </div>`;
    return;
  }

  if (step === "cart") {
    const lines = cartDetails();
    const count = cartCount();
    body.innerHTML = `<ul class="lines">${lines
      .map(
        (l) => `<li class="line">
        <div class="line-info"><b>${esc(l.name)}</b>${l.detail ? `<small>${esc(l.detail)}</small>` : ""}<small>${formatPrice(l.unitPrice)} c/u</small>${
          l.dineInOnly ? `<span class="line-tag">Solo en restaurante</span>` : ""
        }</div>
        <div class="qty">
          <button type="button" class="icon-btn" data-qty="-1" data-key="${esc(l.key)}" aria-label="${
            l.quantity === 1 ? `Quitar ${esc(l.name)}` : `Una menos de ${esc(l.name)}`
          }">${icon("minus", "icon icon-sm")}</button>
          <span>${l.quantity}</span>
          <button type="button" class="icon-btn" data-qty="1" data-key="${esc(l.key)}" aria-label="Una más de ${esc(l.name)}">${icon("plus", "icon icon-sm")}</button>
        </div>
        <span class="line-total">${formatPrice(l.lineTotal)}</span>
      </li>`,
      )
      .join("")}</ul>
      <div class="drawer-foot">
        <div class="total-row"><span>Total · ${count} ${count === 1 ? "platillo" : "platillos"}</span><strong>${formatPrice(cartTotal())}</strong></div>
        <p class="fine">El envío a domicilio se confirma por WhatsApp.</p>
        <button type="button" class="btn btn-red btn-big" id="to-checkout">Continuar</button>
      </div>`;
    $("#to-checkout").onclick = () => {
      step = "checkout";
      renderDrawer();
      $("#drawer-panel").focus();
    };
    return;
  }
  renderCheckout(body);
}

/* ---------- Formulario y mensaje de WhatsApp ---------- */
const CUSTOMER_KEY = "ig-pizza-customer-v1";
const EMPTY_FORM = {
  name: "", phone: "", branchId: BRANCHES[0].id, fulfillment: "domicilio",
  address: "", references: "", arrival: "", payment: "Efectivo", cashWith: "", notes: "",
};
function loadCustomer() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "null");
    // Se recuerdan solo los datos de contacto, nunca las indicaciones
    return saved ? { ...EMPTY_FORM, ...saved, notes: "", cashWith: "", arrival: "" } : { ...EMPTY_FORM };
  } catch {
    return { ...EMPTY_FORM };
  }
}
let form = loadCustomer();
function saveCustomer() {
  const { name, phone, branchId, fulfillment, address, references, payment } = form;
  try {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, branchId, fulfillment, address, references, payment }));
  } catch {
    /* sin almacenamiento */
  }
}

// Quita caracteres de control y espacios sobrantes
// eslint-disable-next-line no-control-regex
const clean = (v) => v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s{2,}/g, " ").trim();

// Formas de entrega
export const FULFILLMENT = { domicilio: "A domicilio", recoger: "Paso a recoger", restaurante: "Comer en el restaurante" };

export function validate(f, dineInOnly = hasDineInOnly()) {
  const e = {};
  if (!FULFILLMENT[f.fulfillment]) e.fulfillment = "Elige cómo quieres tu pedido.";
  else if (f.fulfillment !== "restaurante" && dineInOnly) e.fulfillment = "La pizza chica es solo para comer en el restaurante. Elige “Comer en el restaurante” o quítala de tu pedido.";
  if (clean(f.name).length < 2) e.name = "Escribe tu nombre.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) e.phone = "Escribe un teléfono de 10 dígitos.";
  if (!BRANCHES.some((b) => b.id === f.branchId)) e.branchId = "Elige una sucursal.";
  if (f.fulfillment === "domicilio" && clean(f.address).length < 8) e.address = "Escribe calle, número y colonia.";
  if (f.fulfillment === "domicilio" && f.payment !== "Efectivo") e.payment = "A domicilio solo se acepta efectivo.";
  return e;
}

// Folio corto IG-MMDD-XXXX (sin servidor no hay contador; el sufijo aleatorio evita repetidos)
function orderNumber(date = new Date()) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `${SITE.shortCode}-${md}-${suffix}`;
}

// En WhatsApp, *texto* sale en negritas. Se quitan los símbolos de formato que escriba el cliente.
const bold = (t) => {
  const v = String(t ?? "").replace(/[*_~`]/g, "").trim();
  return v ? `*${v}*` : "";
};

export function buildOrderMessage(folio, lines, total, f) {
  const branch = BRANCHES.find((b) => b.id === f.branchId);
  const out = ["¡Hola! Quiero hacer un pedido 🍕", `Folio: ${folio}`, "", "*PRODUCTOS*"];
  for (const l of lines) out.push(`• ${bold(`${l.quantity} × ${l.name}${l.detail ? ` (${l.detail})` : ""}`)} — ${formatPrice(l.lineTotal)}`);
  out.push("", `Total: ${bold(formatPrice(total))}`);
  if (f.fulfillment === "domicilio") out.push("(Más costo de envío, si aplica)");
  out.push("", "*CLIENTE*");
  out.push(`Nombre: ${bold(clean(f.name))}`, `Teléfono: ${bold(f.phone.replace(/\D/g, ""))}`);
  out.push(`Entrega: ${bold((FULFILLMENT[f.fulfillment] ?? "").toLowerCase())}`);
  if (f.fulfillment === "restaurante" && clean(f.arrival ?? "")) out.push(`Llego a las: ${bold(clean(f.arrival))}`);
  if (f.fulfillment === "domicilio") {
    out.push(`Dirección: ${bold(clean(f.address))}`);
    if (clean(f.references)) out.push(`Referencias: ${bold(clean(f.references))}`);
  }
  const cash = f.payment === "Efectivo" && clean(f.cashWith) ? ` (pago con ${clean(f.cashWith)})` : "";
  out.push(`Pago: ${bold(f.payment + cash)}`);
  if (clean(f.notes)) out.push(`Indicaciones: ${bold(clean(f.notes))}`);
  out.push("", `Sucursal: ${branch?.name ?? ""}`);
  return out.join("\n");
}

// Ticket del pedido: sale de una impresora térmica y se puede arrancar (jalándolo hacia abajo o con el botón)
function ticketHTML(o) {
  const b = BRANCHES.find((x) => x.id === o.form.branchId);
  const when = o.date.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short", timeZone: "America/Mexico_City" });
  const delivery = o.form.fulfillment === "domicilio";
  return `<div class="tk-head">
      <p class="tk-brand">IRMA &amp; GIUSEPPE</p>
      <p>PIZZA · DESDE ${SITE.since}</p>
      ${b ? `<p>${esc(b.name)}</p><p>${esc(b.address)}</p><p>Tel. ${esc(b.phones[0])}</p>` : ""}
    </div>
    <p class="tk-rule"></p>
    <p class="tk-row"><span>FOLIO</span><b>${esc(o.folio)}</b></p>
    <p class="tk-row"><span>FECHA</span><span>${esc(when)}</span></p>
    <p class="tk-row"><span>CLIENTE</span><b>${esc(clean(o.form.name))}</b></p>
    <p class="tk-row"><span>TELÉFONO</span><b>${esc(o.form.phone.replace(/\D/g, ""))}</b></p>
    <p class="tk-rule"></p>
    <ul class="tk-lines">${o.lines
      .map(
        (l) => `<li><p class="tk-row"><b>${l.quantity} × ${esc(l.name)}</b><b>${formatPrice(l.lineTotal)}</b></p>${
          l.detail ? `<small>${esc(l.detail)}</small>` : ""
        }</li>`,
      )
      .join("")}</ul>
    <p class="tk-rule"></p>
    <p class="tk-row tk-total"><span>TOTAL</span><b>${formatPrice(o.total)}</b></p>
    ${delivery ? `<p class="tk-small">Más costo de envío, si aplica</p>` : ""}
    <p class="tk-rule"></p>
    <p class="tk-row"><span>ENTREGA</span><b>${esc(FULFILLMENT[o.form.fulfillment] ?? "")}</b></p>
    ${o.form.fulfillment === "restaurante" && clean(o.form.arrival ?? "") ? `<p class="tk-row"><span>LLEGA</span><b>${esc(clean(o.form.arrival))}</b></p>` : ""}
    <p class="tk-row"><span>PAGO</span><b>${esc(o.form.payment)}</b></p>
    ${delivery ? `<p class="tk-addr"><b>${esc(clean(o.form.address))}</b></p>` : ""}
    <p class="tk-rule"></p>
    <p class="tk-thanks">¡GRACIAS POR TU PEDIDO!</p>
    <p class="tk-small">Confirma en WhatsApp para que lo preparemos.</p>
    <div class="tk-bars" aria-hidden="true"></div>
    <p class="tk-small">${esc(o.folio)}</p>`;
}

function renderSent(body) {
  const o = lastOrder;
  body.innerHTML = `<div class="sent">
    ${
      o
        ? `<div class="printer" id="printer">
        <div class="printer-body" aria-hidden="true"><span class="printer-led"></span><span class="printer-slot"></span></div>
        <div class="paper-window"><article class="paper" id="ticket" aria-label="Ticket del pedido ${esc(o.folio)}">${ticketHTML(o)}<p class="tk-tear" aria-hidden="true"></p></article></div>
      </div>
      <div class="sent-actions">
        <button type="button" class="btn btn-outline" id="tear">Arrancar ticket</button>
        <button type="button" class="btn btn-outline" id="print-ticket" hidden>Imprimir o guardar en PDF</button>
      </div>`
        : ""
    }
    <p class="display title">Envía tu pedido por WhatsApp</p>
    ${
      o?.shared
        ? `<p class="text-soft">Elige <strong>WhatsApp</strong> y el chat de <strong>Irma &amp; Giuseppe</strong>: la foto del ticket y tu pedido ya van adjuntos. Solo toca <strong>Enviar</strong>.</p>`
        : `<p class="text-soft">Se abrió el chat de la sucursal con tu pedido${o?.file ? " y se descargó la foto del ticket" : ""}. Toca <strong>Enviar</strong> y te confirmamos el tiempo de entrega.</p>`
    }
    <div class="sent-actions">
      ${o?.file && o.shared ? `<button type="button" class="btn btn-green" id="share-ticket">${icon("chat")} Compartir la foto otra vez</button>` : ""}
      ${o?.file ? `<button type="button" class="btn btn-outline" id="save-ticket">Guardar la foto del ticket</button>` : ""}
    </div>
    <a href="${esc(sentUrl)}" target="_blank" rel="noopener" class="link">${o?.shared ? "Abrir el chat de la sucursal (solo texto)" : "¿No se abrió? Ábrelo aquí"}</a>
    <button type="button" class="btn btn-outline" id="done">Listo, vaciar mi pedido</button>
  </div>`;
  $("#done").onclick = () => {
    cart = [];
    saveCart();
    closeDrawer();
  };
  if (!o) return;
  $("#share-ticket")?.addEventListener("click", () => navigator.share({ files: [o.file], text: o.message, title: `Pedido ${o.folio}` }).catch(() => {}));
  $("#save-ticket")?.addEventListener("click", () => downloadFile(o.file));
  const printer = $("#printer");
  const paper = $("#ticket");
  const tear = () => {
    if (printer.classList.contains("torn")) return;
    printer.classList.add("torn");
    $("#tear").hidden = true;
    $("#print-ticket").hidden = false;
  };
  $("#tear").onclick = tear;
  $("#print-ticket").onclick = () => window.print();
  // Jalar el papel hacia abajo para arrancarlo
  let startY = null;
  paper.addEventListener("pointerdown", (e) => {
    if (printer.classList.contains("torn")) return;
    startY = e.clientY;
    paper.setPointerCapture(e.pointerId);
  });
  paper.addEventListener("pointermove", (e) => {
    if (startY === null) return;
    const dy = Math.max(0, Math.min(80, e.clientY - startY));
    paper.style.setProperty("--pull", `${dy}px`);
  });
  const release = (e) => {
    if (startY === null) return;
    const dy = e.clientY - startY;
    startY = null;
    paper.style.removeProperty("--pull");
    if (dy > 50) tear();
  };
  paper.addEventListener("pointerup", release);
  paper.addEventListener("pointercancel", release);
}

function branchHint(id) {
  const w = branchWhatsapp(id);
  return `<p class="hint branch-wa" id="f-branch-wa" aria-live="polite">${
    w.own
      ? `Tu pedido se enviará al WhatsApp de ${esc(w.branch.name)}: <b>${prettyWhatsapp(w.number)}</b>`
      : `Tu pedido se enviará al WhatsApp de la matriz (<b>${prettyWhatsapp(w.number)}</b>), que lo pasa a ${esc(w.branch?.name ?? "la sucursal")}.`
  }</p>`;
}

function field(key, label, attrs = "", errors = {}) {
  const err = errors[key];
  return `<div>
    <label class="field-label" for="f-${key}">${label}</label>
    <input class="input" id="f-${key}" name="${key}" value="${esc(form[key])}" ${attrs}${
      err ? ` aria-invalid="true" aria-describedby="f-${key}-error"` : ""
    }>
    ${err ? `<p class="error" id="f-${key}-error">${err}</p>` : ""}
  </div>`;
}

function renderCheckout(body, errors = {}) {
  const radio = (name, value, label, cls = "") =>
    `<label class="choice ${cls}"><input type="radio" name="${name}" value="${value}"${form[name] === value ? " checked" : ""}>${label}</label>`;
  const delivery = form.fulfillment === "domicilio";
  const dineIn = form.fulfillment === "restaurante";
  const blocked = !dineIn && hasDineInOnly();
  // A domicilio solo se acepta efectivo
  if (delivery && form.payment !== "Efectivo") form.payment = "Efectivo";
  const payRadio = (p) =>
    delivery && p !== "Efectivo"
      ? `<label class="choice small is-off"><input type="radio" name="payment" value="${p}" disabled>${p}</label>`
      : radio("payment", p, p, "small");

  body.innerHTML = `<form class="form" id="order-form" novalidate>
    <div class="form-fields">
      <fieldset><legend>¿Cómo lo quieres?</legend>
        <div class="choices three fulfill">${Object.entries(FULFILLMENT).map(([v, l]) => radio("fulfillment", v, l)).join("")}</div>
        ${blocked ? `<p class="alert" id="f-fulfillment-error" role="alert">${icon("bag", "icon icon-sm")} La pizza chica es solo para comer en el restaurante. Elige “Comer en el restaurante” o quítala de tu pedido.</p>` : ""}
        ${dineIn ? `<p class="hint">Adelanta tu pedido: lo empezamos a preparar para cuando llegues.</p>` : ""}
      </fieldset>
      <div>
        <label class="field-label" for="f-branchId">Sucursal</label>
        <select class="input" id="f-branchId" name="branchId">${BRANCHES.map(
          (b) => `<option value="${b.id}"${form.branchId === b.id ? " selected" : ""}>${esc(b.name)} — ${esc(b.address)}</option>`,
        ).join("")}</select>${branchHint(form.branchId)}
      </div>
      ${field("name", "Nombre", 'autocomplete="name"', errors)}
      ${field("phone", "Teléfono", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="452 123 4567"', errors)}
      ${dineIn ? field("arrival", "¿A qué hora llegas? (opcional)", 'type="time"') : ""}
      ${
        delivery
          ? field("address", "Dirección", 'autocomplete="street-address" placeholder="Calle, número y colonia"', errors) +
            field("references", "Referencias (opcional)", 'placeholder="Portón negro, frente a la tienda…"')
          : ""
      }
      <fieldset><legend>Forma de pago</legend>
        <div class="choices three">${["Efectivo", "Tarjeta", "Transferencia"].map(payRadio).join("")}</div>
        ${delivery ? `<p class="hint pay-note">${icon("bag", "icon icon-sm")} A domicilio solo se acepta efectivo. Tarjeta y transferencia, al pasar a recoger.</p>` : ""}
      </fieldset>
      ${form.payment === "Efectivo" ? field("cashWith", "¿Con cuánto pagas? (opcional)", 'inputmode="numeric" placeholder="Ej. $500, para llevarte cambio"') : ""}
      <div>
        <label class="field-label" for="f-notes">Indicaciones (opcional)</label>
        <textarea class="input" id="f-notes" name="notes" rows="3" placeholder="Salsa de las alitas, sin cebolla, cubiertos…">${esc(form.notes)}</textarea>
      </div>
    </div>
    <div class="drawer-foot">
      <div class="total-row"><span>Total</span><strong>${formatPrice(cartTotal())}</strong></div>
      <button type="submit" class="btn btn-green btn-big"${blocked ? " disabled" : ""}>${icon("chat")} Enviar por WhatsApp</button>
    </div>
  </form>`;

  const f = $("#order-form");
  f.addEventListener("input", (e) => {
    const { name, value } = e.target;
    if (!(name in form)) return;
    form[name] = value;
    saveCustomer();
    // Al cambiar entrega o pago se muestran u ocultan campos
    if (e.target.type === "radio") {
      const scroll = $(".form-fields").scrollTop;
      renderCheckout(body);
      $(".form-fields").scrollTop = scroll;
      $(`input[name="${name}"]:checked`)?.focus();
    } else if (e.target.getAttribute("aria-invalid")) {
      e.target.removeAttribute("aria-invalid");
      $(`#f-${name}-error`)?.remove();
    }
  });
  f.addEventListener("change", (e) => {
    if (e.target.name === "branchId") {
      form.branchId = e.target.value;
      saveCustomer();
      const hint = $("#f-branch-wa");
      if (hint) hint.outerHTML = branchHint(form.branchId);
    }
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    // Si una promoción dejó de valer (ya no es miércoles), se quita antes de enviar
    const before = cart.length;
    cart = cart.filter((l) => describe(l));
    if (cart.length !== before) {
      saveCart();
      step = "cart";
      updateCartUI();
      return;
    }
    const errs = validate(form);
    const first = Object.keys(errs)[0];
    if (first) {
      renderCheckout(body, errs);
      (first === "fulfillment" ? $('input[name="fulfillment"]:checked') : $(`#f-${first}`))?.focus();
      return;
    }
    // El pedido va al WhatsApp de la sucursal elegida
    lastOrder = { folio: orderNumber(), lines: cartDetails(), total: cartTotal(), form: { ...form }, date: new Date() };
    const message = buildOrderMessage(lastOrder.folio, lastOrder.lines, lastOrder.total, form);
    sentUrl = whatsappHref(message, branchWhatsapp(form.branchId).number);
    lastOrder.message = message;
    lastOrder.shared = false;
    try {
      lastOrder.file = ticketFile(lastOrder);
    } catch {
      lastOrder.file = null;
    }
    // Celular: se abre el menú de compartir con la foto del ticket ya adjunta y el pedido como texto.
    // Se llama en el mismo toque (sin esperas) para que el navegador lo permita.
    if (lastOrder.file && navigator.canShare?.({ files: [lastOrder.file] })) {
      lastOrder.shared = true;
      navigator.share({ files: [lastOrder.file], text: message, title: `Pedido ${lastOrder.folio}` }).catch(() => {});
    } else {
      // Computadora: se descarga la foto y se abre directo el chat de la sucursal con el pedido
      if (lastOrder.file) downloadFile(lastOrder.file);
      window.open(sentUrl, "_blank", "noopener");
    }
    step = "sent";
    renderDrawer();
  });
}

export function initCart() {
  $("#open-cart").addEventListener("click", openDrawer);
  $("#cart-bar-btn").addEventListener("click", openDrawer);
  $$("[data-close]").forEach((el) => el.addEventListener("click", closeDrawer));
  $("#drawer-back").addEventListener("click", () => {
    step = "cart";
    renderDrawer();
  });
  $("#drawer-body").addEventListener("click", (e) => {
    const b = e.target.closest("[data-qty]");
    if (!b) return;
    const line = cart.find((l) => l.key === b.dataset.key);
    if (!line) return;
    setQuantity(line.key, line.quantity + Number(b.dataset.qty));
    // Tras redibujar, el foco vuelve al mismo botón (o al panel si se quitó)
    const again = $$(`[data-qty="${b.dataset.qty}"]`, $("#drawer-body")).find((x) => x.dataset.key === line.key);
    (again ?? $("#drawer-panel")).focus();
  });
  // Escape cierra; Tab no sale del panel
  document.addEventListener("keydown", (e) => {
    if (!drawerOpen) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      const focusables = $$("button:not([disabled]), a[href], input, select, textarea", $("#drawer-panel")).filter((el) => !el.hidden && el.offsetParent);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $("#drawer-panel"))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  // Otra pestaña cambió el pedido
  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) {
      cart = loadCart();
      updateCartUI();
    }
  });
  updateCartUI();
}
