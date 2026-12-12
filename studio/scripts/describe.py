"""YouTube description + video tags from the story itself.
   python scripts/describe.py content/<id>/script.json     -> out/<id>-description.txt, out/<id>-tags.txt

script.json needs:  "summary", "points" (3, long video), "question", "tags", "hashtags". A Short also takes "long_url".
Chapters come from the real voice timings. The shape copies the owner's own edits of 2026-12-12: two plain sentences,
"In this video, we break down" with three points, chapters, subscribe line, up to 8 hashtags. No source list and no
voice or tool talk. Photo credits stay on screen in the video, which the CC licences need.
"""
import json, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GENERIC = ["news", "today news", "us news", "today us news", "breaking news", "news live", "latest news", "news today",
           "usa news", "world news", "breaking news today", "us news today", "politics news", "latest us news"]
TRUMP = ["trump news today", "trump news", "trump"]          # only when the story really is about him

s = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
sid = s["id"]
for need in ("summary", "tags", "hashtags"):
    if not s.get(need):
        sys.exit(f'script.json needs "{need}"')
short = s.get("layout") == "short" or bool(s.get("media_from"))
base = json.loads((ROOT / "content" / s["media_from"] / "script.json").read_text(encoding="utf8")) if s.get("media_from") else s
spoken = " ".join(b.get("text", "") for b in s["beats"]).lower()
trump = spoken.count("trump") >= 2 or "trump" in s["title"].lower()

out = [s["summary"].strip(), ""]
if short:
    if s.get("long_url"):
        out += [f"Watch the full story: {s['long_url']}", ""]
else:
    if s.get("points"):
        out += ["In this video, we break down:"] + [f"\u2022 {x.strip().rstrip('.')}" for x in s["points"][:3]] + [""]
    timings = json.loads((ROOT / "src" / "generated" / f"{sid}.json").read_text(encoding="utf8"))["beats"]
    frame, chapters = 0, [(0, "What Happened")]  # same clock as src/timeline.ts
    for i, (b, t) in enumerate(zip(s["beats"], timings)):
        if b.get("scene") == "chapter":
            name = (b.get("props") or {}).get("title") or b.get("headline", "").split(":", 1)[-1].strip()
            name = " ".join(w.capitalize() for w in name.split())
            chapters.append((frame // 30, b.get("chapter_title") or name))
        frame += (0 if i else 10) + math.ceil(t["duration"] * 30) + (2 if t.get("clip") else 12)
    out += [f"{sec // 60}:{sec % 60:02d} {name}" for sec, name in chapters] + [""]
    if s.get("question"):
        out += [s["question"].strip() + " Tell us in the comments.", ""]
    out += ["Subscribe to HUGA News for daily coverage of US politics and breaking world news.", ""]

# Eight hashtags at most, the owner's own mix: the story first, then the big search words.
big = ["#USNews", "#BreakingNews", *(["#DonaldTrump"] if trump else []), "#USPolitics"]
seen = {h.lower() for h in big} | {"#shorts", "#trump"}
hashes = [h for h in s["hashtags"] if h.lower() not in seen][:3 if short else 4]
out += [" ".join([*hashes, *(big[:2] if short else big)])]
text = "\n".join(out)

# Video tags: YouTube allows 500 characters, and counts two extra for a tag with a space plus one comma each.
tags, used = [], 0
lead = GENERIC[:6] + (TRUMP if trump else [])
for t in [*s["tags"][:5], *lead, *s["tags"][5:], *GENERIC[6:]]:
    t = re.sub(r'[",<>]', "", t).strip().lower()
    cost = len(t) + (2 if " " in t else 0) + 1
    if t and t != "shorts" and t not in tags and used + cost <= 490:
        tags.append(t)
        used += cost
(ROOT / "out" / f"{sid}-description.txt").write_text(text, encoding="utf8")
(ROOT / "out" / f"{sid}-tags.txt").write_text(",".join(tags), encoding="utf8")
print(text)
print(f"[{len(tags)} tags, {used} characters]", ", ".join(tags))
