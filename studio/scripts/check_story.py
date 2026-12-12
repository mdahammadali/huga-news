"""Gate for a story written by an agent. Prints every problem, exit 1 if there is one.
   python scripts/check_story.py <long id> <short id> [--media]
Without --media: structure, title, cues, sources. With --media (after media.py): files, licences, real footage first.
"""
import json, re, sys, urllib.error, urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
lid, sid = sys.argv[1:3]
media = "--media" in sys.argv
bad = []
SAFE = re.compile(r"^[a-z0-9][a-z0-9-]+$")
for i in (lid, sid):
    if not SAFE.match(i):
        sys.exit(f"bad id {i!r}")


def load(i):
    try:
        return json.loads((ROOT / "content" / i / "script.json").read_text(encoding="utf8"))
    except Exception as e:
        sys.exit(f"content/{i}/script.json: {e}")


def norm(w):
    return re.sub(r"'s$", "", re.sub(r"[^a-z0-9'-]", "", w.lower().replace("’", "'")))


def cues(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("cue", "at") and isinstance(v, str):
                yield v
            else:
                yield from cues(v)
    elif isinstance(o, list):
        for v in o:
            yield from cues(v)


L, S = load(lid), load(sid)
model = load("putin-truce-dec-2026")
scenes = {b["scene"] for b in model["beats"]}
shape = {}
for b in model["beats"]:
    shape.setdefault(b["scene"], set(b.get("props") or {})).intersection_update(b.get("props") or {})
need = {"footage", "soundbite"}
covered = (ROOT / "covered-topics.md").read_text(encoding="utf8")
keys = {m.get("key") for m in L.get("media_sources", [])}

for k in ("id", "comp", "title", "date", "summary", "tags", "hashtags", "people", "sources", "media_sources", "ticker", "thumbnail", "beats"):
    if not L.get(k):
        bad.append(f"long: missing {k}")
for k in ("id", "comp", "title", "summary", "tags", "hashtags", "media_from", "beats"):
    if not S.get(k):
        bad.append(f"short: missing {k}")
if bad:
    sys.exit("\n".join(bad))
if L["id"] != lid or S["id"] != sid or S["media_from"] != lid:
    bad.append("id / media_from do not match the folder names")
if lid in covered or any(x["url"] in covered for x in L["sources"]):
    bad.append("this topic is already in covered-topics.md")
for p in (ROOT / "content").glob("*/script.json"):
    if p.parent.name not in (lid, sid):
        o = json.loads(p.read_text(encoding="utf8"))
        if o.get("comp") in (L["comp"], S["comp"]):
            bad.append(f"comp name already used by {p.parent.name}")
for n, s in (("long", L), ("short", S)):
    if n == "short" and len(s["title"].split()) > 5:
        bad.append("short: title has more than 5 words")
    if n == "long" and (len(s["title"]) > 70 or len(s["title"].split()) > 12):
        bad.append("long: title is over 70 characters or 12 words")
    if n == "long" and len(s.get("points") or []) != 3:
        bad.append('long: "points" needs exactly 3 short lines')
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9]+", s["comp"]):
        bad.append(f"{n}: comp must be letters only")
    if not 3 <= len(s["hashtags"]) <= 5:
        bad.append(f"{n}: 3-5 hashtags")
    if not str(s.get("question", "")).strip().endswith("?"):
        bad.append(f"{n}: \"question\" is missing (one question for the comments, ends with ?)")
    if re.search(r"\b(AI voice|text.to.speech|TTS|delve|in this video|stay tuned|here is what)\b|\u2014", s["summary"], re.I):
        bad.append(f"{n}: summary sounds like a machine: no 'in this video' / 'here is what', no long dashes, no voice or tool talk")
    for i, b in enumerate(s["beats"]):
        at = f"{n} beat {i} ({b.get('scene')})"
        words = [norm(w) for w in b.get("text", "").split()]
        if n == "long" and b.get("scene") not in scenes:
            bad.append(f"{at}: unknown scene")
            continue
        if n == "long" and (miss := shape[b["scene"]] - set(b.get("props") or {}) - {"stamp", "notes", "kicker", "highlight", "tone"}):
            bad.append(f"{at}: props missing {sorted(miss)}")
        if b["scene"] != "soundbite" and not words:
            bad.append(f"{at}: no text")
        if b["scene"] not in ("outro", "soundbite") and not b.get("media"):
            bad.append(f"{at}: no media")
        if n == "long" and b["scene"] != "outro" and not b.get("headline"):
            bad.append(f"{at}: no headline")
        if b["scene"] == "soundbite" and b.get("clip") not in keys:
            bad.append(f"{at}: clip is not in media_sources")
        for c in cues([b.get("media", []), b.get("props", {})]):
            if not any(w.startswith(norm(c)) for w in words):
                bad.append(f"{at}: cue word {c!r} is not spoken in the text")
        for m in b.get("media", []):
            for k in [m.get("key"), *m.get("alt", [])]:
                if k not in keys:
                    bad.append(f"{at}: media key {k!r} is not in media_sources")
        ph = (b.get("props") or {}).get("photo")
        if ph and ph not in keys:
            bad.append(f"{at}: photo {ph!r} is not in media_sources")
    if s["beats"][0]["scene"] != "footage":
        bad.append(f"{n}: the first beat must be scene 'footage'")
    if any(b["scene"] not in ("footage", "soundbite") for b in s["beats"]) and n == "short":
        bad.append("short: only footage and soundbite scenes")
