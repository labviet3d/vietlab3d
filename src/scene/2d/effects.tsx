// Hiệu ứng phía trên/bên ngoài bình và dụng cụ phụ: ngọn lửa, hơi nóng, khói, khí thoát, tia lửa, nhiệt kế, bóng đèn thử dẫn điện, đèn cồn, giá đỡ.
import type { ReactNode } from 'react'
import type { Geo } from './geometry'
import { clamp, num, rnd, str } from './palette'
import type { Phase } from './palette'

const dyn = (o: Record<string, string>) => o as unknown as React.CSSProperties

/** Ngọn lửa hình giọt nước (không viền ink): thân màu theo chất, lõi vàng + trắng, lõi XANH ở chân (đèn/bếp); dao động nhẹ bằng CSS (dừng khi giảm chuyển động). */
export function Flame({ x = 0, y = 0, size = 1, color = 'var(--sc-hot)', h, w, blue = 0.42, cone = false }: { x?: number; y?: number; size?: number; color?: string; h?: number; w?: number; blue?: number; cone?: boolean }) {
  const H = h ?? 52 * size, W = w ?? 14 * size
  const drop = (f: number, wf = f) => `M${-W * wf} 0 C${-W * 1.25 * wf} ${-H * 0.35 * f} ${-W * 0.35 * wf} ${-H * 0.72 * f} 0 ${-H * f} C${W * 0.35 * wf} ${-H * 0.72 * f} ${W * 1.25 * wf} ${-H * 0.35 * f} ${W * wf} 0 Z`
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none"><g className="a-flick">
      <ellipse cx={0} cy={-H * 0.45} rx={W * 2} ry={H * 0.75} fill={color} fillOpacity={0.12} />
      {cone ? (
        <>
          <path d={drop(1, 0.85)} fill="#9cc8ff" fillOpacity={0.42} />
          <path d={`M${-W * 0.62} 0 L0 ${-H * 0.62} L${W * 0.62} 0 Z`} fill="#2f6fe0" fillOpacity={0.92} strokeLinejoin="round" />
          <path d={`M${-W * 0.3} 0 L0 ${-H * 0.34} L${W * 0.3} 0 Z`} fill="#bcd9ff" fillOpacity={0.9} />
        </>
      ) : (
        <>
          <path d={drop(1)} fill={color} fillOpacity={0.88} />
          <path d={drop(0.68, 0.64)} fill="#ffc94a" fillOpacity={0.95} />
          <path d={drop(0.38, 0.34)} fill="#fff6d6" />
          {blue > 0 && <path d={drop(blue, 0.6)} fill="#5b86ff" fillOpacity={0.7} />}
        </>
      )}
    </g></g>
  )
}
export function Heat({ g, amount }: { g: Geo; amount: number }) {
  const xs = [-0.6, -0.2, 0.2, 0.6].map((f) => f * g.hw)
  return <g fill="none" className="sc-stroke" style={{ stroke: 'var(--sc-hot)' }} strokeWidth={3} opacity={clamp(amount, 0.25, 1)}>{xs.map((x, i) => <path key={i} className="a-drift" d={`M${x} ${g.it - 8} q8 -9 0 -18 t0 -18`} style={dyn({ '--rise': '-26px', '--dx': '0px', '--dur': '2.2s', '--delay': `${-i * 0.5}s` })} />)}</g>
}

