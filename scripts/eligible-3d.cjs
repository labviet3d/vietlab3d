// In danh sách thẻ ĐỦ ĐIỀU KIỆN 3D (kiểu bình, khóa trạng thái, kiểu vật rắn đều được bộ máy 3D vẽ) theo mức nguy hiểm. Dùng: node scripts/eligible-3d.cjs
const fs = require('fs'), path = require('path')
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')
const scenes = JSON.parse(rd('src/data/scenes.json')), lib = Object.fromEntries(JSON.parse(rd('src/data/library-lite.json')).map((x) => [x.code, x.level]))
const keysSrc = rd('src/scene/3d/keys.ts'), set = (n) => new Set([...keysSrc.match(new RegExp(`${n} = new Set\\(\\[([^\\]]*)\\]`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]))
const K = set('KEYS_3D'), S = set('SOLIDS_3D'), V = set('KINDS_3D')
const live = new Set([...rd('src/scene/scene3d-list.ts').matchAll(/'([A-Z]{2}\d*-[A-Z0-9-]*\d+)'/g)].map((m) => m[1]))
const out = {}
for (const [c, s] of Object.entries(scenes)) {
  const ok = [s.v].flat().every((k) => V.has(k)) && s.ph.flat().every((p) => Object.entries(p || {}).every(([k, v]) => K.has(k) || k === 'tags' || false) && (!p || !p.sk || S.has(p.sk)))
  if (!ok) continue
  ;(out[lib[c]] ??= []).push(c + (live.has(c) ? '*' : ''))
}
for (const l of Object.keys(out).sort()) console.log(`mức ${l}: ${out[l].length} (* = đã có 3D)\n  ${out[l].join(' ')}`)
