// Sinh src/scene/2d/gas-map.json: mã thẻ → công thức khí (từ phương trình có ↑ hoặc nhãn hiện tượng của cảnh). Không suy đoán: không tìm được thì bỏ qua (bọt mặc định).
const lib = require('../src/data/library-lite.json'), scenes = require('../src/data/scenes.json')
const re = /(H2S|CO2|NO2|SO2|Cl2|NH3|H2|O2|N2|NO)\s*↑/g, sub = { '₂': '2', '₃': '3' }, tre = /(H₂S|CO₂|NO₂|SO₂|Cl₂|NH₃|H₂|O₂|N₂|NO)(?![₂₃\w])/
const out = {}
for (const e of Array.isArray(lib) ? lib : Object.values(lib)) {
  if (!scenes[e.code] || !/"bb"/.test(JSON.stringify(scenes[e.code].ph))) continue
  const m = JSON.stringify(e.eqs || '').match(re)
  let g = m && m.length ? m[0].replace(/\s*↑/, '') : null
  if (!g) { const t = scenes[e.code].tags.map((x) => x[0]).filter((x) => /bọt|sủi|khí|thoát/i.test(x)).join(' ').match(tre); if (t) g = t[1].replace(/[₂₃]/g, (c) => sub[c]) }
  if (g) out[e.code] = g
}
require('fs').writeFileSync(__dirname + '/../src/scene/2d/gas-map.json', JSON.stringify(out, null, 1) + '\n')
console.log(Object.keys(out).length, JSON.stringify(out))
