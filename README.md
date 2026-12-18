# Huga NEWS Studio 🎬

An open-source, automated short-form news video production studio built with Remotion and Python. It turns a sourced script into a 1-minute papercut-style explainer video using a resilient, multi-provider Text-to-Speech (TTS) fallback chain.

**License:** MIT — see [LICENSE](LICENSE).

## Why this project

Huga NEWS Studio turns a written, sourced news script into a branded papercut video without manual editing: narration is generated per beat, captions are word-synced, and the Remotion composition assembles scenes, source chips, and motion graphics. A scripted pipeline handles TTS fallback, audio normalization, and rendering.

## Key features

- **Resilient TTS fallback chain** — automatically switches between providers when a primary API fails, times out, or hits rate limits. The order is set by `TTS_ORDER` in `.env.example`; providers without a key are skipped, and the first provider that voices every beat wins so one video does not mix voices.
- **Streaming audio & WAV fixes** — built-in handling for streaming audio chunks, WAV header corrections, sample-rate/channel normalization, and voice-name normalization across providers.
- **Programmatic video rendering** — modular Remotion (TypeScript/React) scene templates for 1-minute papercut news explainers, including word-synced captions, source chips, breaking/ticker elements, and paper-cut motion graphics.
- **Reproducible pipeline** — scene assembly, audio synchronization, and rendering are scripted; no manual video editing required.
- **Source integrity** — every beat in `content/<story>/script.json` includes narration, scene data, and its source; the source chip is shown on screen. Rules: cite real, reputable sources; no fabricated quotes; no synthetic faces or cloned voices of real people.
- **Free/offline option** — Kokoro (offline, Apache-2.0) is available as a local/offline fallback; cloud providers need API keys. Free plans of some providers (e.g. ReplicaVox, Cartesia) are non-commercial; use a paid plan for monetized videos.
- **Cloud render** — render via GitHub Actions with keys stored only in repository Secrets; the MP4 is available as a workflow artifact.

## Supported TTS providers

The pipeline reads keys from `studio/.env` and falls back in `TTS_ORDER` order. The provider set includes:

- ReplicaVox (`REPLICAVOX_API_KEY`)
- Cartesia (`CARTESIA_API_KEY`)
- Deepgram (`DEEPGRAM_API_KEY`)
- PyAI Speak (`PYAI_API_KEY`)
- Inworld (`INWORLD_API_KEY`)
- Fish Audio (`FISH_API_KEY`, optional `FISH_MODEL`)
- OpenAI TTS (`OPENAI_API_KEY`)
- Google Cloud TTS (`GOOGLE_TTS_API_KEY`)
- Kokoro (`KOKORO_MODEL` / `KOKORO_VOICES`; no key, offline)

Check `studio/.env.example` and `studio/scripts/tts.py` for the exact current list, voice variables, and provider-specific notes. Provider capabilities and plan terms change; verify before relying on a provider for production.

## Architecture overview

```text
content/<story>/script.json
  ├─ beats: narration + scene type/data + source
  ▼
scripts/tts.py (auto fallback)
  ├─ one WAV per beat + word timings
  └─ public/<story>/beat_<n>.wav, src/generated/<story>.json
        ▼
Remotion composition (NewsPreview)
  ├─ scenes: papercut, source chip, ticker/breaking, motion graphics
  ├─ captions synced to word timings
  ▼
npm run studio (preview) / npm run render (out/preview.mp4) / npm run still (out/still.png)
```

Supporting scripts:

- `scripts/align.py` — use a single narration file (e.g. downloaded from a TTS service) and split it into beats from pauses.
- `scripts/make_sfx.sh` — generate the placeholder whoosh/music bed.
- `src/` — Remotion scenes and composition.

## Prerequisites

- Node.js 18+ (Remotion CLI)
- Python 3.10+
- FFmpeg available in `PATH`
- For Kokoro: model files (`kokoro-v1.0.onnx`, `voices-v1.0.bin`) and Python packages (`kokoro-onnx`, `soundfile`)
- For cloud providers: API keys for the providers you use

## Quick Start

