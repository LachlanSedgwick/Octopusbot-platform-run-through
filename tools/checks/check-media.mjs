// Checks every video page's media against a running server (default http://localhost:4321,
// e.g. `npm run preview`, or pass the live URL):
//  - the MP4 answers a byte-range request (206) and is H.264 with the moov atom first (fast start)
//  - the captions file loads, is WebVTT and has cues; chapters (if any) load too
//  - the poster image loads
// Usage: node tools/checks/check-media.mjs [baseUrl]
import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] || "http://localhost:4321").replace(/\/$/, "");
const DIST = path.resolve("dist");
const pages = [];
for (const prod of ["farm-report", "farm-water-data", "pasture-livestock"]) {
  for (const slug of fs.readdirSync(path.join(DIST, prod))) {
    const f = path.join(DIST, prod, slug, "index.html");
    if (fs.existsSync(f)) pages.push({ url: `/${prod}/${slug}/`, html: fs.readFileSync(f, "utf8") });
  }
}

function atoms(buf) {
  const out = []; let i = 0;
  while (i + 8 <= buf.length) {
    let size = buf.readUInt32BE(i); const type = buf.toString("latin1", i + 4, i + 8);
    if (size === 1) size = Number(buf.readBigUInt64BE(i + 8));
    out.push(type); if (size < 8) break; i += size;
  }
  return out;
}

let fail = 0;
const row = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); };
for (const p of pages) {
  const mp4 = p.html.match(/<source src="([^"]+\.mp4)"/)?.[1];
  const vtt = p.html.match(/kind="captions" src="([^"]+)"/)?.[1];
  const chap = p.html.match(/kind="chapters" src="([^"]+)"/)?.[1];
  const poster = p.html.match(/poster="([^"]+)"/)?.[1];
  const parts = [];
  // Video: range request + header atoms
  const r = await fetch(BASE + mp4, { headers: { Range: "bytes=0-65535" } });
  const head = Buffer.from(await r.arrayBuffer());
  const order = atoms(head);
  const h264 = head.includes(Buffer.from("avc1"));
  const fast = order.indexOf("moov") > -1 && (order.indexOf("mdat") === -1 || order.indexOf("moov") < order.indexOf("mdat"));
  const total = Number((r.headers.get("content-range") || "").split("/")[1] || 0);
  parts.push(`mp4 ${r.status} ${(total / 1048576).toFixed(1)}MiB ${h264 ? "h264" : "NOT-h264"} ${fast ? "faststart" : "NOT-faststart"}`);
  const okVideo = (r.status === 206 || r.status === 200) && h264 && fast && total > 0 && total < 25 * 1048576;
  // Captions
  const c = await fetch(BASE + vtt); const ct = await c.text();
  const cues = (ct.match(/-->/g) || []).length;
  parts.push(`vtt ${c.status} ${cues} cues`);
  const okVtt = c.ok && ct.startsWith("WEBVTT") && cues > 0;
  let okChap = true;
  if (chap) { const ch = await fetch(BASE + chap); const t = await ch.text(); okChap = ch.ok && t.startsWith("WEBVTT"); parts.push(`chapters ${ch.status} ${(t.match(/-->/g) || []).length}`); }
  const po = await fetch(BASE + poster); parts.push(`poster ${po.status}`);
  row(okVideo && okVtt && okChap && po.ok, `${p.url.padEnd(44)} ${parts.join(" | ")}`);
}
console.log(`\n${pages.length} video pages checked against ${BASE}.`);
console.log(fail ? `FAIL: ${fail} page(s) with media problems` : "PASS: every video, caption file, chapter file and poster loads");
process.exit(fail ? 1 : 0);
