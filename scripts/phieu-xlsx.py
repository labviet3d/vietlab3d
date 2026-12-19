"""Đổi phieu-gop-y-2D.csv (UTF-8 BOM) thành .xlsx 2 sheet: "Phiếu" và "Hướng dẫn". Không cần thư viện ngoài.
Dùng: python3 -I scripts/phieu-xlsx.py <phieu-gop-y-2D.csv> <ra.xlsx>"""
import csv, sys, zipfile
from xml.sax.saxutils import escape

GUIDE = [
    "HƯỚNG DẪN GÓP Ý VIDEO CẢNH 2D (bước 2. Quan sát)",
    "1. Mở video có tên ghi ở cột \"Tên file video\" (cùng thứ tự với phiếu). Video chạy hết phản ứng, cuối video có 1 giây tiêu đề ghi mã thẻ và tên thí nghiệm.",
    "2. Cột \"Đúng hiện tượng?\": ghi Đúng / Sai / Cần sửa. Chỉ cần ghi theo kiến thức Hóa học; hình vẽ chỉ là minh họa, không cần đúng tỉ lệ.",
    "3. Cột \"Điểm cần sửa cụ thể\": ghi ngắn gọn, kèm mốc thời gian trong video. Ví dụ: 0:05 kết tủa phải màu nâu đỏ; 0:08 khí thoát ra phải không màu; thứ tự cho chất vào ống sai.",
    "4. Có thể ghi thêm dụng cụ, thao tác, thứ tự, khí, kết tủa, màu dung dịch ở cột \"Ghi chú giáo viên\". Không cần ghi tên người góp ý.",
]

def col(i):
    s = ""
    i += 1
    while i: i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s

def sheet(rows, widths, bold_first=True):
    out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>']
    out += [f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>' for i, w in enumerate(widths)]
    out.append('</cols><sheetData>')
    for r, row in enumerate(rows):
        out.append(f'<row r="{r+1}">')
        for c, v in enumerate(row):
            st = 1 if (r == 0 and bold_first) else 2
            out.append(f'<c r="{col(c)}{r+1}" t="inlineStr" s="{st}"><is><t xml:space="preserve">{escape(str(v))}</t></is></c>')
        out.append('</row>')
    out.append('</sheetData></worksheet>')
    return "".join(out)

src, dst = sys.argv[1], sys.argv[2]
rows = list(csv.reader(open(src, encoding="utf-8-sig", newline="")))
styles = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
  '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs></styleSheet>')
with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>')
    z.writestr("_rels/.rels", '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    z.writestr("xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Phiếu" sheetId="1" r:id="rId1"/><sheet name="Hướng dẫn" sheetId="2" r:id="rId2"/></sheets></workbook>')
    z.writestr("xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    z.writestr("xl/styles.xml", styles)
    z.writestr("xl/worksheets/sheet1.xml", sheet(rows, [12, 6, 50, 38, 14, 18, 45, 30, 12, 50]))
    z.writestr("xl/worksheets/sheet2.xml", sheet([[g] for g in GUIDE], [140]))
print(f"{dst}: {len(rows) - 1} dòng phiếu + sheet Hướng dẫn")
