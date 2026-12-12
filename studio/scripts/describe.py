"""YouTube description + video tags from the story itself.
   python scripts/describe.py content/<id>/script.json     -> out/<id>-description.txt, out/<id>-tags.txt

script.json needs:  "summary": hook, 2-3 short lines, "question": "...?", "tags": ["..."], "hashtags": ["#..."]
A Short also takes "long_url". Chapters come from the real voice timings.
Owner's rule (2026-12-12): reads like a person wrote it. No long source list, no voice or tool talk, high-search tags in
both places. Photo credits stay on screen in the video (outro / corner label), which the CC licences need.
"""
import json, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GENERIC = ["news", "today news", "us news", "today us news", "breaking news", "news live", "latest news", "news today",
           "usa news", "world news", "breaking news today", "us news today", "politics news", "latest us news"]
TRUMP = ["trump news today", "trump news", "trump"]          # only when the story really is about him
SUBSCRIBE = ["Subscribe to HUGA News for the next update.", "Follow HUGA News, we post every day.",
             "New here? Subscribe and stay ahead of the news."]

s = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
sid = s["id"]
for need in ("summary", "tags", "hashtags"):
    if not s.get(need):
        sys.exit(f'script.json needs "{need}"')
if len(s["title"].split()) > 5:
    sys.exit(f'title is longer than 5 words: {s["title"]}')
short = s.get("layout") == "short" or bool(s.get("media_from"))
base = json.loads((ROOT / "content" / s["media_from"] / "script.json").read_text(encoding="utf8")) if s.get("media_from") else s
spoken = " ".join(b.get("text", "") for b in s["beats"]).lower()
trump = spoken.count("trump") >= 2 or "trump" in s["title"].lower()

out = [s["summary"].strip(), ""]
if s.get("question"):
    out += [s["question"].strip() + " Tell us in the comments 👇", ""]
if short:
    if s.get("long_url"):
        out += [f"Watch the full story: {s['long_url']}", ""]
else:
    timings = json.loads((ROOT / "src" / "generated" / f"{sid}.json").read_text(encoding="utf8"))["beats"]
    frame, chapters = 0, [(0, "What happened")]  # same clock as src/timeline.ts
    for i, (b, t) in enumerate(zip(s["beats"], timings)):
        if b.get("scene") == "chapter":
            name = b.get("headline", "").split(":", 1)[-1].strip()
            chapters.append((frame // 30, name[:1] + name[1:].lower()))
        frame += (0 if i else 10) + math.ceil(t["duration"] * 30) + (2 if t.get("clip") else 12)
    out += [f"{sec // 60}:{sec % 60:02d} {name}" for sec, name in chapters] + [""]
    names = list(dict.fromkeys(re.split(r",| via ", x["label"])[0].strip() for x in base["sources"]))[:2]
    out += [f"Source: {', '.join(names)}", ""]
out += [SUBSCRIBE[sum(map(ord, sid)) % len(SUBSCRIBE)], ""]

# Hashtags: the story first (YouTube shows the first three above the title), then the big search words. Under 12 in all:
# YouTube treats long tag lists in a description as spam.
hashes = s["hashtags"][:5] + (["#TrumpNews"] if trump else []) + ["#News", "#BreakingNews", "#USNews", "#TodayNews", "#NewsLive"]
hashes = [h for h in hashes if h.lower() != "#shorts"]
out += [" ".join({h.lower(): h for h in reversed(hashes)}[k] for k in dict.fromkeys(h.lower() for h in hashes))]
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
