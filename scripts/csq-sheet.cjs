// Phiếu duyệt hiệu ứng hậu quả (csq) cho 40 thẻ mức ≥3. node scripts/csq-sheet.cjs gen <ra.csv> (UTF-8 có BOM, mở bằng Excel).
// csq (flash|plume|etch|none) là ĐỀ XUẤT của tác giả (csqReviewed:false); chỉ là hình minh họa, không có số lượng/điều kiện. Giáo viên ghi Đúng/Sai + giá trị đúng; nạp ngược bằng tay, KHÔNG lưu tên giáo viên/ngày vào repo.
const fs = require('fs'), path = require('path');
const lib = require('../src/data/library-lite.json'), scenes = require('../src/data/scenes.json');
const q = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s };
const HEAD = ['ma', 'ten', 'lop', 'muc_nguy_hiem', 'csq_de_xuat', 'trang_thai', 'gv_dung_sai', 'gv_csq_dung', 'ghi_chu'];
const rows = lib.filter((i) => i.level >= 3).sort((a, b) => a.grade - b.grade || a.code.localeCompare(b.code))
  .map((i) => [i.code, i.name, i.grade, i.label, scenes[i.code]?.csq ?? '', scenes[i.code]?.csqReviewed ? 'đã duyệt' : 'chưa duyệt', '', '', '']);
const text = '﻿' + [HEAD, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
if (process.argv[2] === 'gen' && process.argv[3]) { fs.writeFileSync(path.resolve(process.argv[3]), text); console.log(`${rows.length} dòng → ${process.argv[3]}`) }
else if (require.main === module) { console.error('Dùng: node scripts/csq-sheet.cjs gen <ra.csv>'); process.exit(2) }
module.exports = { HEAD, rows };
