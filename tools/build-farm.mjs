// Builds the guide to run under /farm/ inside the main Octopusbot site (staging-v2), without touching the normal build.
// Usage: node tools/build-farm.mjs [outRoot]
//   outRoot defaults to ../grower-guide-v2-farm. The site lands in <outRoot>/farm/ (copy that folder to the main
//   site's /farm/), with search (Pagefind) answering with /farm/ URLs. <outRoot>/functions/farm/videos/ holds the
//   byte-range video Function that iPhone and iPad Safari need: copy it to the main site's functions/ folder.
//
// Astro's base handles its own /_astro/ assets and canonical URLs. Everything written by hand as a root path
// (links, images, videos, captions, posters, the search script, absolute schema URLs) is moved under /farm/ here.
// The shared site frame (top bar, header, product bar, crumbs, footer, from src/lib/frame.mjs) already uses
// main-site paths, so it is set aside before rebasing and put back byte for byte afterwards.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = "/farm";
const SITE = "https://staging-v2.octopusbot-site.pages.dev";
const outRoot = path.resolve(process.argv[2] || "../grower-guide-v2-farm");
const out = path.join(outRoot, "farm");

// Astro builds inside the repo (its prerender step must resolve node_modules), then the result is copied out.
const tmp = path.resolve(".farm-build");
fs.rmSync(tmp, { recursive: true, force: true });
fs.rmSync(outRoot, { recursive: true, force: true });
execSync("npx astro build", {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, BASE_PATH: BASE, SITE_URL: SITE, OUT_DIR: tmp },
});
fs.cpSync(tmp, out, { recursive: true });
fs.rmSync(tmp, { recursive: true, force: true });

// Cloudflare only reads _headers at the site root: the main site keeps its own.
fs.rmSync(path.join(out, "_headers"), { force: true });
// _redirects is for the standalone guide only (it maps the frame's main-site links).
fs.rmSync(path.join(out, "_redirects"), { force: true });

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const TEXT = /\.(html|css|js|mjs|xml|txt|webmanifest|json|svg)$/;
// A root path that is not already under the base and not protocol-relative.
// Frame parts and the frame stylesheet link, which must stay at the main site's root paths.
const FRAME = /<div class="of-top">[\s\S]*?<\/div>|<header class="of-hdr[\s\S]*?<\/header>|<nav class="of-sub[\s\S]*?<\/nav>|<nav class="of-crumbs[\s\S]*?<\/nav>|<footer class="of-ftr[\s\S]*?<\/footer>|<link rel="stylesheet" href="\/css\/frame\.css"[^>]*>/g;
const fix = (p) => (p.startsWith(BASE + "/") || p === BASE || p.startsWith("//") ? p : BASE + p);

let files = 0;
for (const f of walk(out).filter((f) => TEXT.test(f))) {
  let s = fs.readFileSync(f, "utf8");
  const before = s;
  // Set the frame aside, untouched.
  const kept = [];
  if (f.endsWith(".html")) s = s.replace(FRAME, (m) => `\u0000OF${kept.push(m) - 1}\u0000`);
  // Attributes holding one root path (href, src, poster, content, action, data-*).
  s = s.replace(/(\s(?:href|src|poster|action|content|data-[\w-]+)=")(\/[^"]*)"/g, (_, a, p) => `${a}${fix(p)}"`);
  // srcset lists: every candidate.
  s = s.replace(/(\ssrcset=")([^"]*)"/g, (_, a, list) => `${a}${list.split(",").map((c) => c.replace(/^(\s*)(\/\S*)/, (m, sp, p) => sp + fix(p))).join(",")}"`);
  // CSS url(/...) in stylesheets and inline styles.
  s = s.replace(/url\((["']?)(\/[^)"']*)\1\)/g, (_, q, p) => `url(${q}${fix(p)}${q})`);
  // Search result images (data-pagefind-meta="image:/og/...").
  s = s.replace(/(data-pagefind-meta="image:)(\/[^"]*)"/g, (_, a, p) => `${a}${fix(p)}"`);
  // Script strings that load search files.
  s = s.replace(/(["'`])\/pagefind\//g, `$1${BASE}/pagefind/`);
  // Web manifest and JSON strings ("start_url": "/", "src": "/icon-192.png").
  if (f.endsWith(".webmanifest")) s = s.replace(/("(?:start_url|src)":\s*")(\/[^"]*)"/g, (_, a, p) => `${a}${fix(p)}"`);
  // Absolute URLs on the main site that point at guide pages (schema, llms.txt, robots, og:video).
  s = s.replace(new RegExp(`${SITE.replace(/[.]/g, "\\.")}(\\/[^"'\\s)<>]*)?`, "g"), (m, p = "/") => SITE + fix(p));
  // Put the frame back exactly as the module wrote it.
  s = s.replace(/\u0000OF(\d+)\u0000/g, (_, i) => kept[Number(i)]);
  if (s !== before) { fs.writeFileSync(f, s); files++; }
}

// Search index: Pagefind stores page URLs relative to the site folder and adds the folder its bundle is served
// from (/farm/) when it searches, so index farm/ itself.
execSync(`npx pagefind --site "${out}"`, { stdio: "inherit", shell: true });

// The byte-range video Function, moved to /farm/videos/*.
const fnDir = path.join(outRoot, "functions", "farm", "videos");
fs.mkdirSync(fnDir, { recursive: true });
fs.copyFileSync(path.resolve("functions/videos/[[path]].js"), path.join(fnDir, "[[path]].js"));

const pages = walk(out).filter((f) => f.endsWith(".html")).length;
console.log(`\nfarm build: ${pages} html pages in ${out} (${files} text files rebased)`);
