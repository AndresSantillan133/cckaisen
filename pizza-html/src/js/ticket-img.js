/* Foto del ticket (PNG) que se adjunta al mensaje de WhatsApp.
   Se dibuja en un <canvas> en el mismo celular: sin servicios externos.
   Productos y datos del cliente van en negritas. */
import { BRANCHES, SITE, formatPrice } from "./precios.js";

const W = 600; // ancho del ticket (px lógicos)
const PAD = 36;
const SCALE = 2; // nitidez
const MONO = '"Courier New", Courier, ui-monospace, monospace';
const INK = "#1d1d1f";
const SOFT = "#6b6b70";
const PAPER = "#fbf8f1";

const clean = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s{2,}/g, " ").trim();

/** Arma la lista de renglones del ticket (sin dibujar todavía). */
function rows(o) {
  const b = BRANCHES.find((x) => x.id === o.form.branchId);
  const delivery = o.form.fulfillment === "domicilio";
  const when = o.date.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short", timeZone: "America/Mexico_City" });
  const R = [];
  const text = (t, opt = {}) => R.push({ kind: "text", t, size: 22, ...opt });
  const kv = (k, v, opt = {}) => R.push({ kind: "kv", k, v, size: 22, ...opt });
  const rule = () => R.push({ kind: "rule" });
  const gap = (h = 8) => R.push({ kind: "gap", h });

  text("IRMA & GIUSEPPE", { size: 36, bold: true, align: "center" });
  text(`PIZZA · DESDE ${SITE.since}`, { align: "center", color: SOFT });
  if (b) {
    text(b.name, { align: "center" });
    text(b.address, { align: "center", color: SOFT, size: 20 });
    text(`Tel. ${b.phones[0]}`, { align: "center", color: SOFT, size: 20 });
  }
  rule();
  kv("FOLIO", o.folio, { bold: true });
  kv("FECHA", when);
  rule();
  text("PRODUCTOS", { bold: true, size: 20, color: SOFT });
  gap(4);
  for (const l of o.lines) {
    kv(`${l.quantity} × ${l.name}`, formatPrice(l.lineTotal), { bold: true, size: 24, keyBold: true });
    if (l.detail) text(l.detail, { size: 20, color: SOFT, indent: 28 });
    gap(6);
  }
  rule();
  kv("TOTAL", formatPrice(o.total), { bold: true, keyBold: true, size: 32 });
  if (delivery) text("Más costo de envío, si aplica", { size: 18, color: SOFT, align: "center" });
  rule();
  text("CLIENTE", { bold: true, size: 20, color: SOFT });
  gap(4);
  text(clean(o.form.name), { bold: true, size: 26 });
  text(`Tel. ${o.form.phone.replace(/\D/g, "")}`, { bold: true });
  const ENTREGA = { domicilio: "A DOMICILIO", recoger: "PASO A RECOGER", restaurante: "COMER EN EL RESTAURANTE" };
  text(`Entrega: ${ENTREGA[o.form.fulfillment] ?? ""}`, { bold: true });
  if (o.form.fulfillment === "restaurante" && clean(o.form.arrival)) text(`Llega a las ${clean(o.form.arrival)}`, { bold: true });
  if (delivery) {
    text(clean(o.form.address), { bold: true });
    if (clean(o.form.references)) text(`Ref.: ${clean(o.form.references)}`, { bold: true, size: 20 });
  }
  const cash = o.form.payment === "Efectivo" && clean(o.form.cashWith) ? ` (paga con ${clean(o.form.cashWith)})` : "";
  text(`Pago: ${o.form.payment}${cash}`, { bold: true });
  if (clean(o.form.notes)) text(`Indicaciones: ${clean(o.form.notes)}`, { bold: true, size: 20 });
  rule();
  text("¡GRACIAS POR TU PEDIDO!", { bold: true, align: "center", size: 24 });
  R.push({ kind: "bars" });
  text(o.folio, { align: "center", color: SOFT, size: 20 });
  return R;
}

