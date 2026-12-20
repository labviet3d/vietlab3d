// Kế hoạch thao tác (thả/rắc/rót/nhỏ giọt/đun/sục) suy từ dữ liệu thẻ — DÙNG CHUNG 2D và 3D, hàm thuần, tất định theo progress.
import type { Scene } from '../contract'
import { clamp, num, str } from './2d/palette'
import type { Phase } from './2d/palette'
import { phaseAt } from './phase'
import type { SceneState } from './contract'
import { vesselCount } from './scene2d'

export const M1_CARDS = new Set(['DH10-001', 'DH10-002', 'DH10-005', 'DH12-010']) // M1 thử 3 thẻ; M2 sẽ mở rộng theo nhóm

const ALL = true // M2: mở cho cả 110 thẻ
export type Plan = { auto?: boolean; gas?: boolean; solid?: { w0: number; len: number; k: number; pw?: boolean }; drip?: boolean; lamp?: boolean; pour?: boolean }
const REACT_KEYS = ['lq', 'pc', 'pa', 'ta', 'tc', 'bb']
/** Bình i có thay đổi nhìn thấy giữa pha đầu và các pha sau (màu, kết tủa, đục, bọt) → có 'phản ứng' để thể hiện sau khi thêm chất. */
const reactsIn = (scene: Scene, i: number) => {
  const at = (j: number) => { const v = (Array.isArray(scene.ph[j]) ? (scene.ph[j] as Phase[])[i] ?? (scene.ph[j] as Phase[])[0] : scene.ph[j]) as Phase | undefined; return JSON.stringify(REACT_KEYS.map((k) => v?.[k] ?? null)) }
  return scene.ph.some((_, j) => j > 0 && at(j) !== at(0))
}
export const planOf = (scene: Scene, i: number, label: string, itemId: string, kind = '', auto = false): Plan | null => {
  const gas = kind === 'tube' && scene.tags.some(([t]) => /sục|dẫn khí|thổi khí/i.test(String(t))) // dữ liệu nói 'sục/dẫn/thổi khí' → ống dẫn khí
  if (!M1_CARDS.has(itemId) && !ALL) return gas ? { gas } : null
  const last = scene.ph.length - 1, plan: Plan = gas ? { gas } : {}
  const kAdd = scene.ph.findIndex((p) => { const v = (Array.isArray(p) ? p[i] ?? p[0] : p) as Phase | undefined; return v && str(v, 'sk') && num(v, 'sa') > 0.1 && ['lump', 'wire', 'strip', 'powder'].includes(str(v, 'sk') as string) })
  const v1 = ((Array.isArray(scene.ph[kAdd]) ? (scene.ph[kAdd] as Phase[])[i] ?? (scene.ph[kAdd] as Phase[])[0] : scene.ph[kAdd]) ?? {}) as Phase
  const v0 = (Array.isArray(scene.ph[0]) ? (scene.ph[0] as Phase[])[i] ?? (scene.ph[0] as Phase[])[0] : scene.ph[0]) as Phase, wet0 = Boolean(str(v0, 'lq')) && num(v0, 'lv') > 0.1 // chất rắn có mặt từ pha đầu chỉ coi là 'thả vào' khi pha đầu đã có chất lỏng (không phải xúc tác/chất nung sẵn)
  if (kAdd >= 0 && kAdd <= 1 && (kAdd === 1 || wet0 || M1_CARDS.has(itemId))) plan.solid = { w0: kAdd === 0 ? 0 : (kAdd - 1) / Math.max(1, last), len: 0.4, k: kAdd, pw: str(v1, 'sk') === 'powder' }
  if (/thêm|nhỏ|giọt/i.test(label)) plan.drip = true
  if (!plan.solid && !plan.drip && kind === 'beaker' && scene.tags.some(([t]) => /^thêm /i.test(String(t)))) plan.pour = true // tag nói 'Thêm …' nhưng không nói cách thêm: mặc định nhẹ nhất = rót (ghi du-lieu-thieu.csv)
  if (JSON.stringify(scene.ph).includes('"lamp"')) plan.lamp = true
  if (auto && !plan.solid && !plan.drip && !plan.pour && !plan.gas && !plan.lamp && !/"(fl|tp|e|el|bu|vo)"/.test(JSON.stringify(scene.ph)) && !(scene as { pin?: boolean }).pin && ['tube', 'beaker', 'flask'].includes(kind) && reactsIn(scene, i)) { plan.drip = true; plan.auto = true } // 3D: dữ liệu không nói cách thêm → thao tác nhẹ mặc định (pipet nhỏ giọt, lần lượt từng bình); 2D giữ nguyên (ghi du-lieu-thieu.csv)
  return plan
}


