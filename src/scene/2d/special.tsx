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

export function CellParts({ s, g, u }: { s: Phase; g: Geo; u: number }) {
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
      <g className="sc-stroke" fill="none" strokeWidth={3}><path d={`M-78 -210 V${-278 - u * 0.5 + u * 0.625} H${-u * 1.7} M78 -210 V${-278 - u * 0.5 + u * 0.625} H${u * 1.7}`} /><rect x={-u * 1.7} y={-278 - u * 0.5} width={u * 3.4} height={u * 1.25} rx={6} fill="var(--sc-glass)" /></g>
      <text x={0} y={-278 - u * 0.5 + u * 0.625 + u * 0.35} textAnchor="middle" fontSize={u} fontWeight={700}>Nguồn</text>
      <text x={-78} y={-218} textAnchor="middle" fontSize={26} fontWeight={700}>−</text>
      <text x={78} y={-218} textAnchor="middle" fontSize={26} fontWeight={700}>+</text>
    </g>
  )
}

export function Burner({ s }: { s: Phase }) {
  const fl = clamp(num(s, 'fl'), 0, 1)
  return (
    <g className="sc-stroke" strokeWidth={3.5}>
      <path d="M-46 0 H46 L38 -16 H-38 Z" fill="var(--sc-pale-solid)" />
      <path d="M-14 -16 V-120 H14 V-16 Z" fill="var(--sc-glass)" />
      <circle cx={0} cy={-52} r={6} fill="var(--sc-ink)" />
      <path d="M-20 -120 H20 L14 -132 H-14 Z" fill="var(--sc-pale-solid)" />
      {fl > 0.02 && <Flame y={-132} cone h={30 + 64 * fl} w={7 + 6 * fl} color={str(s, 'flc') ?? 'var(--sc-hot)'} />}
    </g>
  )
}

export function Pin({ xs, voltage, u }: { xs: number[]; voltage: number; u: number }) {
  const [a, b] = xs, mid = (a + b) / 2
  return (
    <g className="sc-stroke" fill="none" strokeWidth={5}>
      <path d={`M${a + 30} -110 V-235 H${b - 30} V-110`} strokeWidth={9} />
      <path d={`M${a + 30} -110 V-235 H${b - 30} V-110`} strokeWidth={4} style={{ stroke: 'var(--sc-glass)' }} />
      <rect x={mid - u * 2.2} y={-320 - u * 0.75} width={u * 4.4} height={u * 1.5} rx={u * 0.3} fill="var(--sc-glass)" strokeWidth={3.5} />
      <path d={`M${a} -190 V-320 H${mid - u * 2.2} M${b} -190 V-320 H${mid + u * 2.2}`} strokeWidth={3} />
      <text x={mid} y={-320 + u * 0.35} textAnchor="middle" fontSize={u} fontWeight={700} stroke="none">{voltage > 0.05 ? voltage.toFixed(2) : '0'} V</text>
      <text x={mid} y={-262} textAnchor="middle" fontSize={Math.min(u, 44)} stroke="none">Cầu muối</text>
    </g>
  )
}

export function HoodFrame({ w, top, fs = 22 }: { w: number; top: number; fs?: number }): ReactNode {
  const pw = Math.min(w - 40, fs * 15.5), px = -w / 2 + 14 // huy hiệu nhỏ ở góc trái, không chiếm cả bề ngang
  return (
    <g>
      <path d={`M${-w / 2} 0 V${top} H${w / 2} V0`} fill="none" stroke="var(--sc-warn)" strokeWidth={6} strokeLinejoin="round" />
      <rect x={px} y={top + 15} width={pw} height={fs * 1.6} rx={6} fill="var(--sc-bg)" stroke="var(--sc-warn)" strokeWidth={3} />
      <text x={px + pw / 2} y={top + 15 + fs * 1.1} textAnchor="middle" fontSize={fs} fontWeight={700} style={{ fill: 'var(--sc-warn)' }}>Tủ hút – giáo viên thực hiện</text>
    </g>
  )
}
