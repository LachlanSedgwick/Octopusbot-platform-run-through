/* /llms.txt: a plain-text map of the guide for AI assistants (https://llmstxt.org).
   Built from the same content as the pages, so it stays in step with them. */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { products, videos, videoUrl, productUrl } from "../lib/content";
import { plain } from "../lib/text";
import { SITE } from "../data/site";

// FAQ answers quoted in full under "Key facts", in this order.
const KEY_FAQS = ["pricing", "per-hectare", "trial", "signup", "logins", "guaranteed", "who-forecasts", "data-ownership", "help"];

export const GET: APIRoute = async ({ site }) => {
  const u = (path: string) => new URL(path, site).href;
  const faq = await getCollection("faq");
  const prods = await products();
  const vids = await videos();

  const facts = KEY_FAQS.map((id) => {
    const f = faq.find((x) => x.id === id);
    if (!f) throw new Error(`llms.txt: FAQ "${id}" not found in src/content/faq.json`);
    return `- ${f.data.question} ${plain(f.data.answer)} ([more](${u(`/faq/#${id}`)}))`;
  });

  const productLines = prods.map((p) => {
    const pilot = p.id === "pasture-livestock" ? " In pilot: ask the team about access." : "";
    return `- [${p.data.title}](${u(productUrl(p.id))}): ${p.data.tagline}${pilot}`;
  });

  const videoSections = prods.map((p) => {
    const list = vids.filter((v) => v.data.product === p.id);
    return [`## ${p.data.title} videos`, "", ...list.map((v) => `- [${v.data.title}](${u(videoUrl(v))}): ${plain(v.data.description)}`)].join("\n");
  });

  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description} Run by Octopusbot, an Australian agtech company. Each video page has a written explainer and a full transcript.`,
    "",
    SITE.planningNote,
    "",
    `Grower support: ${SITE.email}. Free trial: ${SITE.trialUrl}. Platform: ${SITE.platformUrl}.`,
    "",
    "## Key facts",
    "",
    ...facts,
    "",
    "## Products",
    "",
    ...productLines,
    "",
    ...videoSections.flatMap((s) => [s, ""]),
    "## Reference",
    "",
    `- [Frequently asked questions](${u("/faq/")}): accounts, trials, pricing, weather forecasts, soil moisture, satellite imagery, yield data, privacy and getting help.`,
    `- [Glossary](${u("/glossary/")}): plain-English meanings of the terms used across the platform.`,
    `- [Worked example](${u("/worked-example/")}): a full yield review walked through on made-up demo data.`,
    `- [Getting help](${u("/help/")}): where to go when you're stuck and what to include in a support request.`,
    `- [All videos](${u("/videos/")}): every how-to video in one list.`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
