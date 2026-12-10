"""Download a story's footage/images listed under "assets" into public/ (skips files already there).

Usage: python scripts/assets.py content/<id>/script.json
"""
import json, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
story = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
for a in story.get("assets", []):
    dst = ROOT / "public" / a["path"]
    if dst.exists() and dst.stat().st_size > 0:
        print(f"ok   {a['path']}")
        continue
    dst.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(a["url"], headers={"User-Agent": "huga-studio/1.0"})
    dst.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    print(f"got  {a['path']} ({dst.stat().st_size // 1024} KB)")
