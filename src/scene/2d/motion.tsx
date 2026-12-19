// Chuyển động theo thao tác thật (M1): mọi thứ là hàm TẤT ĐỊNH của progress (tua được, "Làm lại" về trạng thái chuẩn bị).
// Thao tác lấy từ dữ liệu thẻ (pha có chất rắn / nhãn "thêm …" / đèn); thẻ chưa có trong M1_CARDS dùng cách vẽ cũ.
import type { ReactNode } from 'react'
import type { Scene } from '../../contract'
import type { Geo } from './geometry'
import { clamp, num, str } from './palette'
import type { Phase } from './palette'

export const M1_CARDS = new Set(['DH10-001', 'DH10-002', 'DH10-005', 'DH12-010']) // M1 thử 3 thẻ; M2 sẽ mở rộng theo nhóm

export const ALL = true // M2: mở cho cả 110 thẻ
export type Plan = { gas?: boolean; solid?: { w0: number; len: number; k: number; pw?: boolean }; drip?: boolean; lamp?: boolean; pour?: boolean }
export const planOf = (scene: Scene, i: number, label: string, itemId: string, kind = ''): Plan | null => {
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
  return plan
}

const ring = (key: string, cx: number, cy: number, rx: number, op: number) => <ellipse key={key} cx={cx} cy={cy} rx={Math.max(1, rx)} ry={Math.max(1, rx * 0.16)} fill="none" stroke="#fff" strokeOpacity={op} strokeWidth={1.8} />
/** Gợn sóng tròn lan + vài giọt bắn tại mặt thoáng; u ∈ [0,1] kể từ lúc chạm. */
export function Ripples({ g, surf, u, cx = 0, big = 1, plume }: { g: Geo; surf: number; u: number; cx?: number; big?: number; plume?: string }) {
  if (u <= 0 || u >= 1) return null
  const rs: ReactNode[] = [0, 1, 2].map((j) => { const p = clamp(u * 1.25 - j * 0.22, 0, 1); return p > 0 && p < 1 ? ring(`r${j}`, cx, surf, g.hw * (0.12 + 0.8 * p) * big, (1 - p) * 0.85) : null })
  const sp = u < 0.55 ? [-1, -0.4, 0.5, 1].map((d, k) => <circle key={`sp${k}`} cx={cx + d * 22 * u * big} cy={surf - Math.sin(Math.PI * u / 0.55) * (10 + 8 * (k % 2)) * big} r={2 - u} fill="#fff" fillOpacity={0.8} />) : null
  const pl = plume ? <ellipse key="pl" cx={cx} cy={surf + 14 + u * 42 * big} rx={g.hw * (0.18 + 0.5 * u) * big} ry={10 + 34 * u * big} fill={plume} fillOpacity={0.38 * (1 - u * 0.7)} /> : null // màu loang xuống dưới chỗ chạm
  return <g>{pl}{rs}{sp}</g>
}

