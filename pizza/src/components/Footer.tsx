import { Mail, MessageCircle } from "lucide-react";
import { PAYMENT_GROUPS, SITE, whatsappHref } from "../config/site";

const YEAR = new Date().getFullYear();

export default function Footer() {
  const social = Object.entries(SITE.social).filter(([, url]) => url);
  const labels: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", tripadvisor: "Tripadvisor" };

  return (
    <footer className="border-t border-line bg-ink-2 pb-28 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_2fr]">
        <div>
          <img src="/img/logo.webp" alt="" width={96} height={89} loading="lazy" className="h-20 w-auto" />
          <p className="mt-3 font-display text-2xl font-bold uppercase">{SITE.name}</p>
          <p className="text-cream/75">Pizzería en {SITE.city} desde {SITE.since}.</p>
          <ul className="mt-4 space-y-1">
            <li>
              <a href={whatsappHref("¡Hola!")} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 hover:text-yellow">
                <MessageCircle className="size-4 text-yellow" aria-hidden /> WhatsApp {SITE.whatsapp.display}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-flex min-h-11 items-center gap-2 hover:text-yellow">
                <Mail className="size-4 text-yellow" aria-hidden /> {SITE.email}
              </a>
            </li>
            {social.map(([key, url]) => (
              <li key={key}>
                <a href={url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center hover:text-yellow">
                  {labels[key] ?? key}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl font-bold uppercase text-yellow">Formas de pago</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2">
            {PAYMENT_GROUPS.map((g) => (
              <div key={g.title}>
                <dt className="font-semibold">{g.title}</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {g.items.map((i) => (
                    <span key={i} className="rounded-md bg-ink-3 px-2 py-1 text-sm text-cream/85">
                      {i}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 text-sm text-cream/60 sm:px-6">
        © {YEAR} {SITE.name}. Precios sujetos a cambio sin previo aviso.
      </p>
    </footer>
  );
}
