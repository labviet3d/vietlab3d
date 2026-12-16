// S3.16: gan "nhom chat" cho 110 muc thu vien, suy tu CHAT THAM GIA that (phuong trinh dau tien) va ghi vao src/data/library.json.
// Chay sau export-library.cjs: node scripts/classify-groups.cjs. Mac dinh moi muc groupReviewed:false (giao vien phai duyet).
// Quy tac: nhom cua chat tham gia dau tien (khong tinh nuoc) trong phuong trinh phan ung dau tien; neu cac chat tham gia thuoc >=2 nhom
// thi groupAmbiguous:true. Khong co phuong trinh phan ung -> doan theo ten (groupBasis:'name'), luon groupAmbiguous:true.
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'src', 'data', 'library.json');
const lib = JSON.parse(fs.readFileSync(file, 'utf8'));

const METALS = new Set(['Li', 'Na', 'K', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag', 'Ba', 'Pb', 'Mn', 'Sn', 'Au', 'Hg', 'Cr', 'Ni']);
const GAS_ELEM = new Set(['H2', 'O2', 'N2', 'Cl2', 'F2', 'O3']);
const GAS_COMP = new Set(['CO2', 'CO', 'SO2', 'SO3', 'NO', 'NO2', 'N2O4', 'N2O', 'NH3', 'H2S', 'HCl↑']);
const ACID = /^H\d*(Cl|Br|I|F|SO4|SO3|NO3|NO2|CO3|ClO|PO4|S2O3|CN|COOH)$|^H\d*[A-Z][a-z]?\d*O\d+$/;
// Đếm nguyên tử (hỗ trợ ngoặc tròn/vuông, hệ số sau ngoặc); null nếu không đọc được.
function atoms(f) {
  let i = 0;
  const num = () => { const st = i; while (i < f.length && /\d/.test(f[i])) i++; return i > st ? parseInt(f.slice(st, i), 10) : 1; };
  const grp = (close) => {
    const a = {};
    while (i < f.length) {
      const c = f[i];
      if (c === ')' || c === ']') { if (close) { i++; return a; } return null; }
      if (c === '(' || c === '[') { i++; const inner = grp(c === '(' ? ')' : ']'); if (!inner) return null; const k = num(); for (const e in inner) a[e] = (a[e] || 0) + inner[e] * k; }
      else if (/[A-Z]/.test(c)) { let el = c; i++; if (i < f.length && /[a-z]/.test(f[i])) el += f[i++]; a[el] = (a[el] || 0) + num(); }
      else return null;
    }
    return close ? null : a;
  };
  return grp(null);
}
function clean(f) { return f.replace(/[↑↓]/g, '').replace(/_n$/, '').replace(/^n(?=[A-Z(\[])/, '').replace(/\(-|-\)|[-=]/g, '').trim(); } // bỏ n của polymer, liên kết đôi/đơn chỉ để dễ đọc
function groupOfSpecies(raw) {
  const f = clean(raw);
  if (!f || f === 'H2O') return null;
  if (f === 'H^+') return 'Axit';
  if (/\^/.test(f)) { // ion
    if (/^[A-Z][a-z]?\d*\^\d*\+$/.test(f) && METALS.has(f.replace(/\d*\^.*/, ''))) return 'Muối';
    if (/\^\d*-$/.test(f) || /NH4\^\+/.test(f)) return 'Muối';
    return 'Khác';
  }
  if (f === 'H2O2' || f === 'H2O') return 'Khác';
  if (METALS.has(f)) return 'Kim loại';
  if (GAS_ELEM.has(f) || GAS_COMP.has(f)) return 'Khí';
  const at = atoms(f.replace(/\[\w\W]*\]OH$/, f));
  const els = at ? Object.keys(at) : [];
  if (at && at.C && !/^(Ca\(HCO3\)2|NaHCO3|NH4HCO3|H2CO3|CaCO3|Na2CO3|CaC2|C2Ag2)$/.test(f) && (at.H || /COO/.test(f))) return 'Hữu cơ';
  if (f === 'C' || f === 'S' || f === 'Br2' || f === 'I2') return 'Khác'; // phi kim rắn/lỏng, không thuộc enum
  if (ACID.test(f)) return 'Axit';
  if (/(^|\))OH\d*$|\(OH\)\d*$|^(Li|Na|K|Ca|Ba)OH$|\[.*\]OH$|Na\[Al\(OH\)4\]/.test(f) && !/\^/.test(f)) return 'Bazơ';
  if (at && els.length === 2 && at.O && !at.H) return 'Khác'; // oxit
  if (/^(NH4|[A-Z][a-z]?\d*\(?NH4)/.test(f) || /^[A-Z]/.test(f)) return 'Muối';
  return 'Khác';
}
function splitSide(side) { return side.split(' + ').map((t) => t.trim().replace(/^\d*\s*/, '')).filter(Boolean); }
function reactants(eq) {
  const m = eq.match(/\s*(->|<=>)(?:\[[^\]]*\])?\s*/);
  return m ? splitSide(eq.slice(0, m.index)) : null;
}
// Đoán theo tên khi không có phương trình phản ứng (7 mục): chỉ để dự phòng, luôn ambiguous.
function byName(name) {
  const n = name.toLowerCase();
  if (/protein|tinh bột|polymer|glucose|saccharose|slime|xà phòng|ester/.test(n)) return 'Hữu cơ';
  if (/mạ đồng|ăn mòn|ngọn lửa/.test(n)) return 'Kim loại';
  if (/iodine|hexane/.test(n)) return 'Khác';
  return 'Khác';
}
// Bản đoán theo tên của coder-2 (src/ui/groups.ts, nhánh ui-u0) để đếm số mục khác nhau.
const C2 = [['Hữu cơ', /methane|butane|ethylene|acetylene|benzene|ethanol|phenol|aldehyde|ester|chất béo|xà phòng|cellulose|aniline|polymer|trùng|glucose|saccharose|tinh bột|glycine|glutamic|lysine|protein|glycerol|acetic|citric|ethyl|hexane|đường|hydrocarbon|vinyl|poly|nitro hóa/i],
  ['Axit', /acid|hcl|(^|[^\p{L}])ph([^\p{L}]|$)|quỳ tím/iu], ['Bazơ', /hydroxide|naoh|kiềm|(^|[^\p{L}])base([^\p{L}]|$)|bazơ/iu],
  ['Kim loại', /^(sắt|kẽm|đồng|magnesium|aluminium|iron|đinh|lưu huỳnh)|^sodium (tác dụng|cháy)|kim loại|điện phân|pin điện|mạ đồng/i],
  ['Khí', /chlorine|hydrogen|fluorine|nitrogen|oxygen|ammonia|(^|[^\p{L}])khí([^\p{L}]|$)|co₂|sulfur dioxide|sulfur trioxide|monoxide|dioxide/iu],
  ['Muối', /sulfate|chloride|nitrate|carbonate|iodide|bromide|muối|kmno|cuso|nacl|silver|chromate|ammonium|potassium|thiosulfate|borax/i]];
const c2 = (name) => (C2.find(([, re]) => re.test(name)) || ['Khác'])[0];

const any = {}, stats = {}, diffs = [], amb = [];
for (const it of lib) {
  const rx = it.eqs.map(reactants).find((r) => r && r.length);
  let group, basis, ambiguous, all;
  if (rx) {
    const gs = rx.map(groupOfSpecies).filter(Boolean);
    if (gs.length) { group = gs[0]; basis = 'eq'; all = [...new Set(gs)]; ambiguous = all.length > 1; }
  }
  if (!group) { group = byName(it.name); basis = 'name'; ambiguous = true; all = [group]; }
  it.group = group; it.groups = all; it.groupBasis = basis; it.groupAmbiguous = ambiguous; it.groupReviewed = false;
  stats[group] = (stats[group] || 0) + 1; for (const g of all) any[g] = (any[g] || 0) + 1;
  if (c2(it.name) !== group) diffs.push(`${it.code}: ${group} (c2: ${c2(it.name)}) ${it.name.slice(0, 45)}`);
  if (ambiguous) amb.push(it.code);
}
fs.writeFileSync(file, JSON.stringify(lib, null, 1) + '\n');
console.log('primary', stats, 'any-membership', any, 'ambiguous', amb.length, 'by name', lib.filter((i) => i.groupBasis === 'name').length, 'diff vs coder-2', diffs.length);
console.log(diffs.join('\n'));
