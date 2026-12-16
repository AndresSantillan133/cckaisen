/* Portada: al hacer scroll se separa una rebanada de la pizza, baja con la página
   y va cambiando de sabor. Solo usa transform/opacity (no mueve el diseño). */
import { $, $$ } from "./carrito.js";

// Rebanada de 45° (1/8 de pizza) apuntando hacia abajo a la derecha
const A1 = 30;
const A2 = 75;
const MID = ((A1 + A2) / 2) * (Math.PI / 180);
const pt = (deg, r = 75) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`;
};
const arc = (from, to, step = 15) => {
  const out = [];
  for (let d = from; d < to; d += step) out.push(pt(d));
  out.push(pt(to));
  return out;
};
// La rebanada es un poquito más ancha que el hueco para que no se vea una línea entre ambos
const SLICE_CLIP = `polygon(50% 50%, ${arc(A1 - 0.8, A2 + 0.8).join(", ")})`;
const REST_CLIP = `polygon(50% 50%, ${arc(A2, A1 + 360, 30).join(", ")})`;
// Centro visual de la rebanada, relativo a la pizza (0–1)
const CX = 0.5 + 0.3 * Math.cos(MID);
const CY = 0.5 + 0.3 * Math.sin(MID);

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function initSlice() {
  const pizza = $("#hero-pizza");
  const slice = $("#slice");
  if (!pizza || !slice || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const inner = $(".slice-inner", slice);
  const imgs = $$("img", inner);
  const label = $("#slice-label");
  inner.style.clipPath = SLICE_CLIP;
  $("img", pizza).style.clipPath = REST_CLIP;
  document.documentElement.classList.add("slice-on");

  let loaded = false;
  let current = -1;
  let frame = 0;
  let size = 0;

  function update() {
    frame = 0;
    const r = pizza.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const y = window.scrollY;
    const mobile = vw < 768;
    const W = r.width;
    if (W !== size) {
      size = W;
      slice.style.width = slice.style.height = `${W}px`;
    }

    // 1) Se separa un poco  2) viaja al costado  3) se queda acompañando el scroll
    const s1 = 90;
    const s2 = Math.max(s1 + 200, r.height + 140);
    const sep = clamp(y / s1);
    const travel = ease(clamp((y - s1) / (s2 - s1)));

    const homeX = r.left + CX * W + Math.cos(MID) * W * 0.07 * sep;
    const homeY = r.top + CY * W + Math.sin(MID) * W * 0.07 * sep;
    const target = mobile ? 62 : 96; // radio de la rebanada ya acomodada (px)
    const k = lerp(1, Math.min(1, target / (W / 2)), travel);
    const tx = mobile ? vw - target * 0.45 : vw - target * 0.8;
    const ty = vh * (mobile ? 0.6 : 0.52);
    const x = lerp(homeX, tx, travel);
    const yy = lerp(homeY, ty, travel);
    const docH = document.documentElement.scrollHeight - vh;
    const after = clamp((y - s2) / Math.max(1, docH - s2));
    const rot = lerp(0, -38, travel) + after * 160;
    const fadeOut = clamp((docH - y) / 160); // se despide al llegar al pie de página

    slice.style.transform = `translate(${(x - CX * W).toFixed(1)}px, ${(yy - CY * W).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${k.toFixed(3)})`;
    slice.style.transformOrigin = `${CX * 100}% ${CY * 100}%`;
    slice.style.opacity = fadeOut.toFixed(2);
    slice.classList.toggle("flying", travel > 0.02);

    if (!loaded && y > 0) {
      loaded = true;
      imgs.forEach((img) => img.dataset.src && (img.src = img.dataset.src));
    }

    // Cambio de sabor según el avance de la página
    const idx = travel < 0.98 ? 0 : Math.min(imgs.length - 1, Math.floor(after * imgs.length));
    if (idx !== current) {
      const first = current === -1;
      current = idx;
      imgs.forEach((img, i) => img.classList.toggle("on", i === idx));
      label.textContent = imgs[idx].dataset.flavor;
      if (!first) {
        slice.classList.remove("pop");
        void slice.offsetWidth; // reinicia la animación
        slice.classList.add("pop");
      }
    }
    label.style.transform = `translate(${vw - 16}px, ${(ty + target * 0.9).toFixed(1)}px) translateX(-100%)`;
    label.style.opacity = (travel > 0.98 ? fadeOut : 0).toFixed(2);
  }

  const request = () => (frame ||= requestAnimationFrame(update));
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  update();
}
