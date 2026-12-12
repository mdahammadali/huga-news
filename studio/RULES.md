# HUGA NEWS production rules (house style — every video, by default)

These rules come from the Jensen Huang Senate video (Dec 2026), which the owner called perfect.
The engine applies them automatically; a story only opts out on purpose (`"layout": "paper"`).

## 1. Layout: broadcast frame (default)
- Big story panel on the left (scene graphics), **Source window** on the right with real
  photos/footage, a title strip under it, HUGA bug + "NEWS ANALYSIS" top right.
- **BREAKING NEWS bar** with a different headline on every beat (`"headline"`), two-row ticker below.
- **No word-by-word captions.** The headline bar and on-screen numbers carry the text.

## 2. Real media on every beat — never graphics alone
- Every narrated beat has a `"media"` list: the Source window shows real photos or b-roll, switching on cue
  words (`{"key", "alt": [...], "cue", "title"}`).
- Leaders appear as **real official photos** (White House / Fed / Congress portraits on Wikimedia Commons,
  public domain) in the Source window and in `quote` / `social` scenes (`"photo": "<key>"`).
  Never silhouettes, never AI-generated faces.
- B-roll: Find Any Footage (public-domain archive: DVIDS, White House, NASA, Prelinger) or Commons.
- All media is listed once in `"media_sources"` and fetched with `python scripts/media.py content/<id>/script.json`
  (writes `public/<id>/media/manifest.json` with author + licence). Only public domain / CC, always credited
  (the outro lists credits automatically).
- YouTube hearing videos need `pip install -U "yt-dlp[default]"` (JS challenge solver) and node on PATH; give
  `"section": "0-1500"` to fetch only the part of a long hearing you cut from. Use the committee's own upload
  (linked on its hearing page), not a re-upload. Commons 429s are retried automatically.
- Look at every downloaded picture before rendering: `commons_search` can return the wrong building or a
  construction shot. Prefer an exact `commons` file name.

## 3. Real soundbites
- Open cold with a real clip of the key person (`"scene": "soundbite"`), and use 1–3 more in the body.
- Official sources are public domain: Fed press conferences, White House video, congressional hearings.
  Cut them with `media_sources` items `{"key", "from": "<video key>", "phrase": "<exact words>"}`.
- The quote shown on screen must match what is said.

## 4. Social posts and headlines
- A leader's post is shown as a `social` card (Truth Social / X) with the **exact text, real date, real
  photo**, labelled "Post recreated by HUGA News · text verbatim". Never invent or edit post text.
- Press coverage is shown as `clipping` cards with the outlet's real headline.

## 5. Script
- Every fact traces to a listed source; no fabricated quotes. Hook = strongest real moment (soundbite or post).
- Structure for long videos: cold open → "in this video" list → chapters (`chapter`) → what's next → question
  for the comments → outro.
- Length: Cartesia reads about 190 words a minute. For an N-minute video write about 190 × N narrated words.
- Scene kit: `rateup`, `stat`, `bars`, `timeline`, `quote`, `social`, `clipping`, `chapter`, `list`, `market`,
  `checklist`, `next`, `network`, `senators`, `hearing`, `soundbite`, `outro`.

## 6. Voice
- `python scripts/tts.py content/<id>/script.json` (provider `auto`): paid voices first in `TTS_ORDER`,
  Kokoro only as the automatic last resort. **Never deliver a Kokoro-only video**; if every paid voice fails,
  stop and fix the keys.
- Fixed one beat's text after voicing? `python scripts/tts.py content/<id>/script.json --redo <beat index>`
  re-voices only that beat with the same provider.

## 7. Render
- Always on the owner's PC "opps": `npx remotion render src/index.ts <Comp> out/<id>.mp4 --gl=angle --concurrency=8`.
- Order: `media.py` → `tts.py` → `npx tsc --noEmit` → render → watch it.

## 8. Owner's rules of 2026-12-12 (every video)
- The very first picture is **real video footage** (`"scene": "footage"`, full screen), never a graphic or a logo.
- Every person named shows their **real face** while they are talked about (`"people"` in script.json).
- Titles: the owner's style, see HOURLY_BRIEF.md 5b (long up to 11 words, Short up to 5). Thumbnail `"style": "faces"`: two real faces and 2-4 big words that differ from the title.
- One vertical Short per story with its own writing (`"media_from": "<long id>"`, `src/ShortVideo.tsx`), 45-60 s.
- Never repeat a topic: `covered-topics.md`.
- A story registers itself in `Root.tsx` once script.json has a `"comp"` name and the voice is made.
- Order: `check_story.py` -> `media.py` -> look at every photo -> `tts.py` -> `stills.mjs` -> render -> `loud.py` (-14 LUFS) -> `describe.py` -> upload.
- The loop is `scripts/hourly_run.ps1`: 4 stories a day at 01:00, 07:00, 13:00, 19:00 (Task Scheduler "HUGA NEWS 6-hourly"), and "HUGA NEWS resume" finishes a stopped story every hour; the writer's brief is `HOURLY_BRIEF.md`. Pause it by creating `_work/PAUSE`.
- Uploads are public (fb, 2026-12-12). Descriptions follow the owner's edits: two sentences, 3 points, chapters, question, subscribe line, up to 8 hashtags (a Short: 1-2 lines, the full video's link, hashtags). No source list, no voice or tool talk. `describe.py` adds the high-search tags to the description and the video tags.
