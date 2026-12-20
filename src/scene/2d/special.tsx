// Dụng cụ đặc biệt: bình phản ứng công nghiệp (reactor), bình điện phân (cell), bếp/đèn khí (burner), cầu muối + vôn kế (pin).
import type { ReactNode } from 'react'
import { Flame } from './effects'
import type { Geo } from './geometry'
import { clamp, num, rnd, str } from './palette'
import type { Phase } from './palette'

const dyn = (o: Record<string, string>) => o as unknown as React.CSSProperties

export function Reactor({ s, g, colors, fs }: { s: Phase; g: Geo; colors: string[]; fs: number }) {
  const groups = (['d1', 'd2', 'd3'] as const).map((k, j) => Array.from({ length: Math.round(clamp(num(s, k), 0, 1) * 16) }, (_, i) => (
    <circle key={`${k}${i}`} cx={-148 + rnd(i * 3 + j) * 296} cy={-150 + rnd(i * 7 + j * 5) * 130} r={j === 2 ? 9 : 7} fill={colors[j] ?? '#888888'} stroke="var(--sc-ink)" strokeWidth={2} />
  )))
  return (
    <g>
      {num(s, 'ht') > 0.02 && <rect x={-160} y={-165} width={320} height={160} fill="var(--sc-hot)" fillOpacity={0.22 * num(s, 'ht')} />}
      {num(s, 'gl') > 0.02 && <rect x={-160} y={-165} width={320} height={160} fill="var(--sc-hot)" fillOpacity={0.25 * num(s, 'gl')} />}
      {groups}
      <g className="sc-stroke" strokeWidth={9} fill="none"><path d="M-165 -120 H-205 M165 -50 H205" /></g>
      <text x={-172} y={-120 + fs + 8} textAnchor="end" fontSize={fs} fontWeight={700}>vào</text>
      <text x={172} y={-50 - 14} textAnchor="start" fontSize={fs} fontWeight={700}>ra</text>
    </g>
  )
}

