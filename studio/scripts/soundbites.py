"""Soundbite beats: real hearing clips (with their own audio) placed between narrated beats.

A soundbite beat in script.json looks like {"scene": "soundbite", "clip": "<manifest key>", ...} and has no text.
Its length comes from the clip itself. tts.py voices only the narrated beats; merge() then rebuilds the
timings list in script order. Run this file on its own to (re)insert soundbites into existing timings
without generating the voice again:

  python scripts/soundbites.py content/<id>/script.json
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def is_soundbite(b):
    return b.get("scene") == "soundbite"


def clip_path(sid, key):
    man = json.loads((ROOT / "public" / sid / "media" / "manifest.json").read_text(encoding="utf-8"))
    m = next((x for x in man if x["key"] == key), None)
    if not m:
        raise SystemExit(f"soundbite clip '{key}' is not in media/manifest.json")
    return ROOT / "public" / sid / "media" / m["file"]


def duration(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return round(float(out.strip()), 3)


def merge(story, voiced):
    """voiced: timing entries for the narrated beats, in order. Returns entries for every beat."""
    it = iter(voiced)
    out = []
    for b in story["beats"]:
        if is_soundbite(b):
            out.append({"clip": b["clip"], "duration": duration(clip_path(story["id"], b["clip"])), "words": []})
        else:
            out.append(next(it))
    return out


if __name__ == "__main__":
    story = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    gen = ROOT / "src" / "generated" / f"{story['id']}.json"
    t = json.loads(gen.read_text(encoding="utf-8"))
    voiced = [b for b in t["beats"] if "clip" not in b]
    t["beats"] = merge(story, voiced)
    gen.write_text(json.dumps(t, indent=1), encoding="utf-8")
    n = sum(1 for b in t["beats"] if "clip" in b)
    print(f"{len(t['beats'])} beats ({n} soundbites), {sum(b['duration'] for b in t['beats']):.1f}s total")
