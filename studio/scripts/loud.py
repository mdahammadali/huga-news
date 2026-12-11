"""Bring a finished MP4 to YouTube loudness (-14 LUFS, two-pass). The picture is copied untouched.
   python scripts/loud.py out/<id>.mp4"""
import json, os, re, subprocess, sys

f = sys.argv[1]
tmp = f + ".loud.mp4"
T = "loudnorm=I=-14:TP=-1.5:LRA=11"
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-vn", "-af", T + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace")
m = json.loads(re.search(r"\{[^{}]*input_i[^{}]*\}", r.stderr)[0])
af = f"{T}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, "-c:v", "copy", "-af", af, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
os.replace(tmp, f)
print(f"{f}: {m['input_i']} -> -14 LUFS")
