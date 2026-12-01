// Content rules check on the BUILT site (run `npm run build` first).
// Fails if any built text file contains an em-dash, BOM, Bureau, WaterNSW, support@ or a tel: link
// (grower contact is customers@ only, decided 2026-12-01),
// or if any file is over Cloudflare Pages' 25 MiB per-file limit.
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const TEXT = /\.(html|vtt|xml|txt|json|js|css|webmanifest|svg)$/i;
const LIMIT = 25 * 1024 * 1024;
const rules = [
  { name: "em-dash", re: /—|&mdash;|&#8212;|&#x2014;/gi },
  { name: "BOM", re: /\bBOM\b/g },
  { name: "Bureau", re: /bureau/gi },
  { name: "WaterNSW", re: /water\s?nsw/gi },
  // spoken: false = skip text that is spoken in the videos (captions and on-page transcripts).
  // The videos are correct as recorded, so their captions must match the voiceover.
  { name: "support@", re: /support@octopusbot/gi, spoken: false },
  { name: "tel: link", re: /tel:\+?\d/gi, spoken: false },
];

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    e.isDirectory() ? walk(p) : files.push(p);
  }
})(DIST);

let bad = 0, scanned = 0, biggest = { f: "", s: 0 };
for (const f of files) {
  const size = fs.statSync(f).size;
  if (size > biggest.s) biggest = { f, s: size };
  if (size > LIMIT) { console.log(`TOO BIG (${(size / 1048576).toFixed(1)} MiB): ${path.relative(DIST, f)}`); bad++; }
  if (!TEXT.test(f)) continue;
  scanned++;
  const txt = fs.readFileSync(f, "utf8");
  const isCaption = /[\\/]captions[\\/][^\\/]+\.vtt$/i.test(f);
  // Blank out the transcript section (same length, so match positions stay right).
  // JSON-LD is still checked in full: off-rule transcripts are kept out of it (src/lib/schema.ts OFF_RULE).
  const unspoken = txt.replace(/<section id="transcript"[\s\S]*?<\/section>/g, (s) => " ".repeat(s.length));
  for (const r of rules) {
    const hay = r.spoken === false ? (isCaption ? "" : unspoken) : txt;
    for (const m of hay.matchAll(r.re)) {
      const at = Math.max(0, m.index - 40);
      console.log(`${r.name.padEnd(10)} ${path.relative(DIST, f)}: ...${txt.slice(at, m.index + 40).replace(/\s+/g, " ")}...`);
      bad++;
    }
  }
}
console.log(`\nScanned ${scanned} text files (${files.length} files in dist).`);
console.log(`Largest file: ${path.relative(DIST, biggest.f)} (${(biggest.s / 1048576).toFixed(2)} MiB), limit 25 MiB.`);
console.log(bad ? `FAIL: ${bad} problem(s)` : "PASS: no em-dashes, BOM, Bureau, WaterNSW, support@ or tel: links; every file under 25 MiB");
process.exit(bad ? 1 : 0);
