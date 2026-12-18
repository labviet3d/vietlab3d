// Hiệu ứng phía trên/bên ngoài bình và dụng cụ phụ: ngọn lửa, hơi nóng, khói, khí thoát, tia lửa, nhiệt kế, bóng đèn thử dẫn điện, đèn cồn, giá đỡ.
import type { ReactNode } from 'react'
import type { Geo } from './geometry'
import { clamp, num, rnd, str } from './palette'
import type { Phase } from './palette'

const dyn = (o: Record<string, string>) => o as unknown as React.CSSProperties

export function Flame({ x = 0, y = 0, size = 1, color = 'var(--sc-hot)' }: { x?: number; y?: number; size?: number; color?: string }) {
  const k = 26 * size
  return (
    <g transform={`translate(${x} ${y})`}><g className="a-flick">
      <ellipse cx={0} cy={-k * 1.1} rx={k * 1.3} ry={k * 1.7} fill={color} fillOpacity={0.14} stroke="none" />
      <path d={`M${-k * 0.55} 0 Q${-k * 0.8} ${-k * 1.2} 0 ${-k * 2.6} Q${k * 0.8} ${-k * 1.2} ${k * 0.55} 0 Z`} fill={color} stroke="var(--sc-ink)" strokeOpacity={0.55} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={`M${-k * 0.36} 0 Q${-k * 0.5} ${-k * 0.9} 0 ${-k * 1.8} Q${k * 0.5} ${-k * 0.9} ${k * 0.36} 0 Z`} fill="#ffc94a" fillOpacity={0.95} />
      <path d={`M${-k * 0.17} 0 Q${-k * 0.24} ${-k * 0.5} 0 ${-k * 0.95} Q${k * 0.24} ${-k * 0.5} ${k * 0.17} 0 Z`} fill="#fff6d6" />
    </g></g>
  )
}
export function Heat({ g, amount }: { g: Geo; amount: number }) {
  const xs = [-0.6, -0.2, 0.2, 0.6].map((f) => f * g.hw)
  return <g fill="none" className="sc-stroke" style={{ stroke: 'var(--sc-hot)' }} strokeWidth={3} opacity={clamp(amount, 0.25, 1)}>{xs.map((x, i) => <path key={i} className="a-drift" d={`M${x} ${g.it - 8} q8 -9 0 -18 t0 -18`} style={dyn({ '--rise': '-26px', '--dx': '0px', '--dur': '2.2s', '--delay': `${-i * 0.5}s` })} />)}</g>
}

