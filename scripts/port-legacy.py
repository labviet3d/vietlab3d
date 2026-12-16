"""Chuyen nguyen van grading/questions/calc-bank tu legacy/js sang src/core/legacy/*.ts (SINH TU DONG, khong sua tay).
Chay: python3 -I scripts/port-legacy.py"""
import re
from pathlib import Path

OUT = Path("src/core/legacy"); OUT.mkdir(parents=True, exist_ok=True)
HEAD = "// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/{src}. Không sửa tay.\n// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.\n// @ts-nocheck\n/* eslint-disable */\n"
SPEC = {
    "opsCore": ("ops-core.js", "OC", "import { SC } from './sceneCore'\nimport apparatusList from '../../data/apparatus.json'\nconst apparatusById: any = Object.fromEntries((apparatusList as any[]).map((a) => [a.id, a]))\n", "export const opsCore: any = OC\n", []),
    "util": ("util.js", "U", "", "export const U = U_\nexport const plainText = U_.plainText\n", ["CL.util = U;"]),
    "grading": ("grading.js", "G", "import { U } from './compat'\n", "export const grading: any = G\n", ["CL.grading = G;"]),
    "calcBank": ("calc-bank.js", "B", "import { D, R, U } from './compat'\n", "export const calcBank: any = B\nexport const calcGen: any = G\n", ["CL.calcBank = B;", "CL._calcGen = G;"]),
    "questions": ("questions.js", "Q", "import { D, R, S, U } from './compat'\nimport { calcBank as B } from './calcBank'\n", "export const questions: any = Q\n", ["CL.questions = Q;"]),
}
for name, (src, _, imports, exports, drops) in SPEC.items():
    s = Path("legacy/js", src).read_text(encoding="utf8")
    s = re.sub(r"^\s*/\*.*?\*/\s*", "", s, count=1, flags=re.S)  # comment dau
    s = s.replace("(function (root) {\n  'use strict';\n", "", 1)
    s = re.sub(r"\s*var CL = root\.CL = root\.CL \|\| \{\};\n", "\n", s, count=1)
    s = re.sub(r"\s*var (D = CL\.data[^;]*|U = CL\.util);\n", "\n", s, count=1)
    if name == "opsCore":
        s = s.replace("var OC = CL.opsCore = {};", "var OC: any = {};").replace("var SC = CL.scene;", "").replace("CL.apparatusById", "apparatusById")
        s = s.replace("(CL.apparatusById &&", "(")
    for d in drops: s = s.replace(d, "")
    s = re.sub(r"\}\)\(typeof window[^\n]*\n?\s*$", "", s.rstrip())
    s = s.rstrip()
    if name == "util": s = s.replace("var U = {", "const U_ = {", 1)
    if name == "calcBank": s = s.replace("var B = {};", "const B = {};", 1)
    Path(OUT, name + ".ts").write_text(HEAD.format(src=src) + imports + "\n" + s + "\n" + exports, encoding="utf8")
    print(name, len(s))

# sceneCore: phan thuan cua scene.js (norm/merge/blend/DEF) cho ops-core
sc = Path("legacy/js/scene.js").read_text(encoding="utf8").split("\n")
body = "\n".join(sc[9:42])  # tu 'var W = ...' den het merge()
Path(OUT, "sceneCore.ts").write_text(HEAD.format(src="scene.js (dong 10-42)") + "const CL: any = {}\n" + body + "\nexport const SC = { norm, merge, blend, DEF }\n", encoding="utf8")
