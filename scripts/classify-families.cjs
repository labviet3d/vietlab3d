// S2.5: phan loai 110 thi nghiem theo ho phan ung bang luat theo thu tu; ghi src/data/reaction-families.json va in bang dem.
// Luat la de xuat cua coder-1 (chua giao vien duyet); khong phai luat phan ung.
const fs = require('fs'), path = require('path');
const lib = require('../src/data/library.json');
const norm = (s) => s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '');
const cat = (it) => ((it.doc.ident.match(/Phân loại:\s*([^.]*)/) || [, ''])[1]);
const ORG = /(hydrocarbon|alkane|alkene|alkyne|ethylene|acetylene|benzene|toluene|arene|alcohol|ethanol|phenol|glycerol|aldehyde|acetaldehyde|carbonyl|carboxylic|acetic|ester|lipid|xa phong|glucose|fructose|saccharose|maltose|tinh bot|cellulose|amine|amino|glycine|peptide|protein|enzyme|polymer|trung hop|trung ngung|pvc|nylon|nitro hoa)/;
const METAL = /\b(magnesium|zinc|iron|copper|aluminium|calcium|sodium|potassium|ke?m|sat|dong|nhom|mg|zn|fe|cu|al|ca|na)\b/;
const RULES = [
  ['electrolysis', (n, c) => /dien phan/.test(n + c)],
  ['thermal', (n, c) => /nhiet phan|phan huy|nung/.test(n + c) && !/dien phan/.test(n)],
  ['organic', (n, c, it) => ORG.test(n) || /^HH11-(HC|CAR)|^HH12-(ES|CAB|AMI|POL|LIP|GLU|PRO)/.test(it.code) || /trung hop|trung ngung|electrophile/.test(c)],
  ['equilibrium', (n, c, it) => /can bang|thuan nghich|chuyen dich|do dan dien|ph cua|phuc|chuan do/.test(n + c) || it.eqs.some((e) => e.includes('<=>'))],
  ['acid-base', (n, c) => /trung hoa|acid.*base|base.*acid|luong tinh|hydroxide luong|quy tim|phenolphthalein|chi thi/.test(n + c)],
  ['precipitation', (n, c) => /ket tua|trao doi|nuoc cung|ion/.test(n + c)],
  ['displacement', (n, c) => /\bday\b|thuy luyen|dien cuc|\bpin\b/.test(n + c) || (/tac dung voi dung dich/.test(n) && /sulfate|chloride|nitrate/.test(n) && METAL.test(n))],
  ['metal-acid', (n) => /\b(magnesium|zinc|iron|copper|aluminium|calcium|kem|sat|dong|nhom) tac dung voi (dung dich )?[a-z0-9 ]*(acid|hcl)/.test(n)],
  ['redox', (n, c) => /oxi hoa|khu|chay|halogen|oxygen/.test(n + c)],
];
const out = {}, counts = {}, other = [];
for (const it of lib) {
  const n = norm(it.name), c = norm(cat(it));
  const f = (RULES.find(([, t]) => t(n, c, it)) || ['other'])[0];
  out[it.code] = f; counts[f] = (counts[f] || 0) + 1;
  if (f === 'other') other.push(it.code + ' ' + it.name);
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'reaction-families.json'), JSON.stringify(out, null, 1) + '\n');
console.log(counts); console.log('other:', other.join('\n  '));
