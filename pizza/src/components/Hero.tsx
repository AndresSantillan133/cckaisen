import { motion } from "framer-motion";
import { Bike, Clock, MessageCircle } from "lucide-react";
import { SITE, isOpenNow, whatsappHref } from "../config/site";

const YEARS = new Date().getFullYear() - SITE.since;

export default function Hero() {
  const open = isOpenNow();
  const years = YEARS;

  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* Manchas de color del menú impreso */}
      <svg aria-hidden className="pointer-events-none absolute -right-28 -top-16 size-[25rem] sm:size-[32rem] md:-right-24 md:-top-24 md:size-[44rem]" viewBox="0 0 200 200">
        <path
          fill="var(--color-yellow)"
          d="M44 18c22-14 60-18 86-6s52 30 58 58-4 60-26 82-58 36-88 30-56-26-64-56 12-94 34-108z"
        />
        <path
          fill="var(--color-red)"
          d="M52 26c20-12 54-14 78-4s46 28 50 54-6 54-26 72-52 30-78 24-48-24-54-50 10-84 30-96z"
        />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-10 sm:px-6 md:grid-cols-[1.05fr_1fr] md:pb-20 md:pt-16">
        <div className="order-2 md:order-1">
          <img
            src="/img/lettering.webp"
            alt="Irma & Giuseppe"
            width={600}
            height={114}
            className="mb-5 w-64 sm:w-80"
          />
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] sm:text-6xl lg:text-7xl">
            La mejor pizza
            <br />
            de <span className="text-yellow">Uruapan</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-cream/85">
            Clásicas, especialidades y a la leña, con masa hecha cada día y nuestra mezcla de cuatro quesos.{" "}
            {years} años llevándola directo a tu mesa.
          </p>

          <ul className="mt-6 flex flex-wrap gap-2 text-sm">
            <li className="flex items-center gap-2 rounded-full bg-ink-3 px-3 py-1.5">
              <span className={`size-2 rounded-full ${open ? "bg-green-400" : "bg-muted"}`} aria-hidden />
              <span className="font-semibold">{open ? "Abierto ahora" : "Cerrado ahora"}</span>
              <span className="text-cream/70">· 1 a 10 pm</span>
            </li>
            <li className="flex items-center gap-2 rounded-full bg-ink-3 px-3 py-1.5">
              <Bike className="size-4 text-yellow" aria-hidden /> Servicio a domicilio
            </li>
            <li className="flex items-center gap-2 rounded-full bg-ink-3 px-3 py-1.5">
              <Clock className="size-4 text-yellow" aria-hidden /> Desde {SITE.since}
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#menu"
              className="inline-flex h-12 items-center rounded-full bg-yellow px-7 font-display text-lg font-bold uppercase tracking-wide text-ink transition-transform hover:-translate-y-0.5"
            >
              Ver menú y pedir
            </a>
            <a
              href={whatsappHref("¡Hola! Quiero hacer un pedido 🍕")}
              target="_blank"
              rel="noopener"
              className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-cream/30 px-6 font-semibold transition-colors hover:border-cream"
            >
              <MessageCircle className="size-5" aria-hidden /> WhatsApp
            </a>
          </div>
        </div>

        <motion.div
          className="order-1 mx-auto w-72 sm:w-96 md:order-2 md:w-full md:max-w-lg"
          initial={{ rotate: -25, opacity: 0, scale: 0.9 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <img
            src="/img/pizza-pepperoni.webp"
            alt="Pizza de pepperoni con mezcla de quesos"
            width={669}
            height={669}
            fetchPriority="high"
            className="w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
          />
        </motion.div>
      </div>
    </section>
  );
}
