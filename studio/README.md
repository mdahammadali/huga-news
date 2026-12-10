# HUGA NEWS Studio (Remotion)

**Read [RULES.md](RULES.md) first: the house style every video follows by default** (broadcast frame, real
photos/footage on every beat, real soundbites, social-post cards, paid voice first).

Turns a sourced news script into a branded, papercut-style HUGA NEWS video.

## What's in v1
- `content/<story>/script.json`: the story. Each beat has narration text, a scene type, scene data and the source it comes from. Every fact must trace to a listed source.
- `scripts/tts.py`: narration, one WAV per beat. `--provider kokoro` (free, offline, Apache-2.0) `--provider openai` (needs `OPENAI_API_KEY`, voice `ash` by default) or `--provider fish` (Fish Audio cloud, needs `FISH_API_KEY`; `FISH_MODEL=s3-pro-free` for free testing, `--voice <reference_id>` to pick a voice).
- `scripts/align.py`: use one narration file instead (e.g. downloaded from openai.fm). Splits it into beats from the pauses.
- `scripts/make_sfx.sh`: synthesises the placeholder whoosh and music bed.
- `src/`: Remotion video. Papercut scenes (`src/scenes`), HUGA bug, BREAKING ticker, word-synced captions, source chip, red-white-navy paper wipes, film grain.

## Voices and automatic fallback
`python scripts/tts.py <script.json>` uses `--provider auto` by default: it tries the providers in
`TTS_ORDER` (default `replicavox,cartesia,deepgram,pyai,fish,openai,google,kokoro`), skips any without a key in `.env`,
and keeps the first one that voices every beat, so one video never mixes voices. Kokoro (free, offline)
is the last resort. Pick a voice per provider with `REPLICAVOX_VOICE`, `CARTESIA_VOICE` (name or id), etc.
Free plans of ReplicaVox and Cartesia are non-commercial; use a paid plan for monetized videos.

## Make a video
```bash
cd studio
npm install
./scripts/make_sfx.sh
# voice: pick one
python scripts/tts.py content/jobs-nov-2026/script.json --provider kokoro   # needs KOKORO_MODEL/KOKORO_VOICES files
python scripts/align.py content/jobs-nov-2026/script.json ~/Downloads/openai-fm.wav
# preview and render
npm run studio
npx remotion render src/index.ts NewsPreview out/preview.mp4
```
Kokoro model files: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the
[kokoro-onnx releases](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).

### Exact word timing (recommended)
Every on-screen element is cued to the word that introduces it. `pip install faster-whisper` once; `tts.py`
then transcribes each clip (model `WHISPER_MODEL`, default `base.en`, CPU) and maps the real word times onto
the script. Without it the times are estimated from text length. Set `WORD_SYNC=off` to skip.

### Story media (photos, b-roll, soundbites)
`python scripts/media.py content/<id>/script.json` fetches everything listed under `"media_sources"`
(Wikimedia Commons files with their licence, direct clip links, official press-conference video via yt-dlp,
soundbites cut by phrase with faster-whisper) and writes `public/<id>/media/manifest.json`.

### Story footage (older stories)
`python scripts/assets.py content/<id>/script.json` downloads the clips listed under `"assets"` into `public/`.

### Jensen Huang Senate hearing (Dec 2026)
```bash
python scripts/assets.py content/jensen-senate-dec-2026/script.json
python scripts/tts.py content/jensen-senate-dec-2026/script.json
npx remotion render src/index.ts JensenSenate out/jensen-senate.mp4
```
Scene kit for new stories (`src/scenes/kit`): `hearing`, `timeline`, `network`, `quote` (quote words appear as
they are spoken; set `"captions": false` on the beat), `senators`, `market`, `checklist`, `next`.

On machines without Remotion's Chrome download, set `REMOTION_CHROME=/path/to/chrome`.

## Render in the cloud with your keys (GitHub Actions)
Keys live only in GitHub repo Secrets: Settings → Secrets and variables → Actions → New repository secret
(`GOOGLE_TTS_API_KEY`, optionally `FISH_API_KEY`, `OPENAI_API_KEY`). Then Actions → "Render news video" →
Run workflow → pick story and provider. The MP4 appears under the run's Artifacts. Nobody, including
Claude, sees the key: GitHub masks it in logs.

For local runs copy `.env.example` to `.env` and fill it in (`.env` is git-ignored).

## Rules
- Scripts cite real, reputable sources; the source chip shows on every beat.
- No fabricated quotes. No synthetic faces or cloned voices of real people.

### Fed rate hike (Dec 2026)
```bash
pip install yt-dlp faster-whisper   # once
python scripts/media.py content/fed-hike-dec-2026-long/script.json
python scripts/tts.py content/fed-hike-dec-2026-long/script.json
npx remotion render src/index.ts FedHike out/fed-hike.mp4 --gl=angle --concurrency=8
```
