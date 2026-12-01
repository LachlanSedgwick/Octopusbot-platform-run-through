/* Turns a plain content string into safe HTML.
   - Escapes HTML.
   - [text](url) becomes a link (external links open in a new tab).
   - The first mention of each glossary term on a page becomes a link to the glossary
     with a small tooltip. Pass the same `used` Set for every string on one page so each
     term is only linked once per page. */

export type GlossTerm = { id: string; term: string; definition: string; matches: string[] };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function glossify(text: string, terms: GlossTerm[], used: Set<string>): string {
  if (!terms.length) return text;
  const lookup = new Map<string, GlossTerm>();
  const words: string[] = [];
  for (const t of terms) {
    for (const m of t.matches.length ? t.matches : [t.term]) {
      lookup.set(m.toLowerCase(), t);
      words.push(m);
    }
  }
  words.sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?<![\\w-])(${words.map(reEsc).join("|")})(?![\\w-])`, "gi");
  return text.replace(re, (match) => {
    const t = lookup.get(match.toLowerCase());
    if (!t || used.has(t.id)) return match;
    used.add(t.id);
    const tip = `tip-${t.id}`;
    return `<span class="gloss"><a href="/glossary/#${t.id}" aria-describedby="${tip}">${match}</a><span class="gloss-tip" role="tooltip" id="${tip}" data-pagefind-ignore>${esc(t.definition)}</span></span>`;
  });
}

export function renderInline(src: string, opts: { terms?: GlossTerm[]; used?: Set<string> } = {}): string {
  const terms = opts.terms ?? [];
  const used = opts.used ?? new Set<string>();
  const out: string[] = [];
  const linkRe = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of src.matchAll(linkRe)) {
    out.push(glossify(esc(src.slice(last, m.index)), terms, used));
    const href = m[2];
    const ext = /^https?:\/\//.test(href);
    out.push(`<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(m[1])}${ext ? '<span class="sr-only" data-pagefind-ignore> (opens in new tab)</span>' : ""}</a>`);
    last = m.index! + m[0].length;
  }
  out.push(glossify(esc(src.slice(last)), terms, used));
  return out.join("");
}

/* Plain text version (no links), for meta tags and search. */
export const plain = (src: string) => src.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
