// Link checker for the BUILT site. Checks every internal href/src/poster/srcset and #anchor
// across dist/**/*.html, then checks external links over the network.
// Usage: node tools/checks/check-links.mjs [--offline]
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const offline = process.argv.includes("--offline");
const SITE_HOST = new URL(process.env.SITE_URL || "https://octopusbot-grower-guide.pages.dev").host;
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "pagefind") walk(p); }
    else if (p.endsWith(".html")) pages.push(p);
  }
})(DIST);

const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(file, "utf8");
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};
const resolve = (urlPath) => {
  const p = decodeURIComponent(urlPath.split("?")[0]);
  const cands = [path.join(DIST, p), path.join(DIST, p, "index.html"), path.join(DIST, p + ".html")];
  return cands.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
};

// Cloudflare Pages _redirects rules ("/from/* /to/:splat 301"), applied to root links before resolving them.
const rules = fs.existsSync(path.join(DIST, "_redirects"))
  ? fs.readFileSync(path.join(DIST, "_redirects"), "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => l.split(/\s+/))
  : [];
const redirect = (ref) => {
  if (!ref.startsWith("/")) return null;
  const [p, hash] = ref.split("#");
  for (const [from, to] of rules) {
    const m = from.endsWith("*") ? p.startsWith(from.slice(0, -1)) && p.slice(from.length - 1) : p === from && "";
    if (m === false) continue;
    return to.replace(":splat", m) + (hash ? "#" + hash : "");
  }
  return null;
};

let internal = 0, broken = 0;
const external = new Map();
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  const rel = "/" + path.relative(DIST, page).replace(/\\/g, "/").replace(/index\.html$/, "");
  const refs = [];
  for (const m of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) refs.push(m[1]);
  // A data: URI holds a comma itself, so take it whole instead of splitting it as a list.
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    if (m[1].startsWith("data:")) continue;
    for (const part of m[1].split(",")) refs.push(part.trim().split(/\s+/)[0]);
  }
  for (let ref of refs) {
    ref = ref.replace(/&amp;/g, "&");
    if (/^(mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    if (/^https?:\/\//.test(ref)) {
      if (new URL(ref).host === SITE_HOST) ref = new URL(ref).pathname; // our own absolute URLs (canonical, og:image)
      else { if (!external.has(ref)) external.set(ref, rel); continue; }
    }
    // Follow the site's _redirects (the shared frame links to /farm/... and to main-site paths).
    const moved = redirect(ref);
    if (moved && /^https?:\/\//.test(moved)) { if (!external.has(moved)) external.set(moved, rel); continue; }
    if (moved) ref = moved;
    internal++;
    const [p, hash] = ref.split("#");
    const target = p ? resolve(p.startsWith("/") ? p : path.posix.join(rel, p)) : page;
    if (!target) { console.log(`BROKEN  ${rel} -> ${ref}`); broken++; continue; }
    if (hash && target.endsWith(".html") && !idsOf(target).has(hash)) { console.log(`NO ANCHOR  ${rel} -> ${ref}`); broken++; }
  }
}
console.log(`Checked ${internal} internal links on ${pages.length} pages.`);

if (!offline) {
  for (const [url, from] of external) {
    try {
      const r = await fetch(url, { method: "GET", redirect: "follow", headers: { "User-Agent": "link-check" } });
      console.log(`${r.ok ? "OK " : "BAD"} ${r.status} ${url} (from ${from})`);
      if (!r.ok) broken++;
    } catch (e) { console.log(`ERR ${url}: ${e.message}`); broken++; }
  }
  console.log(`Checked ${external.size} external links.`);
}
console.log(broken ? `FAIL: ${broken} broken link(s)` : "PASS: no broken links");
process.exit(broken ? 1 : 0);
