"""Fetch every picture, b-roll clip and soundbite a story needs, and write public/<id>/media/manifest.json.

Usage:  python scripts/media.py content/<id>/script.json

script.json -> "media_sources": a list of items, each with a unique "key" (what beats refer to) and ONE of:
  {"key": "warsh", "commons": "File:Official portrait of Kevin M. Warsh (cropped).jpg"}
        Wikimedia Commons file. Author and licence are read from Commons itself. Add "commons_search": "<words>"
        to fall back to the first Commons search hit when the exact file name is missing (or give only that).
  {"key": "kyiv", "commons_video": "File:....webm"}
        Real footage on Wikimedia Commons: fetched and converted to a 720p H.264 MP4 (add "ss"/"t" to trim).
  {"key": "capitol", "url": "https://...mp4", "author": "...", "license": "Public domain"}
        Direct download (Find Any Footage clip links, agency photo URLs). Give author + licence.
  {"key": "presser", "video_page": "https://www.federalreserve.gov/...htm", "author": "...", "license": "..."}
        A full video page (needs `pip install "yt-dlp[default]"` + node for YouTube). Used as the source for
        soundbites, never shown whole. Add "section": "0-1500" to fetch only those seconds of a long hearing.
  {"key": "sb_email", "from": "presser", "phrase": "I did not receive one of those emails", "pad": [0.5, 0.6]}
        Soundbite cut from a downloaded video: the phrase is found with faster-whisper word timings
        (or give "start"/"end" seconds). The clip keeps its real audio. "crop": "w:h:x:y" removes burned-in banners.
Only public-domain / CC media with a credit. Items already downloaded are skipped. Anything that fails is
listed at the end; fix it or remove the beats that use it before rendering.
"""
import html, json, re, shutil, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "news-video-pipeline/1.0 (automated media fetch)"}


def get(url, timeout=120):
    """GET with backoff on 429/5xx (Wikimedia rate-limits bursts of requests)."""
    for attempt in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or attempt == 5:
                raise
            wait = int(e.headers.get("Retry-After") or 0) or 5 * 2 ** attempt
            time.sleep(min(wait, 60))


def strip(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def commons_find(query):
    """First Commons file (photo) matching a search, for when an exact file name is unknown or wrong."""
    q = urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": query + " filetype:bitmap",
                                "srnamespace": 6, "srlimit": 5, "format": "json"})
    hits = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["search"]
    if not hits:
        raise RuntimeError(f"no Commons file for search {query!r}")
    return hits[0]["title"]


_PAGES = {}


def prefetch(titles):
    """One Commons API call for up to 50 files: per-file calls trip the 429 rate limit."""
    for i in range(0, len(titles), 50):
        q = urllib.parse.urlencode({"action": "query", "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280,
                                    "titles": "|".join(titles[i:i + 50]), "format": "json"})
        r = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]
        back = {n["to"]: n["from"] for n in r.get("normalized", [])}
        for page in r["pages"].values():
            _PAGES[page["title"]] = _PAGES[back.get(page["title"], page["title"])] = page


def commons(title, dst_dir, key, search=None):
    if not title and search:
        title = commons_find(search)
    q = urllib.parse.urlencode({"action": "query", "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280,
                                "titles": title, "format": "json"})
    page = _PAGES.get(title) or next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    if "imageinfo" not in page:
        if search:
            return commons(commons_find(search), dst_dir, key)
        raise RuntimeError(f"Commons file not found: {title!r}")
    info = page["imageinfo"][0]
    meta = info.get("extmetadata", {})
    url = info.get("thumburl") or info["url"]
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".jpg"
    f = dst_dir / f"{key}{ext}"
    if not (f.exists() and f.stat().st_size):
        time.sleep(2)  # spaced requests + standard thumbnail widths (960/1280) keep Wikimedia from answering 429
        try:
            f.write_bytes(get(url))
        except urllib.error.HTTPError:
            if "/thumb/" not in url:  # small original: ask for the standard 960 px thumbnail instead of the full file
                q = urllib.parse.urlencode({"action": "query", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 960, "titles": title, "format": "json"})
                url = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))["imageinfo"][0]["thumburl"]
            f.write_bytes(get(url))
    return f.name, {"author": strip(meta.get("Artist", {}).get("value")) or "Wikimedia Commons",
                    "license": strip(meta.get("LicenseShortName", {}).get("value")),
                    "source_url": info.get("descriptionurl")}


