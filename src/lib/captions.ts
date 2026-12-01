/* Reads the caption and chapter files for a video at build time.
   Captions: public/captions/<file>.vtt   Chapters: public/captions/<file>.chapters.vtt (optional) */
import fs from "node:fs";
import path from "node:path";

export type Cue = { start: number; end: number; text: string };

const DIR = path.join(process.cwd(), "public", "captions");

const toSec = (t: string) => {
  const p = t.trim().split(":").map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
};

export const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function parse(file: string): Cue[] {
  if (!fs.existsSync(file)) return [];
  const blocks = fs.readFileSync(file, "utf8").replace(/\r/g, "").split(/\n\n+/);
  const cues: Cue[] = [];
  for (const b of blocks) {
    const lines = b.split("\n");
    const i = lines.findIndex((l) => l.includes("-->"));
    if (i < 0) continue;
    const [a, z] = lines[i].split("-->");
    cues.push({ start: toSec(a), end: toSec(z.split(" ").filter(Boolean)[0]), text: lines.slice(i + 1).join(" ").trim() });
  }
  return cues;
}

export const hasCaptions = (file: string) => fs.existsSync(path.join(DIR, `${file}.vtt`));
export const captions = (file: string) => parse(path.join(DIR, `${file}.vtt`));
export const chapters = (file: string) => parse(path.join(DIR, `${file}.chapters.vtt`));
export const hasChapters = (file: string) => fs.existsSync(path.join(DIR, `${file}.chapters.vtt`));

/* Groups caption cues into readable transcript paragraphs (by chapter, or every ~5 sentences). */
export function transcript(file: string): { start: number; heading?: string; cues: Cue[] }[] {
  const cues = captions(file);
  const chaps = chapters(file);
  const paras: { start: number; heading?: string; cues: Cue[] }[] = [];
  let cur: { start: number; heading?: string; cues: Cue[] } | null = null;
  let sentences = 0;
  // Each chapter heading goes on the first caption that starts at or after the chapter start.
  const headingAt = new Map<number, string>();
  for (const ch of chaps) {
    const idx = cues.findIndex((c) => c.start >= ch.start - 0.05);
    if (idx >= 0 && !headingAt.has(idx)) headingAt.set(idx, ch.text);
  }
  for (const [ci, c] of cues.entries()) {
    const chap = headingAt.has(ci) ? { text: headingAt.get(ci)! } : undefined;
    if (!cur || chap || (!chaps.length && sentences >= 5)) {
      cur = { start: c.start, heading: chap?.text, cues: [] };
      paras.push(cur);
      sentences = 0;
    }
    cur.cues.push(c);
    sentences += (c.text.match(/[.?!](\s|$)/g) || []).length;
  }
  return paras;
}