/** Điểm ở tỉ lệ t (0..1) dọc đường gấp khúc. */
const along = (pts: number[][], t: number) => {
  const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = L.reduce((a, b) => a + b, 0)
  let d = t * tot, i = 0
  while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++ }
  const f = L[i] ? d / L[i] : 0
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
}
/** Hạt electron chạy chậm dọc dây (vị trí = hàm tất định của progress p; tua được). */
const Electrons = ({ pts, p, n = 5, u }: { pts: number[][]; p: number; n?: number; u: number }) => (
  <g>{Array.from({ length: n }, (_, i) => { const [x, y] = along(pts, (i / n + p * 1.5) % 1); return <circle key={i} cx={x} cy={y} r={Math.max(7, u * 0.3)} fill="#2f6fe0" stroke="#fff" strokeWidth={1.5} /> })}</g>
)
export function CellParts({ s, g, u, p = 0 }: { s: Phase; g: Geo; u: number; p?: number }) {
  const hw = Math.min(u * 1.7, 56) // nửa bề rộng hộp Nguồn: không rộng hơn khoảng giữa hai dây (tránh đè dây ở khung hẹp)
  const e = num(s, 'e') > 0.1, ck = clamp(num(s, 'ck'), 0, 1)
  const bubbles = (n: number, x: number, c: string) => Array.from({ length: Math.round(clamp(n, 0, 1) * 8) }, (_, i) => (
    <circle key={`${x}${i}`} className="a-rise" cx={x + (rnd(i + x) - 0.5) * 22} cy={-30} r={5} fill={c} stroke="var(--sc-ink)" strokeWidth={2} style={dyn({ '--rise': '-110px', '--dur': '2.6s', '--delay': `${-i * 0.35}s` })} />
  ))
  return (
    <g>
      <rect x={-86} y={-210} width={16} height={190} fill="var(--sc-pale-solid)" stroke="var(--sc-ink)" strokeWidth={3} />
      <rect x={70} y={-210} width={16} height={190} fill={str(s, 'ac') ?? 'var(--sc-pale-solid)'} stroke="var(--sc-ink)" strokeWidth={3} />
      {ck > 0.02 && <rect x={-90 - 3 * ck} y={-120} width={24 + 6 * ck} height={98} rx={4} fill={str(s, 'cc') ?? 'var(--sc-hot)'} fillOpacity={0.6 + 0.4 * ck} stroke="var(--sc-ink)" strokeWidth={2} />}
      {e && bubbles(num(s, 'b1'), 78, str(s, 'b1c') ?? '#ffffff')}
      {e && bubbles(num(s, 'b2'), -78, str(s, 'b2c') ?? '#ffffff')}
      {num(s, 'mb') > 0.5 && <path d="M0 -168 V-6" className="sc-stroke" strokeWidth={4} strokeDasharray="10 8" />}
      <g className="sc-stroke" fill="none" strokeWidth={3}><path d={`M-78 -210 V${-238 - u * 0.5 + u * 0.625} H${-hw} M78 -210 V${-238 - u * 0.5 + u * 0.625} H${hw}`} /><rect x={-hw} y={-238 - u * 0.5} width={hw * 2} height={u * 1.25} rx={6} fill="var(--sc-glass)" /></g>
      <text x={0} y={-238 - u * 0.5 + u * 0.625 + u * 0.35} textAnchor="middle" fontSize={Math.min(u, hw * 0.62)} fontWeight={700}>Nguồn</text>
      {e && <>
        <Electrons pts={[[-hw, -238 - u * 0.5 + u * 0.625], [-78, -238 - u * 0.5 + u * 0.625], [-78, -210]]} p={p} n={4} u={u} />
        <Electrons pts={[[78, -210], [78, -238 - u * 0.5 + u * 0.625], [hw, -238 - u * 0.5 + u * 0.625]]} p={p} n={4} u={u} />
        {Array.from({ length: 5 }, (_, i) => { const f = (i / 5 + p * 0.8) % 1, y = -170 + ((i * 37) % 100) * 1.2; return <g key={`io${i}`} fill="none" strokeWidth={2.4} strokeLinecap="round"><g transform={`translate(${60 - 120 * f} ${y})`} stroke="#c0392b" opacity={0.9}><circle r={7} fill="#fff" fillOpacity={0.8} /><path d="M-3.5 0 H3.5 M0 -3.5 V3.5" /></g><g transform={`translate(${-60 + 120 * f} ${y + 18})`} stroke="#2f6fe0" opacity={0.9}><circle r={7} fill="#fff" fillOpacity={0.8} /><path d="M-3.5 0 H3.5" /></g></g> })}
      </>}
      {e && <g fontSize={u * 0.8} fontWeight={600} stroke="none"><circle cx={-u * 5.4} cy={26 - u * 0.2} r={Math.max(6, u * 0.2)} fill="#2f6fe0" /><text x={-u * 5} y={26 + u * 0.05}>e⁻ dây · ⊕ → (−) · ⊖ → (+)</text></g>}
      <text x={-78} y={-218} textAnchor="middle" fontSize={Math.max(26, u * 0.85)} fontWeight={700}>−</text>
      <text x={78} y={-218} textAnchor="middle" fontSize={Math.max(26, u * 0.85)} fontWeight={700}>+</text>
    </g>
  )
}

export function Burner({ s }: { s: Phase }) {
  const fl = clamp(num(s, 'fl'), 0, 1), ended = (s as Record<string, unknown>).fl === 0 // dữ liệu ghi rõ fl:0 = đèn đã tắt (không phải chưa châm)
  return (
    <g transform="scale(1.25)">
      <g className="sc-stroke" strokeWidth={3.5}>
        <path d="M-46 0 H46 L38 -16 H-38 Z" fill="var(--sc-pale-solid)" />
        <path d="M-14 -16 V-120 H14 V-16 Z" fill="var(--sc-glass)" />
        <circle cx={0} cy={-52} r={6} fill="var(--sc-ink)" />
        <path d="M-20 -120 H20 L14 -132 H-14 Z" fill="var(--sc-pale-solid)" />
        {fl > 0.02 && <Flame y={-132} cone h={28 + 58 * fl} w={8 + 7 * fl} color={str(s, 'flc') ?? 'var(--sc-hot)'} />}
      </g>
      {ended && <><circle cx={0} cy={-135} r={7} fill="#c2410c" fillOpacity={0.6} /><text x={0} y={-152} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--sc-ink)" stroke="none">Đã tắt</text></>}
    </g>
  )
}

