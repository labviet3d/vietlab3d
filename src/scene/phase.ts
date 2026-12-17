// Ghi đè kịch bản giai đoạn bằng trạng thái tất định từ lõi (xem contract.ts). Hàm thuần, có test.
import type { Scene } from '../contract'
import type { SceneState } from './contract'
import { stateAt } from './scene2d'

type Phase = Record<string, unknown>
const hex = (c: string) => [1, 3, 5].map((j) => parseInt(c.slice(j, j + 2), 16))
const isHex = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)
const mixHex = (a: string, b: string, w: number) => '#' + hex(a).map((x, k) => Math.round(x + (hex(b)[k] - x) * w).toString(16).padStart(2, '0')).join('')
const lerp = (a: number, b: number, w: number) => a + (b - a) * w

/** Trạng thái hiển thị của bình `i` tại `progress` (0..1). Không có `state` → đúng kịch bản của dữ liệu cảnh. */
export function phaseAt(scene: Scene, progress: number, i: number, state?: SceneState): Phase {
  const last = scene.ph.length - 1, w = Math.min(1, Math.max(0, progress))
  if (!state) return stateAt(scene, w * last, i)
  if ('tSim' in state) { // VisualState (theo thời gian): occurs=false → không vẽ phản ứng, giữ giai đoạn đầu
    const s = { ...stateAt(scene, state.occurs ? w * last : 0, i) }
    if (!state.occurs) return s
    if (isHex(state.solutionColor) && s.lq) s.lq = state.solutionColor
    if (s.sk && typeof s.sa === 'number') s.sa = s.sa * Math.min(1, Math.max(0, state.solidRemainingFrac))
    if (state.gasMl === 0 && typeof s.bb === 'number') s.bb = 0
    if ('ht' in s) s.ht = state.heat
    return s
  }
  // AmountVisual = trạng thái cuối: state ứng với progress = 1; ở progress < 1 nội suy từ giai đoạn đầu tới giá trị này.
  const s = { ...stateAt(scene, w * last, i) }
  const color = state.tubes?.[i]?.solutionColor ?? (i === 0 || !state.tubes ? state.solutionColor : undefined) // có tubes → ưu tiên màu theo ống
  if (isHex(color) && isHex(s.lq)) s.lq = mixHex(stateAt(scene, 0, i).lq as string ?? s.lq, color, w)
  if (s.sk && typeof s.sa === 'number') s.sa = lerp(s.sa, s.sa * Math.min(1, Math.max(0, state.solidRemainingFrac)), w)
  if (state.gasMl === 0 && typeof s.bb === 'number') s.bb = 0
  if (typeof s.pa === 'number' && state.precipitateFrac > 0) s.pa = lerp(0, Math.min(1, state.precipitateFrac), w)
  if (state.liquidFrac > 0 && typeof s.lv === 'number' && s.lq) s.lv = lerp(s.lv, 0.15 + 0.7 * Math.min(1, state.liquidFrac), w) // gợi ý mức lỏng (0 = không áp dụng)
  if (typeof state.consistency === 'number') s.cons = state.consistency // độ đặc định tính (DH12-010)
  return s
}