def commons_video(title, dst_dir, key, ss=None, t=None):
    """Real footage from Commons -> silent-safe H.264 MP4 (Remotion and Chrome decode it reliably)."""
    q = urllib.parse.urlencode({"action": "query", "prop": "imageinfo", "iiprop": "url|extmetadata", "titles": title, "format": "json"})
    page = _PAGES.get(title) or next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    if "imageinfo" not in page:
        raise RuntimeError(f"Commons file not found: {title!r}")
    info = page["imageinfo"][0]
    meta = info.get("extmetadata", {})
    f = dst_dir / f"{key}.mp4"
    if not (f.exists() and f.stat().st_size):
        raw = dst_dir / f"{key}.raw{Path(urllib.parse.urlparse(info['url']).path).suffix}"
        raw.write_bytes(get(info["url"], 300))
        trim = (["-ss", str(ss)] if ss else []) + (["-t", str(t)] if t else [])
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *trim, "-i", str(raw), "-vf", "scale=-2:min(1080\\,ih),fps=30",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac",
                        "-movflags", "+faststart", str(f)], check=True)
        raw.unlink()
    return f.name, {"author": strip(meta.get("Artist", {}).get("value")) or "Wikimedia Commons",
                    "license": strip(meta.get("LicenseShortName", {}).get("value")),
                    "source_url": info.get("descriptionurl")}


def plain(url, dst_dir, key):
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".bin"
    f = dst_dir / f"{key}{ext}"
    if not (f.exists() and f.stat().st_size):
        f.write_bytes(get(url, 300))
    return f.name


def page_video(url, dst_dir, key, section=None):
    f = dst_dir / f"{key}.mp4"
    if not (f.exists() and f.stat().st_size):
        cmd = [sys.executable, "-m", "yt_dlp", "-f", "best[height<=720][ext=mp4]/best[height<=720]/best",
               "--merge-output-format", "mp4", "-o", str(f)]
        node = shutil.which("node")  # YouTube now needs a JS runtime; yt-dlp only enables deno by default
        if node and not shutil.which("deno"):
            cmd += ["--js-runtimes", f"node:{node}"]
        if section:  # e.g. "0-1500": only these seconds of a long hearing (faster download + transcription)
            cmd += ["--download-sections", f"*{section}"]
        subprocess.run(cmd + [url], check=True)
    return f.name


_W = {}


def words_of(path):
    """Word timings of a long video, cached next to it as <file>.words.json."""
    cache = path.with_suffix(".words.json")
    if cache.exists():
        return json.loads(cache.read_text(encoding="utf-8"))
    from faster_whisper import WhisperModel
    m = _W.setdefault("m", WhisperModel("base.en", device="cpu", compute_type="int8"))
    segs, _ = m.transcribe(str(path), word_timestamps=True, language="en", vad_filter=True)
    out = [{"w": w.word, "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in (s.words or [])]
    cache.write_text(json.dumps(out), encoding="utf-8")
    return out


def find_phrase(words, phrase):
    norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
    p = [norm(x) for x in phrase.split() if norm(x)]
    ws = [norm(w["w"]) for w in words]
    best = None
    for i in range(len(ws)):
        if ws[i] != p[0]:
            continue
        # allow a couple of misheard words: score = matched tokens in order within a window
        j, k, hit = i, 0, 0
        while j < len(ws) and k < len(p) and j < i + len(p) + 4:
            if ws[j] == p[k]:
                hit += 1
                k += 1
            elif k + 1 < len(p) and ws[j] == p[k + 1]:
                k += 2
                hit += 1
            j += 1
        if hit >= max(2, int(len(p) * 0.7)) and (not best or hit > best[2]):
            best = (words[i]["s"], words[j - 1]["e"], hit)
    return best


def cut(src, dst, start, end, crop=None):
    vf = (f"crop={crop}," if crop else "") + "scale=trunc(iw/2)*2:trunc(ih/2)*2"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start:.2f}", "-to", f"{end:.2f}", "-i", str(src), "-vf", vf,
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "160k",
                    "-movflags", "+faststart", str(dst.with_suffix(".part.mp4"))], check=True)
    dst.with_suffix(".part.mp4").replace(dst)  # an interrupted run never leaves a broken clip behind


