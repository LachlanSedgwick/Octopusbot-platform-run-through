/* Shared structured data (schema.org JSON-LD) helpers.
   Every URL is built from the site address (SITE_URL), so a domain move updates them all. */
import { SITE } from "../data/site";

export const abs = (path: string, site: URL) => new URL(path, site).href;
export const orgId = (site: URL) => abs("/#organization", site);
export const websiteId = (site: URL) => abs("/#website", site);

/* Site-wide graph, added to every page by BaseLayout. */
export const siteGraph = (site: URL) => [
  {
    "@type": "Organization",
    "@id": orgId(site),
    name: "Octopusbot",
    url: SITE.platformUrl,
    logo: abs("/icon-512.png", site),
    email: SITE.email,
    areaServed: "AU",
  },
  {
    "@type": "WebSite",
    "@id": websiteId(site),
    name: SITE.name,
    description: SITE.description,
    url: abs("/", site),
    inLanguage: "en-AU",
    publisher: { "@id": orgId(site) },
  },
];

/* Wording the written guide never uses (old contact, unsupported crops, frost colours, banned phrases).
   A video transcript containing any of these is left out of the search data.
   Keep in step with tools/checks/check-content.mjs and check_site.py. */
export const OFF_RULE = [/support@octopusbot/i, /tel:\+?\d/i, /summer (crops?|season)/i, /blue is safe/i, /\bour forecasts?\b/i, /\bour AI\b/i, /bureau/i, /\bBOM\b/, /water\s?nsw/i, /seven months/i, /Agworld/];

/* "2026-12-01" -> "1 December 2026" */
export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
