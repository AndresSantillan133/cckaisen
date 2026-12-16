import { defineConfig } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BRANCHES, SITE, mapsHref } from "./src/config/site";

/**
 * Escribe los datos estructurados (schema.org) en el HTML al compilar, para
 * que Google vea sucursales, teléfonos y horario sin ejecutar JavaScript.
 */
function structuredData(): Plugin {
  const pad = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const hours = {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: pad(SITE.hours.openMinute),
    closes: pad(SITE.hours.closeMinute),
  };
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}/og-cover.jpg`,
    logo: `${SITE.url}/favicon.png`,
    servesCuisine: ["Pizza", "Italiana", "Comida rápida"],
    priceRange: "$$",
    foundingDate: String(SITE.since),
    email: SITE.email,
    telephone: `+52 ${BRANCHES[0].phones[0]}`,
    hasMenu: `${SITE.url}/#menu`,
    acceptsReservations: false,
    department: BRANCHES.map((b) => ({
      "@type": "Restaurant",
      name: `${SITE.name} – ${b.name}`,
      telephone: b.phones.map((p) => `+52 ${p}`),
      hasMap: mapsHref(b),
      address: {
        "@type": "PostalAddress",
        streetAddress: b.address,
        addressLocality: "Uruapan",
        addressRegion: "Michoacán",
        addressCountry: "MX",
      },
      openingHoursSpecification: hours,
    })),
    openingHoursSpecification: hours,
  };
  return {
    name: "structured-data",
    transformIndexHtml: () => [
      { tag: "script", attrs: { type: "application/ld+json" }, children: JSON.stringify(data), injectTo: "head" },
    ],
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), structuredData()],
});
