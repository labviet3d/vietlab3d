"""Tach cac khoi <script> cua ban HTML phat thao ra legacy/js/<ten>.js + legacy/manifest.json.
Chay: python3 -I scripts/extract-legacy.py ["docs/chemistry-lab-standalone (3).html"]"""
import json, re, sys
from pathlib import Path

src = Path(sys.argv[1] if len(sys.argv) > 1 else "docs/chemistry-lab-standalone (3).html")
out = Path("legacy/js"); out.mkdir(parents=True, exist_ok=True)
html = src.read_text(encoding="utf8")
manifest = []
for i, m in enumerate(re.finditer(r"<script([^>]*)>(.*?)</script>", html, re.S)):
    body = m.group(2)
    if "Three.js Authors" in body[:200]:
        name = "three.min.js"
    else:
        h = re.match(r"\s*/\*\s*([\w.-]+\.js)\b", body)
        if not h:
            sys.exit(f"khoi script #{i}: khong co ten file trong comment dau")
        name = h.group(1)
    if any(e["file"] == name for e in manifest):
        sys.exit(f"trung ten {name}")
    (out / name).write_text(body, encoding="utf8")
    manifest.append({"order": i, "file": name, "bytes": len(body.encode("utf8"))})
Path("legacy/manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf8")
print(f"{len(manifest)} khoi -> legacy/js")
