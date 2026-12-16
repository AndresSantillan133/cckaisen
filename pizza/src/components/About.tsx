import { SITE } from "../config/site";

const POINTS = [
  {
    title: "Nuestra masa",
    text: "La hacemos todos los días. Es una masa integral con ingredientes de la mejor calidad, y se nota en el sabor y la consistencia de cada bocado.",
  },
  {
    title: "Nuestra mezcla de quesos",
    text: "¿Para qué un solo queso si puedes tener la combinación perfecta? Todo lo gratinado lleva nuestra mezcla de gouda, cheddar, mozzarella y Oaxaca, con su toque mexicano.",
  },
  {
    title: "Horno de leña",
    text: "Además de las clásicas y especialidades, preparamos pizzas a la leña: Venecia, Mediterránea, Venutti, Alba y más.",
  },
];

export default function About() {
  return (
    <section id="nosotros" aria-labelledby="about-title" className="bg-cream text-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-red-deep">Desde {SITE.since}</p>
          <h2 id="about-title" className="mt-2 font-display text-4xl font-bold uppercase leading-none sm:text-5xl">
            Mucho más que una pizzería
          </h2>
          <p className="mt-4 max-w-lg text-ink/80">
            Somos una pizzería familiar de Uruapan. Además de pizza tenemos alitas, costillas, hamburguesas, pastas,
            ensaladas, café y postres, en sucursal o a domicilio.
          </p>
          <dl className="mt-8 space-y-6">
            {POINTS.map((p) => (
              <div key={p.title} className="border-l-4 border-red pl-4">
                <dt className="font-display text-xl font-bold uppercase">{p.title}</dt>
                <dd className="mt-1 text-ink/80">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <img
            src="/img/horno-lena.webp"
            alt="Pizza horneándose en el horno de leña"
            loading="lazy"
            width={566}
            height={677}
            className="row-span-2 h-full w-full rounded-2xl object-cover"
          />
          <img
            src="/img/restaurante.webp"
            alt="Fachada de una de nuestras sucursales"
            loading="lazy"
            width={675}
            height={400}
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <img
            src="/img/pasta-carbonara.webp"
            alt="Fetuccini a la carbonara"
            loading="lazy"
            width={700}
            height={719}
            className="aspect-[4/3] w-full rounded-2xl bg-ink object-contain p-2"
          />
        </div>
      </div>
    </section>
  );
}