export function Pin({ xs, voltage, u, p = 0 }: { xs: number[]; voltage: number; u: number; p?: number }) {
  const [a, b] = xs, mid = (a + b) / 2
  return (
    <g className="sc-stroke" fill="none" strokeWidth={5}>
      <path d={`M${a + 30} -110 V-235 H${b - 30} V-110`} strokeWidth={9} />
      <path d={`M${a + 30} -110 V-235 H${b - 30} V-110`} strokeWidth={4} style={{ stroke: 'var(--sc-glass)' }} />
      <rect x={mid - u * 2.2} y={-320 - u * 0.75} width={u * 4.4} height={u * 1.5} rx={u * 0.3} fill="var(--sc-glass)" strokeWidth={3.5} />
      <path d={`M${a} -190 V-320 H${mid - u * 2.2} M${b} -190 V-320 H${mid + u * 2.2}`} strokeWidth={3} />
      {voltage > 0.05 && <Electrons pts={[[a, -190], [a, -320], [mid - u * 2.2, -320]]} p={p} n={3} u={u} />}
      {voltage > 0.05 && <Electrons pts={[[mid + u * 2.2, -320], [b, -320], [b, -190]]} p={p} n={3} u={u} />}
      <text x={mid} y={-320 + u * 0.35} textAnchor="middle" fontSize={u} fontWeight={700} stroke="none">{voltage > 0.05 ? voltage.toFixed(2).replace('.', ',') : '0'} V</text>
      <text x={mid} y={-246} textAnchor="middle" fontSize={Math.min(u, 46)} stroke="none">Cầu muối</text>
      <path d={`M${a - 14} -262 L${a} -286 L${a + 14} -262 Z`} fill="var(--sc-ink)" stroke="none" />
      <path d={`M${b - 14} -286 L${b} -262 L${b + 14} -286 Z`} fill="var(--sc-ink)" stroke="none" />
      <text x={a - 16} y={-206} textAnchor="end" fontSize={u * 1.0} fontWeight={700} stroke="none" paintOrder="stroke" style={{ stroke: 'var(--sc-bg)', strokeWidth: 6 }}>(−) Zn</text>
      <text x={b + 16} y={-206} textAnchor="start" fontSize={u * 1.0} fontWeight={700} stroke="none" paintOrder="stroke" style={{ stroke: 'var(--sc-bg)', strokeWidth: 6 }}>(+) Cu</text>
    </g>
  )
}

export function HoodFrame({ w, top, fs = 22 }: { w: number; top: number; fs?: number }): ReactNode {
  const pw = Math.min(w - 40, fs * 15.5), px = -w / 2 + 14 // huy hiệu nhỏ ở góc trái, không chiếm cả bề ngang
  return (
    <g>
      <path d={`M${-w / 2} 0 V${top} H${w / 2} V0`} fill="none" stroke="var(--sc-warn)" strokeWidth={6} strokeLinejoin="round" />
      <rect x={px} y={top + 15 + fs * 1.1} width={pw} height={fs * 1.6} rx={6} fill="var(--sc-bg)" stroke="var(--sc-warn)" strokeWidth={3} />
      <text x={px + pw / 2} y={top + 15 + fs * 2.2} textAnchor="middle" fontSize={fs} fontWeight={700} style={{ fill: 'var(--sc-warn)' }}>Tủ hút – giáo viên thực hiện</text>
    </g>
  )
}
