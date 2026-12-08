"""Packs site/ into itch/nnok-answer-ball-itch.zip for itch.io. Run from anywhere."""
import zipfile
from pathlib import Path
root = Path(__file__).resolve().parent.parent
skip = {"sw.js", "manifest.webmanifest"}  # only used on our own site
out = root / "itch" / "nnok-answer-ball-itch.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted((root / "site").iterdir()):
        if f.name in skip:
            continue
        if f.name == "index.html":
            z.writestr(f.name, "".join(l for l in f.read_text("utf-8").splitlines(True) if "manifest.webmanifest" not in l))
        else:
            z.write(f, f.name)
print(out, out.stat().st_size)