export function Puffs({ g, amount, color, kind }: { g: Geo; amount: number; color: string; kind: 'steam' | 'smoke' }) { // khói/hơi: các nét lượn lên (không phải quả cầu)
  const n = Math.max(3, Math.round(amount * 6))
  if (kind === 'smoke') { // khói: cuộn tròn nở dần và mờ dần (a-drift: phóng 0,6→1,5), viền xám mảnh để thấy trên nền sáng
    const m = Math.max(4, Math.round(amount * 9)), tone = /^#[0-9a-f]{6}$/i.test(color) && !/^#f/i.test(color) ? color : '#e4eaf0'
    return <g>{Array.from({ length: m }, (_, i) => <g key={i} transform={`translate(${(rnd(i + 3) - 0.5) * g.hw * 1.3} ${g.it + 40})`}><g className="a-drift" style={dyn({ '--rise': `${-90 - rnd(i + 8) * 40}px`, '--dx': `${(rnd(i + 5) - 0.5) * 30}px`, '--dur': `${3.4 + rnd(i + 2) * 2}s`, '--delay': `${-i * 0.7}s` })}><circle r={10 + rnd(i + 9) * 8} fill={tone} fillOpacity={0.55} stroke="#6e7d8c" strokeOpacity={0.45} strokeWidth={1} /></g></g>)}</g>
  }
  const c = (kind as string) === 'smoke' && color !== 'var(--sc-glass)' && !/^#f/i.test(color) ? color : 'var(--sc-ink)'
  return <g fill="none" strokeLinecap="round" stroke={c} strokeWidth={(kind as string) === 'smoke' ? 6 : 3.5} strokeOpacity={0.5}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(i / Math.max(1, n - 1) - 0.5) * g.hw * 1.3} ${g.it + 56})`}><g className="a-drift" style={dyn({ '--rise': `${-100 - rnd(i + 8) * 30}px`, '--dx': `${(rnd(i + 5) - 0.5) * 18}px`, '--dur': `${3 + rnd(i + 2) * 1.8}s`, '--delay': `${-i * 0.6}s` })}><path d="M0 0 q14 -16 0 -30 t0 -30" strokeWidth={(kind as string) === 'smoke' ? 16 : 9} strokeOpacity={0.14} /><path d="M0 0 q14 -16 0 -30 t0 -30" /></g></g>)}</g>
}

export function Haze({ g, amount }: { g: Geo; amount: number }) { // khí thoát ra: các mũi tên đi lên
  const n = Math.max(3, Math.round(amount * 6))
  return <g className="sc-stroke" fill="none" strokeWidth={3} strokeOpacity={0.75}>{Array.from({ length: n }, (_, i) => <path key={i} className="a-rise" d="M0 0 V-22 M-6 -14 L0 -22 L6 -14" transform={`translate(${(i / Math.max(1, n - 1) - 0.5) * g.hw * 1.3} ${g.it - 4})`} style={dyn({ '--rise': '-44px', '--dur': '2.4s', '--delay': `${-i * 0.45}s` })} />)}</g>
}

export function Spark({ g }: { g: Geo }) { // tia lửa điện: hai điện cực đối diện, tia zigzag nhấp nháy + quầng sáng
  const y = g.it + 70
  return (
    <g pointerEvents="none">
      <circle cx={0} cy={y} r={30} fill="#ffe27a" fillOpacity={0.25} />
      <path d={`M${-g.hw - 12} ${y} h12 M${g.hw} ${y} h12`} className="sc-stroke" strokeWidth={7} strokeLinecap="round" />
      <g className="a-flick"><path d={`M${-g.hw + 2} ${y} l11 -12 10 24 10 -24 10 24 9 -12 h${g.hw - 20}`} fill="none" strokeWidth={3} strokeLinejoin="round" style={{ stroke: '#f2b705' }} /></g>
    </g>
  )
}

export function Thermometer({ g, tp }: { g: Geo; tp: number }) {
  const x = g.hw * 0.62, top = g.it - 30, bot = g.ib - 22, f = clamp((tp + 10) / 110, 0, 1), h = bot - top
  return (
    <g>
      <rect x={x - 5} y={top} width={10} height={h} rx={5} fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={2.5} />
      <rect x={x - 2.5} y={bot - h * f} width={5} height={h * f} fill="#d9342b" />
      <circle cx={x} cy={bot + 4} r={8} fill="#d9342b" stroke="var(--sc-ink)" strokeWidth={2.5} />
      <rect x={x + 9} y={top - 8} width={58} height={26} rx={4} fill="var(--sc-bg)" stroke="var(--sc-ink)" strokeWidth={2} />
      <text x={x + 38} y={top + 12} textAnchor="middle" fontSize={20} fontWeight={700}>{Math.round(tp)} °C</text>
    </g>
  )
}

export function Bulb({ g, glow, f = 1 }: { g: Geo; glow: number; f?: number }) { // thử dẫn điện: hai điện cực nhúng vào dung dịch, dây nối tới bóng đèn
  const y = g.it - 80
  return (
    <g className="sc-stroke" fill="none" strokeWidth={3}>
      <path d={`M-18 ${g.it - 16} V${g.ib - 32} M18 ${g.it - 16} V${g.ib - 32}`} strokeWidth={6} />
      <path d={`M-18 ${g.it - 16} V${y + 28} H-10 M18 ${g.it - 16} V${y + 28} H10`} />
      <g transform={`translate(0 ${y}) scale(${f}) translate(0 ${-y})`}>
      <circle cx={0} cy={y} r={28} fill={glow > 0.02 ? '#ffd54a' : 'var(--sc-glass)'} />
      {glow > 0.02 && <path d={`M-38 ${y} h-10 M38 ${y} h10 M-28 ${y - 28} l-7 -7 M28 ${y - 28} l7 -7`} strokeWidth={3} style={{ stroke: '#c58a00' }} />}
      <text x={0} y={y + 7} textAnchor="middle" fontSize={26} fontWeight={700} stroke={glow > 0.02 ? '#fff3b0' : 'var(--sc-bg)'} strokeWidth={5} paintOrder="stroke" style={{ fill: glow > 0.02 ? '#1f2933' : 'var(--sc-ink)' }}>{glow > 0.02 ? 'Sáng' : 'Tắt'}</text>
      </g>
    </g>
  )
}

export function AlcoholLamp({ lit, size = 1, flameH = 38 }: { lit: number; size?: number; flameH?: number }) {
  return (
    <g transform={`scale(${size})`}>
      <path d="M-30 0 Q-34 -12 -24 -30 L-14 -42 H14 L24 -30 Q34 -12 30 0 Z" fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-22 -14 H22" className="sc-stroke" strokeWidth={2} strokeOpacity={0.5} />
      <rect x={-9} y={-54} width={18} height={14} rx={3} fill="var(--sc-pale-solid)" stroke="var(--sc-ink)" strokeWidth={3} />
      <path d="M0 -54 V-62" className="sc-stroke" strokeWidth={3} />
      {lit > 0.02 && <Flame y={-62} h={flameH * (0.7 + 0.3 * clamp(lit, 0, 1))} w={11} />}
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

export function Tripod({ g, h = 52 }: { g: Geo; h?: number }) { // kiềng + lưới đỡ cốc/bình trên đèn cồn (h = chiều cao mặt lưới)
  const w = g.w * 0.46
  return (
    <g className="sc-stroke" fill="none" strokeWidth={4}>
      <path d={`M${-w} 0 L${-w + 8} ${-h} M${w} 0 L${w - 8} ${-h} M0 0 V${-h}`} strokeWidth={5} />
      <path d={`M${-w - 4} ${-h} H${w + 4}`} strokeWidth={6} />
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

/** Chân ngọn lửa cháy: ở miệng (khí cháy tại đầu ống), trên mẫu rắn treo/đặt, trên mặt chất lỏng đang cháy, hoặc ở đáy. */
const flameBase = (s: Phase, g: Geo) => {
  if (str(s, 'flp') === 'mouth') return g.it - 2
  const hasLq = Boolean(str(s, 'lq')) && num(s, 'lv') > 0.02, surf = g.ib - clamp(num(s, 'lv'), 0, 1) * (g.ib - g.it)
  if (str(s, 'sk') === 'lump' && num(s, 'sa') > 0.05) return str(s, 'sp') === 'hang' ? g.it + 70 + (hasLq ? 0 : 20) - 20 : (str(s, 'sp') === 'float' ? surf : g.ib - 40)
  return hasLq ? surf : g.ib - 14
}
export function overlays(s: Phase, g: Geo, ink: ReactNode[] = [], u = 0): ReactNode[] {
  const out = [...ink]
  if (num(s, 'ht') > 0.02) out.push(<Heat key="ht" g={g} amount={num(s, 'ht')} />)
  if (num(s, 'st') > 0.02) out.push(<Puffs key="st" g={g} amount={num(s, 'st')} color="var(--sc-glass)" kind="steam" />)
  if (num(s, 'sm') > 0.01) out.push(<Puffs key="sm" g={g} amount={num(s, 'sm') * (num(s, 'fl') > 0.02 && str(s, 'flp') !== 'mouth' ? 0.6 : 1)} color={str(s, 'smc') ?? '#e6e6e6'} kind="smoke" />)
  if (num(s, 'gz') > 0.02) out.push(<Haze key="gz" g={g} amount={num(s, 'gz')} />)
  if (num(s, 'spk') > 0.02) out.push(<Spark key="spk" g={g} />)
  if (num(s, 'fl') > 0.02) {
    const base = flameBase(s, g), size = 0.6 + 0.9 * clamp(num(s, 'fl'), 0, 1), mouth = str(s, 'flp') === 'mouth'
    const hF = mouth ? undefined : Math.max(14, Math.min(52 * size, 0.28 * (g.ib - g.it), base - g.it - 28)) // ngọn lửa trên mẫu/mặt chất lỏng: nhỏ, không quá ½ chiều cao bình, không vượt miệng
    out.push(<Flame key="fl" y={base} size={size} h={hF} w={hF ? 14 * size * (hF / (52 * size)) * 0.85 : undefined} color={str(s, 'flc') ?? 'var(--sc-hot)'} />)
  }
  if ('tp' in s) out.push(<Thermometer key="tp" g={g} tp={num(s, 'tp')} />)
  if (num(s, 'el') > 0.5) out.push(<Bulb key="el" g={g} glow={num(s, 'bu')} f={clamp((u * 0.85) / 26, 1, 2.2)} />)
  return out
}
