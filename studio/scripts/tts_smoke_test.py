"""Smoke test for the TTS failover chain in scripts/tts.py.

No API keys and no network: providers are replaced with fakes that either
succeed or fail, so the test covers skip/fallback/stop rules and output
normalisation. Requires ffmpeg (used by tts.normalise).

Run from studio/:  python scripts/tts_smoke_test.py
Exit code 0 = all checks passed.
"""
from __future__ import annotations

import json
import math
import os
import shutil
import struct
import sys
import tempfile
import wave
from contextlib import contextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tts  # noqa: E402

SR = 24000
BEATS = [
    {"text": "First beat for the smoke test."},
    {"text": "Second beat stays short."},
]

RESULTS: list[tuple[str, bool, str]] = []


def write_wav(path: Path, seconds: float = 0.6) -> Path:
    """Write a tiny valid mono 24 kHz PCM WAV (no dependencies)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    n = int(SR * seconds)
    frames = bytearray()
    for i in range(n):
        value = int(6000 * math.sin(2 * math.pi * 440 * i / SR))
        frames += struct.pack("<h", max(-32768, min(32767, value)))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))
    return path


def fake_provider(name, fail=False, seconds=0.6, calls=None):
    """Stand-in for a provider: writes one WAV per beat, or raises."""
    def _beats(beats, outdir, voice):
        if calls is not None:
            calls.append(name)
        if fail:
            raise RuntimeError(f"{name}: simulated outage")
        outdir.mkdir(parents=True, exist_ok=True)
        return [(write_wav(outdir / f"beat_{i}.wav", seconds), None) for i in range(len(beats))]
    return _beats


@contextmanager
def temp_out():
    with tempfile.TemporaryDirectory() as td:
        yield Path(td)


class env:
    """Temporarily set/clear environment variables (None removes them)."""
    def __init__(self, **values):
        self._values = values
        self._saved: dict[str, str | None] = {}

    def __enter__(self):
        for key, value in self._values.items():
            self._saved[key] = os.environ.get(key)
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
        return self

    def __exit__(self, *exc):
        for key, value in self._saved.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
        return False


class providers:
    """Temporarily replace tts.PROVIDERS (run_auto reads it at call time)."""
    def __init__(self, mapping):
        self._mapping = mapping
        self._original = None

    def __enter__(self):
        self._original = tts.PROVIDERS
        tts.PROVIDERS = self._mapping
        return self

    def __exit__(self, *exc):
        tts.PROVIDERS = self._original
        return False


def check(name, fn):
    try:
        fn()
    except Exception as exc:  # noqa: BLE001 - report every check, keep going
        RESULTS.append((name, False, str(exc)))
        print(f"FAIL  {name}: {exc}")
    else:
        RESULTS.append((name, True, ""))
        print(f"ok    {name}")


def test_auto_skips_keyless():
    calls = []
    mapping = {
        "alpha": (fake_provider("alpha", calls=calls), "ALPHA_KEY", None),
        "beta": (fake_provider("beta", calls=calls), "BETA_KEY", None),
        "gamma": (fake_provider("gamma", calls=calls), "GAMMA_KEY", None),
    }
    with env(TTS_ORDER="alpha,beta,gamma", ALPHA_KEY="", BETA_KEY="x", GAMMA_KEY="x"):
        with providers(mapping):
            with temp_out() as out:
                name, res = tts.run_auto(BEATS, out)
    assert name == "beta", name
    assert len(res) == 2, len(res)
    assert "alpha" not in calls and "gamma" not in calls, calls


def test_auto_falls_back_after_failure():
    calls = []
    mapping = {
        "alpha": (fake_provider("alpha", fail=True, calls=calls), "ALPHA_KEY", None),
        "beta": (fake_provider("beta", calls=calls), "BETA_KEY", None),
    }
    with env(TTS_ORDER="alpha,beta", ALPHA_KEY="x", BETA_KEY="x"):
        with providers(mapping):
            with temp_out() as out:
                name, _ = tts.run_auto(BEATS, out)
    assert name == "beta", name
    assert calls == ["alpha", "beta"], calls


def test_auto_stops_at_first_success():
    calls = []
    mapping = {
        "alpha": (fake_provider("alpha", calls=calls), "ALPHA_KEY", None),
        "beta": (fake_provider("beta", calls=calls), "BETA_KEY", None),
        "gamma": (fake_provider("gamma", calls=calls), "GAMMA_KEY", None),
    }
    with env(TTS_ORDER="alpha,beta,gamma", ALPHA_KEY="x", BETA_KEY="x", GAMMA_KEY="x"):
        with providers(mapping):
            with temp_out() as out:
                name, _ = tts.run_auto(BEATS, out)
    assert name == "alpha", name
    assert calls == ["alpha"], calls


def test_auto_all_fail_exits():
    mapping = {
        name: (fake_provider(name, fail=True), f"{name.upper()}_KEY", None)
        for name in ("alpha", "beta")
    }
    with env(TTS_ORDER="alpha,beta", ALPHA_KEY="x", BETA_KEY="x"):
        with providers(mapping):
            with temp_out() as out:
                try:
                    tts.run_auto(BEATS, out)
                except SystemExit as exc:
                    assert "all voice providers failed" in str(exc.code), exc.code
                else:
                    raise AssertionError("expected SystemExit")


def test_explicit_provider_without_key_exits():
    with env(PYAI_API_KEY=None):
        with temp_out() as out:
            try:
                tts.produce("pyai", BEATS, out, None)
            except SystemExit as exc:
                assert "PYAI_API_KEY" in str(exc.code), exc.code
            else:
                raise AssertionError("expected SystemExit")


def test_normalise_rejects_too_short_clip():
    with temp_out() as out:
        clip = write_wav(out / "beat_0.wav", seconds=0.1)
        try:
            tts.normalise([(clip, None)], BEATS[:1])
        except RuntimeError as exc:
            assert "implausible duration" in str(exc), exc
        else:
            raise AssertionError("expected RuntimeError")


def test_main_end_to_end_auto():
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        script = root / "content" / "smoke" / "script.json"
        script.parent.mkdir(parents=True)
        script.write_text(json.dumps({"id": "smoke", "beats": BEATS}), encoding="utf-8")

        calls = []
        mapping = {
            "alpha": (fake_provider("alpha", fail=True, calls=calls), "ALPHA_KEY", None),
            "beta": (fake_provider("beta", calls=calls), "BETA_KEY", None),
        }
        old_root = tts.ROOT
        tts.ROOT = root
        try:
            with env(TTS_ORDER="alpha,beta", ALPHA_KEY="x", BETA_KEY="x"):
                with providers(mapping):
                    old_argv = sys.argv
                    sys.argv = ["tts.py", str(script), "--provider", "auto"]
                    try:
                        tts.main()
                    finally:
                        sys.argv = old_argv
            generated = json.loads((root / "src" / "generated" / "smoke.json").read_text(encoding="utf-8"))
            assert generated["provider"] == "beta", generated["provider"]
            assert len(generated["beats"]) == 2, len(generated["beats"])
            for beat in generated["beats"]:
                audio = root / "public" / "smoke" / Path(beat["audio"]).name
                assert audio.exists(), audio
        finally:
            tts.ROOT = old_root


def main():
    if not shutil.which("ffmpeg"):
        print("FAIL  ffmpeg not found; install FFmpeg and run again.")
        return 1
    checks = [
        ("auto skips providers without a key", test_auto_skips_keyless),
        ("auto falls back after a provider failure", test_auto_falls_back_after_failure),
        ("auto stops at the first success (one voice per video)", test_auto_stops_at_first_success),
        ("auto exits when every provider fails", test_auto_all_fail_exits),
        ("explicit provider without a key exits", test_explicit_provider_without_key_exits),
        ("normalise rejects an implausibly short clip", test_normalise_rejects_too_short_clip),
        ("end-to-end main() uses the fallback provider", test_main_end_to_end_auto),
    ]
    for name, fn in checks:
        check(name, fn)
    failed = sum(1 for _, ok, _ in RESULTS if not ok)
    print(f"\n{len(RESULTS) - failed}/{len(RESULTS)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
