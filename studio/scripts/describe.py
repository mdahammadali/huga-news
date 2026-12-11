"""YouTube description + tags file from the story itself, so chapters, sources and credits are never typed by hand.
   python scripts/describe.py content/<id>/script.json     -> out/<id>-description.txt, out/<id>-tags.txt

script.json needs:  "summary": "2-3 plain lines", "tags": ["..."], "hashtags": ["#..."]
A Short also takes "long_url" (the full video's link). Chapters come from the real voice timings.
"""
import json, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
s = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
sid = s["id"]
for need in ("summary", "tags", "hashtags"):
    if not s.get(need):
        sys.exit(f'script.json needs "{need}"')
if len(s["title"].split()) > 5:
    sys.exit(f'title is longer than 5 words: {s["title"]}')
if not 3 <= len(s["hashtags"]) <= 5:
    sys.exit("use 3-5 hashtags")
short = s.get("layout") == "short" or bool(s.get("media_from"))
media_id = s.get("media_from", sid)
srcs = s.get("sources") or json.loads((ROOT / "content" / media_id / "script.json").read_text(encoding="utf8"))["sources"]
out = [s["summary"].strip(), ""]

if short:
    if s.get("long_url"):
        out += [f"Full story: {s['long_url']}", ""]
else:
    timings = json.loads((ROOT / "src" / "generated" / f"{sid}.json").read_text(encoding="utf8"))["beats"]
    frame, chapters = 0, [(0, "The story in 30 seconds")]  # same clock as src/timeline.ts
    for i, (b, t) in enumerate(zip(s["beats"], timings)):
        name = b.get("chapter_title") or ((b.get("headline") or "") if b.get("scene") == "chapter" else "")
        if name:
            name = name.split(":", 1)[-1].strip()
            chapters.append((frame // 30, name[0] + name[1:].lower()))
        frame += (0 if i else 10) + math.ceil(t["duration"] * 30) + (2 if t.get("clip") else 12)
    out += [f"{sec // 60}:{sec % 60:02d} {name}" for sec, name in chapters] + [""]

out += ["Sources:"] + [f"{x['label']}: {x['url']}" for x in (srcs[:4] if short else srcs)] + [""]
if not short:
    man = json.loads((ROOT / "public" / media_id / "media" / "manifest.json").read_text(encoding="utf8"))
    cred = sorted({f"{(m.get('author') or 'Unknown')[:60].strip()} ({m.get('license')})" for m in man})
    out += ["Photos and footage: " + "; ".join(cred) + ".", ""]
out += ["Narration is an AI voice. Photos, footage and soundbites are real; file footage shows its date on screen.", ""]
out += [" ".join(s["hashtags"])]
text = "\n".join(out)
if len(text) > 4900:
    sys.exit(f"description is {len(text)} characters; YouTube allows 5000")
(ROOT / "out" / f"{sid}-description.txt").write_text(text, encoding="utf8")
(ROOT / "out" / f"{sid}-tags.txt").write_text(",".join(s["tags"]), encoding="utf8")
print(text)
