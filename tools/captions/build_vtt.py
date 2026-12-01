"""Step 2 of captions: build WebVTT files from the corrected text.

For each video it takes
  tools/captions/reference/<id>.txt   the corrected words (edit THIS to fix a caption)
  tools/captions/raw/<id>.json        word timings from faster-whisper (transcribe.py)
and writes
  public/captions/<id>.vtt            captions (also used for the on-page transcript)
  public/captions/<id>.chapters.vtt   chapters, if the reference file has "## Chapter name" lines
Lines starting with "# " in a reference file are notes for editors and are ignored.
It also updates `duration:` in the matching src/content/videos/**.md file.

The reference words are lined up against the whisper words, so captions always show the
corrected text with the timing of the real voiceover.

Usage (repo root):  python tools/captions/build_vtt.py [id ...]
"""
import difflib, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
REF = ROOT / "tools/captions/reference"
RAW = ROOT / "tools/captions/raw"
OUT = ROOT / "public/captions"
VIDEOS_MD = ROOT / "src/content/videos"
OUT.mkdir(parents=True, exist_ok=True)

NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven",
       "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "14": "fourteen", "15": "fifteen"}

def norm(w: str) -> str:
    w = w.lower().replace("’", "'")
    w = re.sub(r"[^a-z0-9']", "", w)
    return NUM.get(w, w)

def ts(t: float) -> str:
    ms = int(round(max(t, 0) * 1000))  # whole milliseconds, so 59.9996 can never print as 60.000
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    return f"{h:02d}:{m:02d}:{ms // 1000:02d}.{ms % 1000:03d}"

def wrap(text: str, width: int = 42) -> str:
    if len(text) <= width:
        return text
    words, best = text.split(), None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = max(len(a), len(b))
        if best is None or score < best[0]:
            best = (score, a, b)
    return f"{best[1]}\n{best[2]}"

def cue_settings(vid: str) -> str:
    # Water and Pasture videos have a title banner across the bottom fifth of the picture,
    # so captions sit just above it. Farm videos have subtitles burned in (captions off by default).
    return " line:77%,end" if vid.startswith(("water-", "pasture-")) else ""

def build(vid: str):
    ref_lines = (REF / f"{vid}.txt").read_text(encoding="utf-8").splitlines()
    raw = json.loads((RAW / f"{vid}.json").read_text(encoding="utf-8"))
    hyp = raw["words"]
    duration = raw["duration"]

    tokens, chapters = [], []  # chapters: (token_index, title)
    for line in ref_lines:
        line = line.strip()
        if not line or line.startswith("# "):  # "# ..." lines are notes (e.g. TODOs), never shown
            continue
        if line.startswith("## "):
            chapters.append((len(tokens), line[3:].strip()))
            continue
        tokens.extend(line.split())

    # Split whisper words like "octopusbot.com.au" pieces so matching works either way.
    hyp_tokens = []
    for w in hyp:
        parts = [p for p in re.split(r"\s+", w["w"]) if p]
        for p in parts:
            hyp_tokens.append({"w": p, "s": w["s"], "e": w["e"]})

    a = [norm(t) for t in tokens]
    b = [norm(h["w"]) for h in hyp_tokens]
    times = [None] * len(tokens)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            h = hyp_tokens[blk.b + k]
            times[blk.a + k] = [h["s"], h["e"]]
    matched = sum(1 for t in times if t)

    # Fill unmatched words by spreading them across the gap, weighted by length.
    first = hyp_tokens[0]["s"] if hyp_tokens else 0.0
    last = hyp_tokens[-1]["e"] if hyp_tokens else duration
    i = 0
    while i < len(tokens):
        if times[i]:
            i += 1
            continue
        j = i
        while j < len(tokens) and not times[j]:
            j += 1
        start = times[i - 1][1] if i > 0 else first
        end = times[j][0] if j < len(tokens) else last
        if end < start:
            end = start
        lens = [len(tokens[k]) + 1 for k in range(i, j)]
        tot, acc = sum(lens), 0.0
        for k, L in zip(range(i, j), lens):
            s = start + (end - start) * acc / tot
            acc += L
            times[k] = [s, start + (end - start) * acc / tot]
        i = j

    # Group words into caption cues.
    chapter_starts = {idx for idx, _ in chapters}
    cues, cur = [], []
    def flush():
        if cur:
            cues.append(cur[:])
            cur.clear()
    for k, tok in enumerate(tokens):
        if k in chapter_starts:
            flush()
        cur.append(k)
        text = " ".join(tokens[x] for x in cur)
        dur = times[cur[-1]][1] - times[cur[0]][0]
        nxt = tokens[k + 1] if k + 1 < len(tokens) else ""
        sentence_end = re.search(r"[.?!]$", tok) is not None
        clause_end = re.search(r"[,:;]$", tok) is not None
        if (sentence_end and len(text) >= 20) or (clause_end and len(text) >= 48) or len(text) + len(nxt) + 1 > 84 or dur > 6.5:
            flush()
    flush()

    lines = ["WEBVTT", ""]
    cue_times = []
    for n, c in enumerate(cues):
        s = times[c[0]][0]
        e = times[c[-1]][1]
        nxt_s = times[cues[n + 1][0]][0] if n + 1 < len(cues) else min(duration, e + 1.5)
        if nxt_s - e < 0.8:
            e = nxt_s
        e = max(e, s + 1.0)
        if n + 1 < len(cues):
            e = min(e, nxt_s)
        cue_times.append((s, e))
        lines += [str(n + 1), f"{ts(s)} --> {ts(e)}{cue_settings(vid)}", wrap(" ".join(tokens[x] for x in c)), ""]
    (OUT / f"{vid}.vtt").write_text("\n".join(lines), encoding="utf-8")

    chap_path = OUT / f"{vid}.chapters.vtt"
    if chapters:
        starts = []
        for idx, title in chapters:
            cue_i = next((n for n, c in enumerate(cues) if c[0] == idx), None)
            if cue_i is None:  # a "## Chapter" line with no text after it
                continue
            starts.append((0.0 if not starts else cue_times[cue_i][0], title))
        cl = ["WEBVTT", ""]
        for n, (s, title) in enumerate(starts):
            e = starts[n + 1][0] if n + 1 < len(starts) else duration
            cl += [f"chapter-{n + 1}", f"{ts(s)} --> {ts(e)}", title, ""]
        chap_path.write_text("\n".join(cl), encoding="utf-8")
    elif chap_path.exists():
        chap_path.unlink()

    # Update the duration in the video's Markdown file.
    secs = round(duration)
    dur = f"{secs // 60}:{secs % 60:02d}"
    for md in VIDEOS_MD.rglob("*.md"):
        txt = md.read_text(encoding="utf-8")
        if re.search(rf"^file: {re.escape(vid)}\s*$", txt, re.M):
            md.write_text(re.sub(r'^duration: .*$', f'duration: "{dur}"', txt, count=1, flags=re.M), encoding="utf-8")
            break
    print(f"{vid}: {len(cues)} cues, {len(chapters)} chapters, {matched}/{len(tokens)} words timed by whisper ({matched*100//max(1,len(tokens))}%), {dur}")

ids = sys.argv[1:] or sorted(p.stem for p in REF.glob("*.txt"))
for vid in ids:
    build(vid)
