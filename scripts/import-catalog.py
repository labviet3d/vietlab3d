# Rebuilds src/data/catalog.json from the hazard-bank docx (summary table only). Run: python3 -I scripts/import-catalog.py
import zipfile, re, json
SRC = "docs/thí nghiệm nguy hiểm 10,11,12.docx"
LEVELS = {"1": "SAFE_DEMO", "2": "SUPERVISED", "3": "VIRTUAL_ONLY", "4": "HIGH_RISK"}
x = zipfile.ZipFile(SRC).read("word/document.xml").decode()
tbl = re.search(r"<w:tbl>.*?</w:tbl>", x[x.find("BẢNG TỔNG HỢP"):], re.S).group(0)
def cell(c): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", c.replace("</w:p>", " "))).strip()
out = []
for r in re.findall(r"<w:tr[ >].*?</w:tr>", tbl, re.S)[1:]:
    c = [cell(m) for m in re.findall(r"<w:tc>.*?</w:tc>", r, re.S)]
    if len(c) < 10: continue
    out.append({"id": f"hb-{int(c[0]):02d}", "source": "hazard-bank", "grade": int(c[1]), "chapter": c[2], "lesson": c[3],
                "name": c[4], "equation": c[5], "hazardousSubstances": c[6], "phenomenon": c[7],
                "level": LEVELS[c[8]], "learningForm": c[9], "reviewed": False})
json.dump(out, open("src/data/catalog.hazard-bank.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "profiles")
