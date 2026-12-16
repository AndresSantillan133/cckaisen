import { MapPin, Phone } from "lucide-react";
import { BRANCHES, SITE, mapsHref, telHref } from "../config/site";

export default function Branches() {
  return (
    <section id="sucursales" aria-labelledby="branches-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
      <h2 id="branches-title" className="tape inline-block bg-red px-6 py-2 font-display text-4xl font-bold uppercase text-cream sm:text-5xl">
        Sucursales
      </h2>
      <p className="mt-3 text-cream/80">
        {SITE.hours.label}. Llama a la que te quede más cerca: todas tienen servicio a domicilio.
      </p>

      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {BRANCHES.map((b) => (
          <li key={b.id} className="flex flex-col rounded-2xl bg-ink-2 p-5">
            {b.main && (
              <span className="mb-2 w-fit rounded-full bg-yellow px-2.5 py-0.5 text-xs font-bold uppercase text-ink">Matriz</span>
            )}
            <h3 className="font-display text-2xl font-bold uppercase">{b.name}</h3>
            <p className="mt-2 text-cream/90">{b.address}</p>
            <p className="text-sm text-cream/70">{b.reference}</p>

            <ul className="mt-4 space-y-1" aria-label={`Teléfonos de ${b.name}`}>
              {b.phones.map((p) => (
                <li key={p}>
                  <a href={telHref(p)} className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-yellow">
                    <Phone className="size-4 text-yellow" aria-hidden /> {p}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex gap-2 pt-4">
              <a
                href={telHref(b.phones[0])}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-red font-semibold text-white hover:bg-red-deep"
              >
                <Phone className="size-4" aria-hidden /> Llamar
              </a>
              <a
                href={mapsHref(b)}
                target="_blank"
                rel="noopener"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border-2 border-cream/30 font-semibold hover:border-cream"
              >
                <MapPin className="size-4" aria-hidden /> Cómo llegar
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