def main():
    story = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    d = ROOT / "public" / story["id"] / "media"
    d.mkdir(parents=True, exist_ok=True)
    man_path = d / "manifest.json"
    manifest = {m["key"]: m for m in (json.loads(man_path.read_text(encoding="utf-8")) if man_path.exists() else [])}
    failed = []
    items = story.get("media_sources", [])
    if story.get("media_from"):  # a Short cut from the long video's media: same files, no second download
        src = ROOT / "public" / story["media_from"] / "media"
        used = {c["key"] for b in story["beats"] for c in b.get("media", [])} | {b["clip"] for b in story["beats"] if b.get("clip")}
        for m in json.loads((src / "manifest.json").read_text(encoding="utf-8")):
            if m["key"] in used:
                shutil.copy2(src / m["file"], d / m["file"])
                manifest[m["key"]] = m
        missing = used - set(manifest) - {i["key"] for i in items}
        if missing:
            sys.exit(f"not in {story['media_from']} media: {', '.join(sorted(missing))}")
    save = lambda: man_path.write_text(json.dumps(list(manifest.values()), indent=1, ensure_ascii=False), encoding="utf-8")
    try:
        prefetch([t for it in items for t in [it.get("commons") or it.get("commons_video")] if t])
    except Exception as ex:
        print(f"prefetch failed ({ex}); falling back to one call per file")
    for it in sorted(items, key=lambda x: "from" in x):  # sources before the soundbites cut from them
        k = it["key"]
        try:
            entry = {"key": k, "title": it.get("title", ""), "author": it.get("author", ""), "license": it.get("license", ""),
                     "source_url": it.get("source_url", it.get("url", it.get("video_page", "")))}
            if "commons_video" in it:
                name, meta = commons_video(it["commons_video"], d, k, it.get("ss"), it.get("t"))
                entry.update({kk: v for kk, v in meta.items() if v and not it.get(kk)})
            elif "commons" in it or "commons_search" in it:
                name, meta = commons(it.get("commons"), d, k, it.get("commons_search"))
                entry.update({kk: v for kk, v in meta.items() if v and not it.get(kk)})
            elif "url" in it:
                name = plain(it["url"], d, k)
            elif "video_page" in it:
                name = page_video(it["video_page"], d, k, it.get("section"))
            elif "from" in it:
                src = manifest[it["from"]]
                srcp = d / src["file"]
                if "start" in it:
                    s, e = it["start"], it["end"]
                else:
                    hit = find_phrase(words_of(srcp), it["phrase"])
                    if not hit:
                        raise RuntimeError(f"phrase not found: {it['phrase']!r}")
                    pad = it.get("pad", [0.4, 0.6])
                    s, e = max(0, hit[0] - pad[0]), hit[1] + pad[1]
                name = f"{k}.mp4"
                if not (d / name).exists():
                    cut(srcp, d / name, s, e, it.get("crop"))
                entry.update({"author": entry["author"] or src.get("author", ""), "license": entry["license"] or src.get("license", ""),
                              "source_url": src.get("source_url", ""), "start": round(s, 2), "end": round(e, 2)})
            else:
                raise RuntimeError("no commons/url/video_page/from")
            entry["file"] = name
            manifest[k] = entry
            save()  # an interrupted run keeps what it has
            print(f"ok    {k:22} {name}", flush=True)
        except Exception as ex:  # keep going; report at the end
            failed.append((k, str(ex)[:200]))
            print(f"FAIL  {k:22} {ex}", flush=True)
    man_path.write_text(json.dumps(list(manifest.values()), indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"\n{len(manifest)} media items in {man_path}")
    if failed:
        print("MISSING (fix, or remove the beats/cues that use them):")
        for k, e in failed:
            print(f"  {k}: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
