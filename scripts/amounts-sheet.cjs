// S3.24: phiếu duyệt THAM SỐ ĐIỀU CHỈNH LƯỢNG CHẤT cho giáo viên.
//   node scripts/amounts-sheet.cjs gen <ra.csv>    sinh phiếu (UTF-8 có BOM, mở bằng Excel) từ src/data/amounts.json
//   node scripts/amounts-sheet.cjs apply <vao.csv> áp phiếu ĐÃ ĐIỀN vào src/data/amounts.json (CHỈ CHẠY TAY, không nằm trong CI/build/test)
// Dòng chưa điền gv_dung_sai bị bỏ qua. "đúng" → reviewed:true (giữ giá trị). "sai" → phải có ít nhất một trong gv_min/gv_max/gv_mac_dinh; áp giá trị rồi reviewed:true.
// Tên và ngày giáo viên bắt buộc nhưng KHÔNG lưu vào repo (công khai). Mọi lỗi → không ghi gì. Giá trị phải qua kiểm an toàn (trần mỗi đơn vị, min<max, mặc định trong khoảng).
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'src', 'data', 'amounts.json');
const HEAD = ['loai', 'ma', 'ten', 'tham_so', 'nhan', 'don_vi', 'min', 'max', 'buoc', 'mac_dinh', 'nguon', 'gv_dung_sai', 'gv_min', 'gv_max', 'gv_mac_dinh', 'gv_ten', 'gv_ngay', 'ghi_chu'];
const CAP = { g: 10, mL: 50, M: 2, 'mức': 1 }; // trần cứng theo đơn vị: giáo viên không thể nới quá mức này bằng phiếu
const SRC_PARAM = 'do coder đặt, minh họa (chưa giáo viên duyệt)';
const q = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const plain = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();

/** Mọi tham số điều chỉnh được: [{code, p}] (p là đối tượng trong JSON, sửa tại chỗ khi apply). */
function paramsOf(cfg) {
  const out = [];
  for (const [code, c] of Object.entries(cfg.cards)) {
    if (c.model === 'ph') out.push({ code, p: c.conc });
    else if (c.model === 'emf' || c.model === 'qual') c.params.forEach((p) => out.push({ code, p }));
    else for (const i of c.inputs) { if (i.kind === 'solution') out.push({ code, p: i.vol }, { code, p: i.conc }); else out.push({ code, p: i.kind === 'solid' ? i.mass : i.vol }); }
  }
  return out;
}
function build(cfg, lib) {
  const name = Object.fromEntries(lib.map((i) => [i.code, i.name]));
  const rows = paramsOf(cfg).map(({ code, p }) => ['tham số', code, name[code] || '', p.id, p.label, p.unit, p.min, p.max, p.step, p.default, p.reviewed ? 'giáo viên đã duyệt' : SRC_PARAM, '', '', '', '', '', '', '']);
  for (const [k, c] of Object.entries(cfg.constants)) rows.push(['hằng số', '', '', k, c.label, c.unit, '', '', '', c.value, c.source + (c.reviewed ? ' (giáo viên đã duyệt)' : ''), '', '', '', '', '', '', '']);
  return '﻿' + [HEAD, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}
function parseCsv(text) {
  const rows = []; let row = [], cell = '', inq = false; const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inq) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += c; }
    else if (c === '"') inq = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
const num = (s) => (s === '' ? null : Number(String(s).replace(',', '.')));
/** Trả {cfg (bản sao đã áp), applied, skipped, errors}. Có lỗi ở bất kỳ dòng nào → errors không rỗng và caller không ghi. */
function apply(cfg0, csv) {
  const cfg = JSON.parse(JSON.stringify(cfg0)), t = parseCsv(csv), errors = [];
  if (!t.length || HEAD.some((h, k) => (t[0][k] || '').trim() !== h)) return { cfg, applied: 0, skipped: 0, errors: ['Tiêu đề cột phải là: ' + HEAD.join(',')] };
  const idx = new Map(paramsOf(cfg).map((x) => [x.code + '|' + x.p.id, x.p]));
  let applied = 0, skipped = 0;
  t.slice(1).forEach((r, k) => {
    const f = Object.fromEntries(HEAD.map((h, c) => [h, (r[c] ?? '').trim()])), at = `dòng ${k + 2} (${f.ma || f.tham_so || '?'})`, bad = (m) => errors.push(`${at}: ${m}`);
    if (!f.gv_dung_sai) { skipped++; return; }
    const v = plain(f.gv_dung_sai); if (v !== 'dung' && v !== 'sai') return bad('gv_dung_sai phải là "đúng" hoặc "sai"');
    if (!f.gv_ten) return bad('thiếu gv_ten (người duyệt)');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.gv_ngay) || Number.isNaN(Date.parse(f.gv_ngay))) return bad('gv_ngay phải dạng YYYY-MM-DD');
    const [mn, mx, df] = [num(f.gv_min), num(f.gv_max), num(f.gv_mac_dinh)];
    if ([mn, mx, df].some((x) => x !== null && !Number.isFinite(x))) return bad('gv_min/gv_max/gv_mac_dinh phải là số');
    if (f.loai === 'hằng số') {
      const c = cfg.constants[f.tham_so]; if (!c) return bad('hằng số không có trong cấu hình');
      if (v === 'sai') { if (df === null || df === 0) return bad('hằng số sai thì gv_mac_dinh phải là giá trị đúng (khác 0)'); c.value = df; }
      c.reviewed = true; applied++; return;
    }
    const p = idx.get(f.ma + '|' + f.tham_so); if (!p) return bad('tham số không có trong cấu hình');
    if (v === 'sai') {
      if (mn === null && mx === null && df === null) return bad('"sai" thì phải điền ít nhất một trong gv_min, gv_max, gv_mac_dinh');
      const n = { min: mn ?? p.min, max: mx ?? p.max, default: df ?? p.default };
      if (!(n.min < n.max) || n.default < n.min || n.default > n.max) return bad('cần min < max và mặc định nằm trong [min, max]');
      if (n.min < 0 || n.max > CAP[p.unit]) return bad(`vượt trần an toàn của đơn vị ${p.unit}: 0 ≤ giá trị ≤ ${CAP[p.unit]}`);
      Object.assign(p, n);
    }
    p.reviewed = true; applied++;
  });
  return { cfg, applied, skipped, errors };
}
module.exports = { build, apply, paramsOf, HEAD, CAP };

if (require.main === module) {
  const [cmd, file] = process.argv.slice(2);
  const cfg = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  if (cmd === 'gen' && file) { const lib = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'library.json'), 'utf8')); fs.writeFileSync(file, build(cfg, lib)); console.log('đã ghi', file); }
  else if (cmd === 'apply' && file) {
    const r = apply(cfg, fs.readFileSync(file, 'utf8'));
    r.errors.forEach((e) => console.error(e));
    if (r.errors.length) { console.error('Có lỗi: không ghi gì. Sửa phiếu rồi chạy lại.'); process.exit(1); }
    fs.writeFileSync(FILE, JSON.stringify(r.cfg, null, 1) + '\n'); console.log('áp', r.applied, 'dòng; bỏ qua (chưa điền)', r.skipped);
  } else { console.error('Dùng: node scripts/amounts-sheet.cjs gen <ra.csv> | apply <vao.csv>'); process.exit(2); }
}
