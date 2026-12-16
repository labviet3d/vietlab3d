// S3.18: phiếu duyệt nhóm chất cho giáo viên.
//   node scripts/review-sheet.cjs gen  <ra.csv>   sinh phiếu (UTF-8 có BOM, mở bằng Excel) từ src/data/library.json
//   node scripts/review-sheet.cjs apply <vao.csv> áp phiếu ĐÃ ĐIỀN vào library.json (CHỈ CHẠY TAY, không nằm trong CI/build)
// Phiếu chưa điền thì apply không đổi gì. groupReviewed:true chỉ đặt cho dòng giáo viên đã điền đúng/sai VÀ ghi tên + ngày.
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'src', 'data', 'library.json');
const GROUPS = ['Axit', 'Bazơ', 'Kim loại', 'Muối', 'Khí', 'Hữu cơ', 'Khác'];
const HEAD = ['ma', 'ten', 'lop', 'muc_nguy_hiem', 'nhom_suy_luan', 'groups', 'mo_ho', 'ly_do', 'gv_dung_sai', 'gv_nhom_dung', 'gv_ten', 'gv_ngay', 'ghi_chu'];
const BASIS = { eq: 'suy từ chất tham gia của phương trình đầu tiên', name: 'không có phương trình, đoán theo tên' };
const q = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const plain = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();

function build(items) {
  const rows = [...items].sort((a, b) => Number(!!b.groupAmbiguous) - Number(!!a.groupAmbiguous) || a.code.localeCompare(b.code))
    .map((i) => [i.code, i.name, i.grade, i.label, i.group, (i.groups || []).join('; '), i.groupAmbiguous ? 'có' : 'không', BASIS[i.groupBasis] || '', '', '', '', '', '']);
  return '﻿' + [HEAD, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}

function parseCsv(text) {
  const rows = []; let row = [], cell = '', inq = false; const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inq) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += c; }
    else if (c === '"') inq = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

/** Trả về {items (bản sao đã áp), applied, skipped, errors}. Dòng lỗi bị bỏ qua, không áp một phần. */
function apply(items, csv) {
  const t = parseCsv(csv), errors = [], out = items.map((i) => ({ ...i })), byCode = new Map(out.map((i) => [i.code, i]));
  if (!t.length || HEAD.some((h, k) => (t[0][k] || '').trim() !== h)) return { items: out, applied: 0, skipped: 0, errors: ['Tiêu đề cột phải là: ' + HEAD.join(',')] };
  let applied = 0, skipped = 0;
  t.slice(1).forEach((r, k) => {
    const [ma, , , , , , , , dungsai, nhom, ten, ngay] = HEAD.map((_, c) => (r[c] ?? '').trim());
    const bad = (m) => errors.push(`dòng ${k + 2} (${ma || '?'}): ${m}`);
    if (!dungsai) { skipped++; return; }
    const it = byCode.get(ma); if (!it) return bad('mã không có trong thư viện');
    const v = plain(dungsai); if (v !== 'dung' && v !== 'sai') return bad('gv_dung_sai phải là "đúng" hoặc "sai"');
    if (!ten) return bad('thiếu gv_ten (người duyệt)');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay) || Number.isNaN(Date.parse(ngay))) return bad('gv_ngay phải dạng YYYY-MM-DD');
    if (v === 'sai') {
      const g = GROUPS.find((x) => plain(x) === plain(nhom)); if (!g) return bad('nhóm sai thì gv_nhom_dung phải là một trong: ' + GROUPS.join(', '));
      it.group = g; if (!(it.groups || []).includes(g)) it.groups = [...(it.groups || []), g];
    }
    it.groupReviewed = true; applied++;
  });
  return { items: out, applied, skipped, errors };
}
module.exports = { build, apply, HEAD, GROUPS };

if (require.main === module) {
  const [cmd, file] = process.argv.slice(2);
  const items = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  if (cmd === 'gen' && file) { fs.writeFileSync(file, build(items)); console.log('đã ghi', file, items.length, 'dòng'); }
  else if (cmd === 'apply' && file) {
    const r = apply(items, fs.readFileSync(file, 'utf8'));
    r.errors.forEach((e) => console.error(e));
    if (r.errors.length) { console.error('Có lỗi: không ghi gì. Sửa phiếu rồi chạy lại.'); process.exit(1); }
    fs.writeFileSync(FILE, JSON.stringify(r.items, null, 1) + '\n'); console.log('áp', r.applied, 'dòng; bỏ qua (chưa điền)', r.skipped);
  } else { console.error('Dùng: node scripts/review-sheet.cjs gen <ra.csv> | apply <vao.csv>'); process.exit(2); }
}