/** Pipet phía trên miệng ống; giọt phình → thắt → rơi, gợn sóng, dải màu lan sau mỗi giọt. p = progress; cửa sổ nhỏ giọt [0, 0.3]. */
export function Dropper({ g, surf, p, color }: { g: Geo; surf: number; p: number; color: string }) {
  const N = 4, win = 0.3, tip = g.it - 16, top = g.it - 120
  const k = Math.min(N, (p / win) * N), idx = Math.floor(k), f = k - idx
  const out: ReactNode[] = []
  const sq = p < win ? 1 - 0.14 * Math.abs(Math.sin(k * Math.PI)) : 1 // quả bóp bóp nhẹ mỗi giọt
  out.push(<g key="pip" fill="var(--sc-glass)" stroke="var(--sc-edge)" strokeWidth={1.8}><path d={`M-6 ${top + 34} V${tip - 26} L-2 ${tip} H2 L6 ${tip - 26} V${top + 34} Z`} /><path d={`M-6 ${top + 12} V${tip - 26}`} stroke="#fff" strokeOpacity={0.7} strokeWidth={1.6} fill="none" /><g transform={`translate(0 ${top + 34}) scale(1 ${sq}) translate(0 ${-top - 34})`}><path d={`M-12 ${top + 34} H12 V${top + 22} Q13 ${top - 10} 0 ${top - 14} Q-13 ${top - 10} -12 ${top + 22} Z`} fill="#c65a45" stroke="none" /><ellipse cx={-4} cy={top + 6} rx={2.6} ry={8} fill="#fff" fillOpacity={0.45} stroke="none" /></g><rect x={-13} y={top + 31} width={26} height={5} rx={2} fill="var(--sc-pale-solid)" /></g>)
  if (p < win) for (const off of [0, 0.5]) { // hai giọt lệch pha: luôn thấy 2–3 giọt ở các độ cao khác nhau
    const ff = (f + off) % 1
    if (ff < 0.55) { const r = 2.6 + 7 * (ff / 0.55); out.push(<ellipse key={`sw${off}`} cx={0} cy={tip + r * 1.15} rx={r * 0.85} ry={r * 1.15} fill={color} stroke="var(--sc-ink)" strokeWidth={1.3} />) }
    else { const q = (ff - 0.55) / 0.45, y = tip + 10 + q * q * (surf - tip - 14); out.push(<g key={`dr${off}`}><path d={`M0 ${y - 24 * q} Q4 ${y - 8} 0 ${y - 9} Q-4 ${y - 8} 0 ${y - 24 * q}`} fill={color} fillOpacity={0.5} /><ellipse cx={0} cy={y} rx={6.5} ry={9.5} fill={color} stroke="var(--sc-ink)" strokeWidth={1.3} /></g>) }
  }
  if (idx >= 1 || p >= win) { const age = p >= win ? 1 + (p - win) / 0.02 : f * 2 // gợn của giọt trước vừa chạm mặt
    const u = Math.min(1, p >= win ? clamp((p - win) / 0.1, 0, 1) : clamp(f / 0.5, 0, 1)); out.push(<Ripples key="rp" g={g} surf={surf} u={u} big={0.55} plume={color} />); void age }
  const streak = clamp(Math.min(p, win + 0.18) / (win + 0.18), 0, 1) // dải màu lan xuống từ chỗ giọt rơi rồi hòa đều
  if (p > 0.04) out.push(<ellipse key="st" cx={0} cy={surf + 16 + streak * 22} rx={5 + streak * g.hw * 0.7} ry={10 + streak * 26} fill={color} fillOpacity={0.35 * (1 - clamp((p - 0.45) / 0.4, 0, 1))} />)
  return <g>{out}</g>
}

/** Rót: chai nghiêng phía trên miệng, dòng chảy nét đứt chạy xuống mặt chất lỏng; p = progress, cửa sổ [0, 0.3]. */
export function Pour({ g, surf, p, color }: { g: Geo; surf: number; p: number; color: string }) {
  const win = 0.3, tilt = clamp(Math.min(p / 0.06, (win + 0.06 - p) / 0.06), 0, 1) * 64, flow = p > 0.06 && p < win
  if (p > win + 0.1) return null // chai rút đi sau khi rót xong
  const mx = g.hw * 0.55, my = g.it - 20, sx = Math.max(-g.hw + 8, mx - 14), up = 1 - tilt / 64 // miệng chai nằm trên miệng ống, chai nghiêng quanh miệng
  return <g>
    <g transform={`translate(${mx + 30 * up} ${my - 26 * up}) rotate(${tilt} 0 0) scale(0.85)`} stroke="var(--sc-edge)" strokeWidth={1.8}>
      <path d="M-5 0 V-22 Q-5 -26 -16 -32 Q-19 -36 -19 -44 V-86 Q-19 -92 -13 -92 H13 Q19 -92 19 -86 V-44 Q19 -36 16 -32 Q5 -26 5 -22 V0 Z" fill="var(--sc-glass)" />
      <path d="M-17 -44 V-84 H17 V-44 Q17 -40 14 -38 L-14 -38 Q-17 -40 -17 -44 Z" fill={color} fillOpacity={0.55} stroke="none" />
      <rect x={-12} y={-76} width={24} height={20} rx={3} fill="#fff" fillOpacity={0.85} stroke="none" />
      <path d="M-14 -86 V-52" stroke="#fff" strokeOpacity={0.7} strokeWidth={2.4} fill="none" />
    </g>
    {flow && <path d={`M${mx} ${my + 2} Q${mx - 10} ${(my + surf) / 2} ${sx} ${surf}`} stroke={color} strokeWidth={4.5} strokeLinecap="round" fill="none" strokeOpacity={0.85} strokeDasharray="9 5" strokeDashoffset={-p * 700} />}
    {p >= 0.06 && p < win + 0.12 && <Ripples g={g} surf={surf} u={clamp((p - 0.06) / (win + 0.06), 0, 1)} cx={sx} big={0.6} plume={color} />}
  </g>
}

