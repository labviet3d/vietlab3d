// Xuất phiếu CSV các thẻ có cảnh 2D thiếu khác biệt hình (để giáo viên/người nhập liệu bổ sung). Chạy: node scripts/export-scene-data-gaps.mjs > reports/coder-2-2d-shots/du-lieu-thieu.csv
import { readFileSync } from 'node:fs'
const scenes = JSON.parse(readFileSync(new URL('../src/data/scenes.json', import.meta.url), 'utf8'))
const lib = JSON.parse(readFileSync(new URL('../src/data/library-lite.json', import.meta.url), 'utf8'))
const names = Object.fromEntries((lib.items ?? lib).map?.((x) => [x.id ?? x.code, x.title ?? x.name]) ?? [])
const VISUAL = ['sk', 'pa', 'ga', 'bb', 'ta', 'l2', 'fl', 'sm', 'st', 'mir', 'ck', 'e', 'bu', 'tp', 'd1', 'fs', 'gl']
const finalOf = (s, i) => { const o = {}; for (const ph of s.ph) Object.assign(o, Array.isArray(ph) ? ph[i] : ph); return o }
const sig = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'ht' && k !== 'lamp').sort()))
const rows = [], bySig = new Map()
const q = (v) => `"${String(v).replaceAll('"', '""')}"`
for (const [code, s] of Object.entries(scenes)) {
  const vs = Array.isArray(s.v) ? s.v : [s.v]
  vs.forEach((kind, i) => {
    const o = finalOf(s, i), key = sig(o), label = Array.isArray(s.lab) ? s.lab[i] : s.lab
    const list = bySig.get(key) ?? []; list.push(`${code}${vs.length > 1 ? `#${i + 1}` : ''}`); bySig.set(key, list)
    const hasVisual = VISUAL.some((k) => o[k] !== undefined && o[k] !== 0)
    if (!hasVisual && kind !== 'burner') rows.push([code, names[code] ?? '', i + 1, label, 'chỉ có màu/mức dung dịch, không có khóa hiện tượng hình (cục/bột/kết tủa/khí/bọt/đục/lớp)'])
  })
}
for (const [, list] of bySig) {
  if (list.length > 1) for (const id of list) { const [code, n] = id.split('#'); const s = scenes[code]; const i = Number(n ?? 1) - 1; rows.push([code, names[code] ?? '', i + 1, Array.isArray(s.lab) ? s.lab[i] : s.lab, `trạng thái cuối giống hệt: ${list.filter((x) => x !== id).join(' ')}`]) }
}
rows.sort((a, b) => a[0].localeCompare(b[0]) || a[2] - b[2])
console.log('mã thẻ,tên thẻ,ống/cốc số,nhãn hình,thiếu gì,đề xuất hiện tượng cần vẽ (giáo viên điền),nguồn/ghi chú')
for (const r of rows) console.log([...r, '', ''].map(q).join(','))