const font = (r, bold) => `${bold ? "700" : "400"} ${r.size}px ${MONO}`;
const lineH = (r) => Math.round(r.size * 1.4);

// Parte un texto en renglones que quepan en el ancho
function wrap(ctx, t, max) {
  const words = String(t).split(" ");
  const out = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= max || !cur) cur = next;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/** Dibuja el ticket y regresa el <canvas>. */
export function ticketCanvas(o) {
  const R = rows(o);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const inner = W - PAD * 2;

  // 1) Medir: cada renglón ya partido según el ancho
  let h = PAD;
  for (const r of R) {
    if (r.kind === "text") {
      ctx.font = font(r, r.bold);
      r.lines = wrap(ctx, r.t, inner - (r.indent ?? 0));
      h += r.lines.length * lineH(r);
    } else if (r.kind === "kv") {
      ctx.font = font(r, r.bold);
      const vw = ctx.measureText(r.v).width;
      ctx.font = font(r, r.keyBold);
      r.lines = wrap(ctx, r.k, inner - vw - 16);
      h += r.lines.length * lineH(r);
    } else if (r.kind === "rule") h += 26;
    else if (r.kind === "gap") h += r.h;
    else if (r.kind === "bars") h += 76;
  }
  h += PAD + 14; // borde dentado

  canvas.width = W * SCALE;
  canvas.height = h * SCALE;
  ctx.scale(SCALE, SCALE);

  // 2) Papel con borde dentado abajo
  ctx.fillStyle = "#2a292f";
  ctx.fillRect(0, 0, W, h);
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, h - 14);
  const teeth = 30;
  for (let i = teeth; i >= 0; i--) ctx.lineTo((W / teeth) * i, h - (i % 2 ? 14 : 2));
  ctx.closePath();
  ctx.fill();

  // 3) Escribir
  let y = PAD;
  ctx.textBaseline = "top";
  for (const r of R) {
    if (r.kind === "text") {
      ctx.font = font(r, r.bold);
      ctx.fillStyle = r.color ?? INK;
      for (const l of r.lines) {
        const x = r.align === "center" ? (W - ctx.measureText(l).width) / 2 : PAD + (r.indent ?? 0);
        ctx.fillText(l, x, y + (lineH(r) - r.size) / 2);
        y += lineH(r);
      }
    } else if (r.kind === "kv") {
      ctx.fillStyle = INK;
      ctx.font = font(r, r.bold);
      ctx.fillText(r.v, W - PAD - ctx.measureText(r.v).width, y + (lineH(r) - r.size) / 2);
      ctx.font = font(r, r.keyBold);
      for (const l of r.lines) {
        ctx.fillText(l, PAD, y + (lineH(r) - r.size) / 2);
        y += lineH(r);
      }
    } else if (r.kind === "rule") {
      ctx.strokeStyle = "#a9a9ad";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PAD, y + 13);
      ctx.lineTo(W - PAD, y + 13);
      ctx.stroke();
      ctx.setLineDash([]);
      y += 26;
    } else if (r.kind === "gap") y += r.h;
    else if (r.kind === "bars") {
      ctx.fillStyle = INK;
      let x = PAD + 20;
      let k = 0;
      while (x < W - PAD - 20) {
        const bw = [2, 1, 3, 1, 2, 4, 1, 2][k++ % 8];
        ctx.fillRect(x, y + 14, bw * 2, 50);
        x += bw * 2 + [3, 2, 4, 2][k % 4];
      }
      y += 76;
    }
  }
  return canvas;
}

/** Ticket como archivo PNG (síncrono: así el menú de compartir abre en el mismo toque). */
export function ticketFile(o) {
  const url = ticketCanvas(o).toDataURL("image/png");
  const bin = atob(url.split(",")[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], `ticket-${o.folio}.png`, { type: "image/png" });
}

/** Descarga el archivo en el dispositivo. */
export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