/** Thìa nghiêng dần phía trên miệng, bột trên thìa vơi đi khi rắc (p = tiến độ rắc 0..1). */
export function Spoon({ g, p, color }: { g: Geo; p: number; color: string }) {
  if (p <= 0 || p > 0.9) return null
  const tilt = clamp(p / 0.15, 0, 1) * 40 * clamp((0.9 - p) / 0.1, 0, 1), left = clamp(1 - (p - 0.15) / 0.7, 0.05, 1)
  return <g transform={`translate(${g.hw * 0.35} ${g.it - 62}) rotate(${-tilt} 0 0)`} stroke="var(--sc-edge)" strokeWidth={1.8}>
    <path d="M6 -2 L50 -34" strokeWidth={4} strokeLinecap="round" fill="none" />
    <ellipse cx={0} cy={0} rx={15} ry={7} fill="#cfd6dd" />
    <ellipse cx={0} cy={-2.5} rx={11 * left + 2} ry={3.6 * left + 0.6} fill={color} stroke="none" />
  </g>
}

/** Kẹp gắp mẩu rắn: hai càng giữ viên rơi xuống rồi thả ra và rút lên; f = tiến độ rơi 0..1 (ta = mốc chạm mặt). */
export function Tongs({ y, f, ta, rise }: { y: number; f: number; ta: number; rise: number }) {
  const off = f < ta ? 0 : -clamp((f - ta) / 0.25, 0, 1) * rise, op = f < ta ? 1 : 1 - clamp((f - ta) / 0.3, 0, 1), open = f < ta ? 0 : clamp((f - ta) / 0.1, 0, 1) * 5
  if (op <= 0.02) return null
  return <g transform={`translate(0 ${off})`} opacity={op} stroke="var(--sc-edge)" strokeWidth={3} strokeLinecap="round" fill="none"><path d={`M${-11 - open} ${y - 78} L${-5 - open * 0.4} ${y - 4} M${11 + open} ${y - 78} L${5 + open * 0.4} ${y - 4}`} /><path d={`M-8 ${y - 58} H8`} strokeWidth={5} /></g>
}

/** Cường độ dòng khí theo progress: tăng dần → ổn định → giảm. */
export const gasEnv = (p: number) => { const a = clamp((p - 0.04) / 0.2, 0, 1), b = clamp((1 - p) / 0.2, 0, 1); return Math.min(a, b) }
export const gasTip = (g: Geo, surf: number) => Math.min(g.ib - 18, surf + 30) // đầu ống ngập sâu hơn mặt thoáng ~30 đơn vị, không chạm đáy

/** Chuỗi bọt thoát ra từ đầu ống rồi nổi lên mặt (vẽ trong ống, sau lớp chất lỏng). */
export function GasBubbles({ g, surf, p, pat }: { g: Geo; surf: number; p: number; pat: string }) {
  const env = gasEnv(p), tip = gasTip(g, surf), N = 8, n = Math.ceil(env * N)
  if (n === 0 || tip <= surf + 6) return null
  return <g>{Array.from({ length: n }, (_, i) => {
    const u = (i / N + p * 2.4) % 1, y = tip - u * (tip - surf), r = 2.5 + u * 4.5, x = -6 + Math.sin(u * 11 + i * 2.1) * (3 + 5 * u)
    return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${pat}bu)`} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.2} opacity={0.35 + 0.65 * env} />
  })}</g>
}

/** Ống dẫn khí chữ L: từ bên cạnh/phía trên qua nút cao su, đầu ống ngập trong chất lỏng. */
export function GasTube({ g, surf, p }: { g: Geo; surf: number; p: number }) {
  const tip = gasTip(g, surf), top = g.it - 62, env = gasEnv(p)
  const d = `M-6 ${tip} V${top + 14} Q-6 ${top} 8 ${top} H58 V${top - 26}`
  return (
    <g>
      <path d={d} fill="none" stroke="var(--sc-edge)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="var(--sc-glass)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M-6 ${tip - 6} V${top + 16}`} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.6} />
      <path d={`M-23 ${g.it - 14} H11 L8 ${g.it + 12} H-20 Z`} fill="#8b5e3c" stroke="var(--sc-ink)" strokeWidth={2.2} strokeLinejoin="round" />
      {env > 0.05 && [0, 1, 2].map((j) => { const u = (j / 3 + p * 2.4) % 1; return <path key={j} d="M-5 -5 L5 0 L-5 5" fill="none" stroke="var(--sc-ink)" strokeWidth={2.2} strokeLinecap="round" strokeOpacity={0.7 * env} transform={`translate(${6 + u * 50} ${top})`} /> })}
    </g>
  )
}
