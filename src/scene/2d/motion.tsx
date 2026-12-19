// Chuyển động theo thao tác thật (M1): mọi thứ là hàm TẤT ĐỊNH của progress (tua được, "Làm lại" về trạng thái chuẩn bị).
// Thao tác lấy từ dữ liệu thẻ (pha có chất rắn / nhãn "thêm …" / đèn); thẻ chưa có trong M1_CARDS dùng cách vẽ cũ.
import type { ReactNode } from 'react'
import type { Scene } from '../../contract'
import type { Geo } from './geometry'
import { clamp, num, str } from './palette'
import type { Phase } from './palette'

export const M1_CARDS = new Set(['DH10-001', 'DH10-002', 'DH10-005']) // M1 thử 3 thẻ; M2 sẽ mở rộng theo nhóm

export type Plan = { solid?: { w0: number; len: number; k: number }; drip?: boolean; lamp?: boolean }
export const planOf = (scene: Scene, i: number, label: string, itemId: string): Plan | null => {
  if (!M1_CARDS.has(itemId)) return null
  const last = scene.ph.length - 1, plan: Plan = {}
  const kAdd = scene.ph.findIndex((p) => { const v = (Array.isArray(p) ? p[i] ?? p[0] : p) as Phase | undefined; return v && str(v, 'sk') && num(v, 'sa') > 0.1 && ['lump', 'wire', 'strip'].includes(str(v, 'sk') as string) })
  if (kAdd >= 0) plan.solid = { w0: kAdd === 0 ? 0 : (kAdd - 1) / Math.max(1, last), len: 0.22, k: kAdd }
  if (/thêm|nhỏ|giọt/i.test(label)) plan.drip = true
  if (JSON.stringify(scene.ph).includes('"lamp"')) plan.lamp = true
  return plan
}

const ring = (key: string, cx: number, cy: number, rx: number, op: number) => <ellipse key={key} cx={cx} cy={cy} rx={Math.max(1, rx)} ry={Math.max(1, rx * 0.16)} fill="none" stroke="#fff" strokeOpacity={op} strokeWidth={1.8} />
/** Gợn sóng tròn lan + vài giọt bắn tại mặt thoáng; u ∈ [0,1] kể từ lúc chạm. */
export function Ripples({ g, surf, u, cx = 0, big = 1 }: { g: Geo; surf: number; u: number; cx?: number; big?: number }) {
  if (u <= 0 || u >= 1) return null
  const rs: ReactNode[] = [0, 1, 2].map((j) => { const p = clamp(u * 1.25 - j * 0.22, 0, 1); return p > 0 && p < 1 ? ring(`r${j}`, cx, surf, g.hw * (0.12 + 0.8 * p) * big, (1 - p) * 0.85) : null })
  const sp = u < 0.55 ? [-1, -0.4, 0.5, 1].map((d, k) => <circle key={`sp${k}`} cx={cx + d * 22 * u * big} cy={surf - Math.sin(Math.PI * u / 0.55) * (10 + 8 * (k % 2)) * big} r={2 - u} fill="#fff" fillOpacity={0.8} />) : null
  return <g>{rs}{sp}</g>
}

/** Pipet phía trên miệng ống; giọt phình → thắt → rơi, gợn sóng, dải màu lan sau mỗi giọt. p = progress; cửa sổ nhỏ giọt [0, 0.3]. */
export function Dropper({ g, surf, p, color }: { g: Geo; surf: number; p: number; color: string }) {
  const N = 4, win = 0.3, tip = g.it - 16, top = g.it - 138
  const k = Math.min(N, (p / win) * N), idx = Math.floor(k), f = k - idx
  const out: ReactNode[] = []
  out.push(<g key="pip" className="sc-stroke" strokeWidth={2.6} fill="var(--sc-glass)"><path d={`M-7 ${top + 34} V${tip - 26} L-2 ${tip} H2 L7 ${tip - 26} V${top + 34} Z`} /><path d={`M-12 ${top + 34} H12 V${top + 26} Q0 ${top - 12} -12 ${top + 26} Z`} fill="var(--sc-pale-solid)" /></g>)
  if (p < win) {
    if (f < 0.55) { const r = 1.5 + 4.5 * (f / 0.55); out.push(<ellipse key="sw" cx={0} cy={tip + r * 1.1} rx={r * 0.85} ry={r * 1.1} fill={color} stroke="var(--sc-ink)" strokeWidth={1.2} />) }
    else { const q = (f - 0.55) / 0.45, y = tip + 8 + q * q * (surf - tip - 12); out.push(<ellipse key="dr" cx={0} cy={y} rx={4} ry={6} fill={color} stroke="var(--sc-ink)" strokeWidth={1.2} />) }
  }
  if (idx >= 1 || p >= win) { const age = p >= win ? 1 + (p - win) / 0.02 : f * 2 // gợn của giọt trước vừa chạm mặt
    const u = Math.min(1, p >= win ? clamp((p - win) / 0.1, 0, 1) : clamp(f / 0.5, 0, 1)); out.push(<Ripples key="rp" g={g} surf={surf} u={u} big={0.55} />); void age }
  const streak = clamp(Math.min(p, win + 0.18) / (win + 0.18), 0, 1) // dải màu lan xuống từ chỗ giọt rơi rồi hòa đều
  if (p > 0.04) out.push(<ellipse key="st" cx={0} cy={surf + 16 + streak * 22} rx={5 + streak * g.hw * 0.7} ry={10 + streak * 26} fill={color} fillOpacity={0.35 * (1 - clamp((p - 0.45) / 0.4, 0, 1))} />)
  return <g>{out}</g>
}