export type Hand = { s: Phase; fall?: number; spr?: number; rip?: number; ta: number; dis: boolean; fizz: boolean; pw: boolean; holder: boolean }
/** Trạng thái thao tác của MỘT bình tại progress p: ghi đè chất rắn (xuất hiện lúc thả), tiến độ rơi/rắc, gợn, tan/sủi. Công thức khớp 2D (index.tsx). */
export function handle(scene: Scene, plan: Plan | null, p: number, i: number, s: Phase, state?: SceneState): Hand | null {
  if (!plan?.solid) return null
  const { w0, len, k, pw } = plan.solid, last = scene.ph.length - 1, tgt = phaseAt(scene, Math.min(1, k / Math.max(1, last)), i, state)
  const at = (j: number) => phaseAt(scene, j / Math.max(1, last), i, state)
  const saMax = Math.max(...Array.from({ length: last + 1 }, (_, j) => num(at(j), 'sa')))
  const out: Phase = { ...s, sk: s.sk ?? tgt.sk, sc: s.sc ?? tgt.sc, sp: s.sp ?? tgt.sp, sa: p < w0 ? 0 : p < k / Math.max(1, last) ? Math.max(num(s, 'sa'), num(tgt, 'sa')) : s.sa }
  const h: Hand = { s: out, ta: 0.45, dis: last > k && num(at(last), 'sa') < 0.35 * saMax, fizz: Array.from({ length: last + 1 }, (_, j) => j).some((j) => j >= k && num(at(j), 'bb') > 0.2), pw: Boolean(pw), holder: k === 0 }
  const f = clamp((p - w0) / len, 0, 1)
  if (pw) { h.spr = f; out.sa = num(out, 'sa') * clamp((f - 0.3) / 0.7, 0, 1) } else h.fall = f
  const tHit = w0 + (pw ? 0.1 : h.ta) * len
  if (p > tHit) h.rip = clamp((p - tHit) / 0.2, 0, 1)
  if (typeof out.bb === 'number') out.bb = out.bb * clamp((p - (w0 + (pw ? 0.2 : h.ta) * len)) / 0.12, 0, 1)
  return h
}
/** Đường rơi: nhanh dần trong không khí rồi chìm đều (chậm) trong chất lỏng. t = tiến độ rơi 0..1; H tổng quãng; L quãng trong chất lỏng; ta mốc chạm mặt. Trả quãng đã đi. */
export const travelled = (t: number, H: number, L: number, ta: number) => (t < ta ? (H - L) * (t / ta) ** 2 : H - L + (L * (t - ta)) / (1 - ta))

/** Cửa sổ thêm chất (nhỏ giọt/rót) chiếm 30% tiến trình; giọt chạm mặt ≈ 17% sau khi bắt đầu; cảnh nhiều bình: lần lượt từng bình cách nhau 12%. */
export const ADD_WIN = 0.3, ADD_LAND = 0.17
export const addOffset = (scene: Scene, i: number) => (vesselCount(scene) > 1 ? i * 0.12 : 0)
/** Tiến trình 'phản ứng' của bình i: đứng ở pha đầu (chuẩn bị) cho tới khi giọt/dòng rót chạm mặt, rồi mới chạy tới pha cuối. Với thao tác khác (rắn, sục, đun…) = p. */
export const effP = (plan: Plan | null, scene: Scene, i: number, p: number) => {
  if (!plan?.drip && !plan?.pour) return p
  const tl = addOffset(scene, i) + ADD_LAND
  return p < tl ? 0 : Math.min(1, (p - tl) / (1 - tl))
}
