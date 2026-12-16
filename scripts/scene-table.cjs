// S3.17: bang (kieu binh x khoa trang thai) -> so the thu vien dung, de chon 10-15 canh 3D pho bien. Chay: node scripts/scene-table.cjs
const sc = require('../src/data/scenes.json'), lib = require('../src/data/library.json');
const name = Object.fromEntries(lib.map((i) => [i.code, i.name])), level = Object.fromEntries(lib.map((i) => [i.code, i.level]));
const KEYS = { lq: 'lỏng', sk: 'rắn(loại)', gc: 'khí(màu)', bb: 'bọt', lamp: 'đèn cồn', ht: 'nhiệt', fl: 'cháy', sm: 'khói', gl: 'phát sáng', d1: 'giọt', pc: 'kết tủa', tc: 'chất 2' };
const vessels = {}; // kiểu -> {cards:Set, keys:{key:Set}}
const per = {};     // code -> {types:Set, keys:Set}
for (const [code, s] of Object.entries(sc)) {
  const types = [].concat(s.v), multi = types.length > 1;
  per[code] = { types: types, keys: new Set(), multi };
  types.forEach((t, vi) => {
    const v = (vessels[t] = vessels[t] || { cards: new Set(), keys: {} });
    v.cards.add(code);
    for (const ph of s.ph) { const p = multi ? ph[vi] || {} : ph; for (const k of Object.keys(p)) if (KEYS[k]) { (v.keys[k] = v.keys[k] || new Set()).add(code); per[code].keys.add(t + ':' + k); } }
  });
}
console.log('KIỂU BÌNH | số thẻ | khóa trạng thái dùng nhiều nhất (số thẻ)');
for (const [t, v] of Object.entries(vessels).sort((a, b) => b[1].cards.size - a[1].cards.size))
  console.log(t.padEnd(8), String(v.cards.size).padStart(3), Object.entries(v.keys).sort((a, b) => b[1].size - a[1].size).slice(0, 7).map(([k, c]) => `${KEYS[k]}:${c.size}`).join(' '));
// tham lam: chọn thẻ đơn bình (đơn giản nhất để dựng) phủ nhiều cặp (kiểu:khóa) chưa phủ nhất
const pairs = new Set(Object.values(per).flatMap((p) => [...p.keys])), covered = new Set(), pick = [];
const pool = Object.keys(per).filter((c) => !per[c].multi && level[c] <= 2); // chỉ mức 1–2 (SAFE_DEMO/SUPERVISED): thẻ mức 3–4 không nên là cảnh 3D thao tác được
const freq = {}; pool.forEach((c) => per[c].keys.forEach((k) => (freq[k] = (freq[k] || 0) + 1)));
while (pick.length < 15) {
  let best = null, bs = -1;
  for (const c of pool) { if (pick.includes(c)) continue; const sc2 = [...per[c].keys].filter((k) => !covered.has(k)).reduce((a, k) => a + freq[k], 0); if (sc2 > bs) { bs = sc2; best = c; } }
  if (!best || bs <= 0) break; pick.push(best); per[best].keys.forEach((k) => covered.add(k));
}
console.log(`\nĐỀ XUẤT ${pick.length} thẻ đơn bình (mức 1–2; tham lam theo độ phủ cặp kiểu:khóa; phủ ${covered.size}/${pairs.size} cặp):`);
pick.forEach((c) => console.log(' ', c, 'mức', level[c], per[c].types[0], '|', name[c].slice(0, 55)));
console.log('\nNhiều bình:', Object.values(per).filter((p) => p.multi).length, 'thẻ (khó dựng 3D hơn)');
