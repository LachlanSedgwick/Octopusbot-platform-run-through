// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// The live address. Change SITE_URL in Cloudflare Pages (or here) once a custom domain is set up.
const site = process.env.SITE_URL || "https://octopusbot-grower-guide.pages.dev";

export default defineConfig({
  site,
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "always" },
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
  vite: { plugins: [tailwindcss()] },
});
