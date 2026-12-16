import { isPromoDay, isPromoSeason } from "../config/site";

export default function PromoBanner() {
  const today = isPromoDay();
  const season = isPromoSeason();
  const status = today
    ? "¡Hoy es miércoles de promoción!"
    : season
      ? "Todos los miércoles"
      : "Regresa el 1 de febrero";

  return (
    <section id="promo" aria-labelledby="promo-title" className="bg-red text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-sm font-medium uppercase tracking-[0.2em] text-white/90">{status}</p>
          <h2 id="promo-title" className="mt-1 font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
            Miércoles 2×1 en clásicas
          </h2>
          <p className="mt-3 max-w-xl text-white/90">
            Hawaiana, Romana, Vegetariana, Mexicana o Pepperoni. Válido del 1 de febrero al 30 de noviembre; no aplica
            con borde de queso ni días festivos.
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          {[
            ["2 medianas", "$350"],
            ["2 grandes", "$400"],
          ].map(([label, price]) => (
            <div key={label} className="grid size-32 place-content-center rounded-full bg-cream text-center text-ink sm:size-36">
              <span className="font-display text-sm font-medium uppercase">{label}</span>
              <span className="font-display text-4xl font-bold text-red-deep">{price}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
