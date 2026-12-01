"""Step 1 of captions: run faster-whisper locally on every video in public/videos
and save word-level timings to tools/captions/raw/<id>.json.
The words are only used for TIMING. The caption text comes from
tools/captions/reference/<id>.txt (corrected against the scripts), see build_vtt.py.

Usage (from the repo root):  python tools/captions/transcribe.py [id ...]
"""
import json, sys, pathlib
import av
from faster_whisper import WhisperModel

# PyAV 15+ dropped the metadata_errors argument that faster-whisper 1.2 passes.
_av_open = av.open
def _open(*a, **k):
    k.pop("metadata_errors", None)
    return _av_open(*a, **k)
av.open = _open

ROOT = pathlib.Path(__file__).resolve().parents[2]
VIDEOS = ROOT / "public" / "videos"
RAW = ROOT / "tools" / "captions" / "raw"
RAW.mkdir(parents=True, exist_ok=True)

ids = sys.argv[1:] or sorted(p.stem for p in VIDEOS.glob("*.mp4"))
model = WhisperModel("small.en", device="cpu", compute_type="int8")
for vid in ids:
    out = RAW / f"{vid}.json"
    if out.exists():
        print("skip", vid); continue
    segs, info = model.transcribe(str(VIDEOS / f"{vid}.mp4"), language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    for s in segs:
        for w in s.words or []:
            words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
    out.write_text(json.dumps({"id": vid, "duration": round(info.duration, 3), "words": words}, indent=0), encoding="utf-8")
    print("done", vid, round(info.duration, 1), "s", len(words), "words", flush=True)
