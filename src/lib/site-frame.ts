/* Glue between the guide and the shared Octopusbot site frame (src/lib/frame.mjs, copied unchanged from
   octopusbot-site/tools/frame.mjs). The frame always gets the page's path on the main site, which puts the
   guide under /farm/, in both the normal build and the /farm/ build. */
// @ts-ignore: plain JS module shared with the main site
import * as frame from "./frame.mjs";

export { frame };

/** The page's path on the main site: /farm + the path without this build's base. */
export function sitePath(url: URL): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  let p = url.pathname.slice(base.length) || "/";
  if (!p.endsWith("/") && !p.split("/").pop()!.includes(".")) p += "/";
  return "/farm" + p;
}

/** Hero breadcrumbs from the frame. The frame names only top-level sections, so the guide's own sections
    (farm-report and so on) get their names from the frame's own OctoFarm product bar list. */
export function farmCrumbs(url: URL, here: string): string {
  let html: string = frame.crumbs(sitePath(url), here);
  for (const [href, name] of frame.SUB.farm.links as [string, string][]) {
    const slug = href.replace(/^\/farm\//, "").replace(/\/$/, "");
    html = html.replace(`<a href="${href}">${slug}</a>`, `<a href="${href}">${name.replace(/&(?!amp;)/g, "&amp;")}</a>`);
  }
  return html;
}