1. **Clone**
   ```bash
   git clone https://github.com/mdahammadali/huga-news.git
   cd huga-news
   cd studio
   ```

2. **Install Studio dependencies**
   ```bash
   npm install
   ```

3. **Configure TTS keys**
   ```bash
   cp .env.example .env
   # edit .env and add only the keys/providers you want to use
   ```
   - Put `.env` in `studio/`, not the repository root. It is git-ignored (`studio/.gitignore`).
   - Never commit `.env` or real API keys.
   - `TTS_ORDER` controls fallback order. Empty keys are skipped. The pipeline uses one provider per video to avoid mixing voices.
   - Kokoro needs model files at the paths in `.env.example` (`models/kokoro-v1.0.onnx`, `models/voices-v1.0.bin`) and Python packages:
     ```bash
     python -m pip install kokoro-onnx soundfile
     ```
     (Use a virtual environment if you prefer.)

4. **Prepare a story**
   - Add `content/<story-id>/script.json` with beats. Each beat should include narration text, scene type/data, and the source(s) used.
   - Keep every fact traceable to a listed source; the source chip appears on screen.

5. **Generate narration**
   ```bash
   # auto: try providers in TTS_ORDER, skip missing keys
   python scripts/tts.py content/<story-id>/script.json

   # or choose a provider/voice
   python scripts/tts.py content/<story-id>/script.json --provider kokoro
   python scripts/tts.py content/<story-id>/script.json --provider cartesia --voice <voice-id-or-name>
   ```
   Output: one WAV per beat under `public/<story-id>/beat_<n>.wav`, plus timings under `src/generated/<story-id>.json`.
   - If you already have a single narration file, use `python scripts/align.py content/<story-id>/script.json /path/to/narration.wav`.
   - Run `./scripts/make_sfx.sh` if you want the placeholder sound bed.

6. **Preview and render**
   ```bash
   # Remotion Studio (preview)
   npm run studio

   # Render the NewsPreview composition to out/preview.mp4
   npm run render

   # Render a single frame to out/still.png
   npm run still
   ```
   - On machines where Remotion cannot download Chrome, set `REMOTION_CHROME=/path/to/chrome`.
   - The scripts are defined in `studio/package.json`.

7. **Cloud render with GitHub Actions (optional)**
   - Add provider keys as GitHub repository Secrets (Settings → Secrets and variables → Actions), e.g. `GOOGLE_TTS_API_KEY`, optionally `FISH_API_KEY` or `OPENAI_API_KEY`.
   - Run the "Render news video" workflow, choose the story/provider, and download the MP4 from the run's Artifacts.
   - Keys stay in Secrets; GitHub masks them in logs.

## Project structure

```text
huga-news/
├─ studio/
│  ├─ src/                 # Remotion scenes/composition
│  ├─ content/             # story scripts (script.json per story)
│  ├─ public/              # generated beat audio
│  ├─ scripts/             # tts.py, align.py, make_sfx.sh
│  ├─ models/              # optional Kokoro model files (git-ignored)
│  ├─ .env.example         # copy to .env (git-ignored)
│  ├─ package.json         # studio/render/still scripts
│  └─ remotion.config.ts
└─ README.md
```

## Demo

Add a public 60-second sample video or GIF here once one is rendered. For a local preview, run `npm run studio` (see Quick Start).

## Roadmap

- [x] Core TTS fallback chain and streaming/WAV normalization
- [x] Remotion papercut scenes and word-synced captions
- [ ] Add unit/integration tests for TTS failover and audio alignment
- [ ] Expand reusable papercut motion templates and lower-thirds
- [ ] Docker support for one-command deployment
- [ ] CLI flags for custom aspect ratios (9:16 Shorts / 16:9 Landscape)

## Contributing

Contributions, issues, and feature requests are welcome. Please:

- Check the issues page or open an issue before large changes.
- Keep scripts sourced and factual; no fabricated quotes.
- Do not include real faces, cloned voices, or private/third-party content you do not have rights to use.
- Add/update tests or a reproduction note when behavior changes.
- Never commit `.env` or API keys.

## License

MIT — see [LICENSE](LICENSE).
