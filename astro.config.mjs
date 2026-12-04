// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// The live address. Change SITE_URL in Cloudflare Pages (or here) once a custom domain is set up.
const site = process.env.SITE_URL || "https://octopusbot-grower-guide.pages.dev";

// BASE_PATH and OUT_DIR are only for the /farm/ build that runs inside the main site (tools/build-farm.mjs).
// Left unset, the guide builds at the root as normal.
const base = process.env.BASE_PATH || undefined;
const outDir = process.env.OUT_DIR || undefined;

export default defineConfig({
  site,
  base,
  outDir,
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "auto" }, // big CSS goes to a cached /_astro/ file, not into every page
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
  vite: { plugins: [tailwindcss()] },
});
