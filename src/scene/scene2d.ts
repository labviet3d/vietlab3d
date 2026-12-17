import type { Scene, ScenePhase } from '../contract'

/** Khóa trạng thái dạng chuỗi (không nội suy). Mọi khóa còn lại là số hoặc màu hex. */
const CATEGORICAL = new Set(['sk', 'sp', 'flp'])
export type VesselState = Record<string, unknown>
export const sceneMotionTime = (seconds: number, reducedMotion: boolean) => reducedMotion ? 0 : seconds

export const vesselCount = (s: Scene) => (Array.isArray(s.v) ? s.v.length : 1)
export const vesselKind = (s: Scene, i: number) => (Array.isArray(s.v) ? s.v[i] : s.v)
export const vesselLabel = (s: Scene, i: number) => (Array.isArray(s.lab) ? s.lab[i] : s.lab)

/** Giai đoạn của bình i: cảnh nhiều bình lưu mỗi giai đoạn là MẢNG theo bình, cảnh một bình là một đối tượng. */
function phaseOf(s: Scene, stage: number, i: number): ScenePhase {
  const ph = s.ph[stage] as unknown
  return (Array.isArray(ph) ? ph[i] : ph) as ScenePhase ?? {}
}

/** Trạng thái cộng dồn tại giai đoạn `stage` (legacy chỉ ghi phần THAY ĐỔI so với giai đoạn trước). */
export function stateAtStage(s: Scene, stage: number, i = 0): VesselState {
  const out: VesselState = {}
  for (let k = 0; k <= Math.min(stage, s.ph.length - 1); k++) Object.assign(out, phaseOf(s, k, i))
  return out
}

const hex = (c: string) => [1, 3, 5].map((j) => parseInt(c.slice(j, j + 2), 16))
const mix = (a: string, b: string, f: number) => {
  const [x, y] = [hex(a), hex(b)]
  return '#' + x.map((v, j) => Math.round(v + (y[j] - v) * f).toString(16).padStart(2, '0')).join('')
}
const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

/** Trạng thái tại điểm p ∈ [0, số giai đoạn − 1], nội suy số và màu giữa hai giai đoạn kề nhau. */
export function stateAt(s: Scene, p: number, i = 0): VesselState {
  const last = s.ph.length - 1
  const q = Math.min(Math.max(p, 0), last)
  const a = Math.floor(q), f = q - a
  const A = stateAtStage(s, a, i)
  if (f === 0 || a >= last) return A
  const B = stateAtStage(s, a + 1, i)
  const out: VesselState = { ...A }
  for (const k of Object.keys(B)) {
    const x = A[k], y = B[k]
    if (CATEGORICAL.has(k) || typeof y === 'string' && !isHex(y)) out[k] = f < 0.5 && x !== undefined ? x : y
    else if (isHex(y)) out[k] = isHex(x) ? mix(x, y, f) : y
    else if (typeof y === 'number') out[k] = (typeof x === 'number' ? x : 0) + (y - (typeof x === 'number' ? x : 0)) * f
    else out[k] = y
  }
  return out
}

/** Nhãn chú thích còn hiệu lực tại giai đoạn `stage`. */
export const tagsAt = (s: Scene, stage: number) => s.tags.filter(([, from, to]) => stage >= from && stage <= to).map(([text, , , pos]) => ({ text, pos }))