nl = sum(len(b.get("text", "").split()) for b in L["beats"])
ns = sum(len(b.get("text", "").split()) for b in S["beats"])
if nl < 560:
    bad.append(f"long: {nl} narrated words, needs at least 600 (3+ minutes)")
if not 95 <= ns <= 150:
    bad.append(f"short: {ns} words, needs 110-140")
if len(keys) < 10:
    bad.append(f"long: {len(keys)} media items, needs 10")
hosts = {urlparse(x["url"]).hostname for x in L["sources"]}
if len(hosts) < 4:
    bad.append("long: sources must come from at least 4 different sites")
for p in L["people"]:
    last = norm(p["name"].split()[-1])
    if p.get("key") not in keys:
        bad.append(f"people: {p['name']} has no media key")
    for n, s in (("long", L), ("short", S)):
        hit = [b for b in s["beats"] if any(w.startswith(last) for w in map(norm, b.get("text", "").split()))]
        if n == "long" and hit and not any(p["key"] in json.dumps(b) for b in hit):
            bad.append(f"people: {p['name']} is named but {p['key']} is never shown in a beat that names them")
OFFICIAL = re.compile(r"(^|\.)(gov|mil)$|(^|\.)(youtube\.com|youtu\.be)$")
for m in L["media_sources"]:
    if not any(k in m for k in ("commons", "commons_search", "commons_video", "video_page", "from", "url")):
        bad.append(f"media {m.get('key')}: give an exact Commons file (commons / commons_video) or an official video")
    if "url" in m or "video_page" in m:
        h = urlparse(m.get("url") or m.get("video_page")).hostname or ""
        if not OFFICIAL.search(h) and not h.endswith("wikimedia.org"):
            bad.append(f"media {m['key']}: {h} is not an official government site")
t = L["thumbnail"]
if len(" ".join(x["text"] for x in t.get("lines", []))) > 18:
    bad.append("thumbnail: the words are too long for one line (16 letters)")
if t.get("bg") in {t.get("left"), t.get("right"), *(p.get("key") for p in L["people"])}:
    bad.append("thumbnail bg: use a place or an event, not a face")
for k in ("bg", "left", "right"):
    if t.get(k) not in keys:
        bad.append(f"thumbnail {k}: {t.get(k)!r} is not a media key")
for x in L["sources"]:
    try:
        urllib.request.urlopen(urllib.request.Request(x["url"], headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
    except urllib.error.HTTPError as e:
        if e.code in (404, 410):
            bad.append(f"source {x['id']}: {e.code} {x['url']}")
    except Exception:
        pass  # a slow or blocked site is not a wrong link
if media:
    man = {m["key"]: m for m in json.loads((ROOT / "public" / lid / "media" / "manifest.json").read_text(encoding="utf8"))}
    for k in keys - set(man):
        bad.append(f"media {k}: could not be downloaded, use another file")
    for k, m in man.items():
        lic = (m.get("license") or "").lower()
        if not re.search(r"public domain|pdm|cc0|cc by(-sa)? ?\d|cc-by", lic) or "nc" in lic or "nd" in lic.split("-"):
            bad.append(f"media {k}: licence {m.get('license')!r} is not allowed")
    vids = {k for k, m in man.items() if m["file"].endswith(".mp4")}
    clips = sum((b.get("media") or [{}])[0].get("key") in vids or b["scene"] == "soundbite" for b in S["beats"])
    if clips * 2 < len(S["beats"]):
        bad.append(f"short: only {clips} of {len(S['beats'])} beats start on a real video clip, needs half")
    if len(vids) < 3:
        bad.append(f"only {len(vids)} real video clips, needs 3")
    for n, s in (("long", L), ("short", S)):
        if (s["beats"][0].get("media") or [{}])[0].get("key") not in vids:
            bad.append(f"{n}: the very first picture must be a real video clip")
print("\n".join(bad) if bad else f"OK: {nl} words, short {ns} words, {len(keys)} media, {len(L['sources'])} sources")
sys.exit(1 if bad else 0)
