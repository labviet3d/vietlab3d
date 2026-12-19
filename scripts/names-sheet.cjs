// Phiếu duyệt TÊN CHẤT (src/data/substance-names.json) cho giáo viên.
//   node scripts/names-sheet.cjs gen <ra.csv>     sinh phiếu (UTF-8 có BOM)
//   node scripts/names-sheet.cjs apply <vao.csv>  áp phiếu đã điền (CHỈ CHẠY TAY, không nằm trong CI/build/test)
// gv_dung_sai: "đúng" → reviewed:true; "sai" → bắt buộc gv_ten_dung (tên thay thế). Dòng chưa điền bị bỏ qua.
// gv_ten (người duyệt) và gv_ngay bắt buộc nhưng KHÔNG lưu vào repo công khai. Có lỗi ở bất kỳ dòng nào → không ghi gì.
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'src', 'data', 'substance-names.json');
const HEAD = ['cong_thuc', 'ten', 'nguon_ma_the', 'trang_thai', 'gv_dung_sai', 'gv_ten_dung', 'gv_ten', 'gv_ngay'];
const q = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const plain = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();
const parseCsv = (text) => {
  const rows = []; let row = [], cell = '', inq = false; const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (inq) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += c; }
    else if (c === '"') inq = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cell += c; }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row); return rows;
};
function build(names) {
  const rows = Object.entries(names).map(([f, v]) => [f, v.name, v.sources.join(' '), v.reviewed ? 'giáo viên đã duyệt' : 'chưa duyệt (tách tự động từ trường hazard của thẻ)', '', '', '', '']);
  return '﻿' + [HEAD, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}
function apply(names0, csv) {
  const names = JSON.parse(JSON.stringify(names0)), t = parseCsv(csv), errors = []; let applied = 0, skipped = 0;
  if (!t.length || HEAD.some((h, k) => (t[0][k] || '').trim() !== h)) return { names, applied, skipped, errors: ['Tiêu đề cột phải là: ' + HEAD.join(',')] };
  t.slice(1).forEach((r, k) => {
    const f = Object.fromEntries(HEAD.map((h, c) => [h, (r[c] ?? '').trim()])), at = `dòng ${k + 2} (${f.cong_thuc || '?'})`, bad = (m) => errors.push(`${at}: ${m}`);
    if (!f.gv_dung_sai) { skipped++; return; }
    const v = plain(f.gv_dung_sai); if (v !== 'dung' && v !== 'sai') return bad('gv_dung_sai phải là "đúng" hoặc "sai"');
    if (!f.gv_ten) return bad('thiếu gv_ten (người duyệt)');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.gv_ngay) || Number.isNaN(Date.parse(f.gv_ngay))) return bad('gv_ngay phải dạng YYYY-MM-DD');
    const e = names[f.cong_thuc]; if (!e) return bad('công thức không có trong bảng');
    if (v === 'sai') { if (!f.gv_ten_dung) return bad('"sai" thì phải điền gv_ten_dung'); e.name = f.gv_ten_dung; }
    e.reviewed = true; applied++;
  });
  return { names, applied, skipped, errors };
}
module.exports = { build, apply, HEAD };
if (require.main === module) {
  const [cmd, file] = process.argv.slice(2), names = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  if (cmd === 'gen' && file) { fs.writeFileSync(file, build(names)); console.log('đã ghi phiếu', file, '(' + Object.keys(names).length + ' dòng)'); }
  else if (cmd === 'apply' && file) {
    const r = apply(names, fs.readFileSync(file, 'utf8')); r.errors.forEach((e) => console.error(e));
    if (r.errors.length) { console.error('Có lỗi: không ghi gì.'); process.exit(1); }
    fs.writeFileSync(FILE, JSON.stringify(r.names, null, 1) + '\n'); console.log('áp', r.applied, 'dòng; bỏ qua', r.skipped);
  } else { console.error('Dùng: node scripts/names-sheet.cjs gen <ra.csv> | apply <vao.csv>'); process.exit(2); }
}