export function Puffs({ g, amount, color, kind }: { g: Geo; amount: number; color: string; kind: 'steam' | 'smoke' }) { // khói/hơi: các nét lượn lên (không phải quả cầu)
  const n = Math.max(3, Math.round(amount * 6))
  const c = kind === 'smoke' && color !== 'var(--sc-glass)' && !/^#f/i.test(color) ? color : 'var(--sc-ink)'
  return <g fill="none" strokeLinecap="round" stroke={c} strokeWidth={kind === 'smoke' ? 6 : 3.5} strokeOpacity={0.5}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(i / Math.max(1, n - 1) - 0.5) * g.hw * 1.3} ${g.it + 56})`}><g className="a-drift" style={dyn({ '--rise': `${-100 - rnd(i + 8) * 30}px`, '--dx': `${(rnd(i + 5) - 0.5) * 18}px`, '--dur': `${3 + rnd(i + 2) * 1.8}s`, '--delay': `${-i * 0.6}s` })}><path d="M0 0 q14 -16 0 -30 t0 -30" strokeWidth={kind === 'smoke' ? 16 : 9} strokeOpacity={0.14} /><path d="M0 0 q14 -16 0 -30 t0 -30" /></g></g>)}</g>
}

export function Haze({ g, amount }: { g: Geo; amount: number }) { // khí thoát ra: các mũi tên đi lên
  const n = Math.max(3, Math.round(amount * 6))
  return <g className="sc-stroke" fill="none" strokeWidth={3} strokeOpacity={0.75}>{Array.from({ length: n }, (_, i) => <path key={i} className="a-rise" d="M0 0 V-22 M-6 -14 L0 -22 L6 -14" transform={`translate(${(i / Math.max(1, n - 1) - 0.5) * g.hw * 1.3} ${g.it - 4})`} style={dyn({ '--rise': '-44px', '--dur': '2.4s', '--delay': `${-i * 0.45}s` })} />)}</g>
}

export function Spark({ g }: { g: Geo }) {
  return <path d={`M${-g.hw - 16} ${g.it + 70} h14 l9 -12 10 24 10 -24 10 24 9 -12 h14`} fill="none" strokeWidth={3} className="sc-stroke" style={{ stroke: 'var(--sc-hot)' }} />
}

export function Thermometer({ g, tp }: { g: Geo; tp: number }) {
  const x = g.hw * 0.62, top = g.it - 30, bot = g.ib - 22, f = clamp((tp + 10) / 110, 0, 1), h = bot - top
  return (
    <g>
      <rect x={x - 5} y={top} width={10} height={h} rx={5} fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={2.5} />
      <rect x={x - 2.5} y={bot - h * f} width={5} height={h * f} fill="#d9342b" />
      <circle cx={x} cy={bot + 4} r={8} fill="#d9342b" stroke="var(--sc-ink)" strokeWidth={2.5} />
      <rect x={x - 82} y={g.it + 6} width={66} height={32} rx={4} fill="var(--sc-bg)" stroke="var(--sc-ink)" strokeWidth={2} />
      <text x={x - 49} y={g.it + 29} textAnchor="middle" fontSize={26} fontWeight={700}>{Math.round(tp)} °C</text>
    </g>
  )
}

export function Bulb({ g, glow }: { g: Geo; glow: number }) { // thử dẫn điện: hai điện cực nhúng vào dung dịch, dây nối tới bóng đèn
  const y = g.it - 80
  return (
    <g className="sc-stroke" fill="none" strokeWidth={3}>
      <path d={`M-18 ${g.it - 16} V${g.ib - 32} M18 ${g.it - 16} V${g.ib - 32}`} strokeWidth={6} />
      <path d={`M-18 ${g.it - 16} V${y + 28} H-10 M18 ${g.it - 16} V${y + 28} H10`} />
      <circle cx={0} cy={y} r={28} fill={glow > 0.02 ? '#ffd54a' : 'var(--sc-glass)'} />
      {glow > 0.02 && <path d={`M-38 ${y} h-10 M38 ${y} h10 M-28 ${y - 28} l-7 -7 M28 ${y - 28} l7 -7`} strokeWidth={3} style={{ stroke: '#c58a00' }} />}
      <text x={0} y={y + 7} textAnchor="middle" fontSize={26} fontWeight={700} stroke={glow > 0.02 ? '#fff3b0' : 'var(--sc-bg)'} strokeWidth={5} paintOrder="stroke" style={{ fill: glow > 0.02 ? '#1f2933' : 'var(--sc-ink)' }}>{glow > 0.02 ? 'Sáng' : 'Tắt'}</text>
    </g>
  )
}

export function AlcoholLamp({ lit, size = 1 }: { lit: number; size?: number }) {
  return (
    <g transform={`scale(${size})`}>
      <path d="M-30 0 Q-34 -12 -24 -30 L-14 -42 H14 L24 -30 Q34 -12 30 0 Z" fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-22 -14 H22" className="sc-stroke" strokeWidth={2} strokeOpacity={0.5} />
      <rect x={-9} y={-54} width={18} height={14} rx={3} fill="var(--sc-pale-solid)" stroke="var(--sc-ink)" strokeWidth={3} />
      <path d="M0 -54 V-62" className="sc-stroke" strokeWidth={3} />
      {lit > 0.02 && <Flame y={-62} size={0.8 + 0.5 * clamp(lit, 0, 1)} />}
    </g>
  )
}

export function ClampStand({ g, lift = 0 }: { g: Geo; lift?: number }) { // giá sắt + kẹp ống nghiệm ở khoảng 2/3 chiều cao
  const y = g.it + (g.ib - g.it) * 0.28 - lift
  return (
    <g className="sc-stroke" strokeWidth={4} fill="none">
      <path d="M66 0 V-250" strokeWidth={7} />
      <path d="M44 0 H88" strokeWidth={8} />
      <path d={`M66 ${y} H${g.hw + 6}`} strokeWidth={6} />
      <path d={`M${-g.hw - 8} ${y - 8} H${g.hw + 8} M${-g.hw - 8} ${y + 8} H${g.hw + 8}`} strokeWidth={5} />
    </g>
  )
}

export function Tripod({ g }: { g: Geo }) { // kiềng + lưới đỡ cốc/bình trên đèn cồn
  const w = g.w * 0.46
  return (
    <g className="sc-stroke" fill="none" strokeWidth={4}>
      <path d={`M${-w} 0 L${-w + 8} -52 M${w} 0 L${w - 8} -52 M0 0 V-52`} strokeWidth={5} />
      <path d={`M${-w - 4} -52 H${w + 4}`} strokeWidth={6} />
    </g>
  )
}

export function Rack({ w }: { w: number }) {
  return (
    <g className="sc-stroke" strokeWidth={3}>
      <rect x={-w / 2} y={-70} width={w} height={12} rx={2} fill="var(--sc-bench)" />
      <path d={`M${-w / 2 + 10} -58 L${-w / 2 + 2} 0 M${w / 2 - 10} -58 L${w / 2 - 2} 0`} fill="none" strokeWidth={5} />
    </g>
  )
}

export function overlays(s: Phase, g: Geo, ink: ReactNode[] = []): ReactNode[] {
  const out = [...ink]
  if (num(s, 'ht') > 0.02) out.push(<Heat key="ht" g={g} amount={num(s, 'ht')} />)
  if (num(s, 'st') > 0.02) out.push(<Puffs key="st" g={g} amount={num(s, 'st')} color="var(--sc-glass)" kind="steam" />)
  if (num(s, 'sm') > 0.01) out.push(<Puffs key="sm" g={g} amount={num(s, 'sm')} color={str(s, 'smc') ?? '#e6e6e6'} kind="smoke" />)
  if (num(s, 'gz') > 0.02) out.push(<Haze key="gz" g={g} amount={num(s, 'gz')} />)
  if (num(s, 'spk') > 0.02) out.push(<Spark key="spk" g={g} />)
  if (num(s, 'fl') > 0.02) out.push(<Flame key="fl" y={str(s, 'flp') === 'mouth' ? g.it - 2 : g.ib - 14} size={0.6 + 0.9 * clamp(num(s, 'fl'), 0, 1)} color={str(s, 'flc') ?? 'var(--sc-hot)'} />)
  if ('tp' in s) out.push(<Thermometer key="tp" g={g} tp={num(s, 'tp')} />)
  if (num(s, 'el') > 0.5) out.push(<Bulb key="el" g={g} glow={num(s, 'bu')} />)
  return out
}
