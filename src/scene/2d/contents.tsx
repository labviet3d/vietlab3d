// Chất bên trong bình: dung dịch, lớp lỏng thứ hai, khí, chất rắn, kết tủa, bọt, độ đục... Mọi nét ≥ 2 px; chất nhạt được pha màu và có viền để thấy được.
import type { ReactNode } from 'react'
import type { Geo } from './geometry'
import { clamp, darken, isHex, isPale, lum, sat, liquidFill, num, rnd, solidFill, str } from './palette'
import type { Phase } from './palette'
import { Dropper, GasBubbles, Pour, Ripples, Spoon, Tongs } from './motion'

const SW = 2.5
export const isColourlessGas = (s: Phase) => num(s, 'ga') > 0.02 && (!str(s, 'gc') || (isHex(str(s, 'gc')) && lum(str(s, 'gc') as string) > 0.9))
const gasFill = (c?: string) => (isHex(c) ? (isPale(c) ? darken(c, 30) : c) : 'var(--sc-pale-solid)')

/** Đặc điểm bọt theo loại khí (lấy ý từ bản HTML phát thảo): n số lượng, r cỡ, v tốc độ nổi, grow độ phình khi nổi. */
export type Gp = { n: number; r: number; v: number; grow: number }
export const GASP: Record<string, Gp> = { H2: { n: 1.4, r: 0.6, v: 1.5, grow: 0.12 }, CO2: { n: 0.9, r: 1.15, v: 0.8, grow: 0.3 }, O2: { n: 0.7, r: 0.8, v: 0.9, grow: 0.15 }, Cl2: { n: 0.8, r: 0.85, v: 0.8, grow: 0.2 }, NH3: { n: 1.1, r: 0.7, v: 1.1, grow: 0.2 }, SO2: { n: 0.9, r: 0.9, v: 0.9, grow: 0.2 }, NO2: { n: 0.9, r: 1, v: 0.9, grow: 0.2 }, NO: { n: 0.8, r: 0.9, v: 1, grow: 0.2 }, H2S: { n: 0.8, r: 0.8, v: 0.9, grow: 0.2 }, N2: { n: 0.7, r: 0.8, v: 0.9, grow: 0.15 } }
export type Fx = {
  gas?: number; q?: number; gp?: Gp; spr?: number; pk?: 'floc' | 'curd' | 'fine'; rate?: number; dis?: boolean; fizz?: boolean
  fall?: number; tc?: number; rip?: number; drip?: number; pour?: number; holder?: boolean }
export function Contents({ s, g, id, pat, fx }: { s: Phase; g: Geo; id: string; pat: string; fx?: Fx }) {
  const span = g.ib - g.it
  const hasLq = Boolean(str(s, 'lq')) && num(s, 'lv') > 0.005
  const surf = g.ib - clamp(num(s, 'lv'), 0, 1) * span
  const l2h = str(s, 'l2') && num(s, 'l2v') > 0.005 ? Math.max(30, clamp(num(s, 'l2v'), 0, 1) * span) : 0 // lớp trên luôn đủ dày để thấy
  const l2top = (hasLq ? surf : g.ib) - l2h
  const fill = liquidFill(str(s, 'lq'))
  const out: ReactNode[] = []
  const gasTop = g.it, gasBot = hasLq ? Math.min(surf, l2top) : l2top
  if (num(s, 'ga') > 0.01) out.push(<rect key="gas" x={-g.w} y={gasTop} width={g.w * 2} height={Math.max(0, gasBot - gasTop)} fill={gasFill(str(s, 'gc'))} fillOpacity={clamp(num(s, 'ga') * 0.8, 0, 0.85)} />)
  const gasPale = isColourlessGas(s)
  if (num(s, 'ga') > 0.02 && !gasPale) out.push(<rect key="gframe" x={-g.hw + 3} y={gasTop + 4} width={g.hw * 2 - 6} height={Math.max(14, gasBot - gasTop - 8)} fill="none" className="sc-stroke" strokeWidth={2} strokeDasharray="7 6" strokeOpacity={0.45} />)
  if (gasPale) out.push(<g key="gl"><rect x={-g.hw + 3} y={gasTop + 4} width={g.hw * 2 - 6} height={Math.max(14, gasBot - gasTop - 8)} fill="none" className="sc-stroke" strokeWidth={2} strokeDasharray="7 6" strokeOpacity={0.6} /></g>)
  if (num(s, 'ga') > 0.02) for (let i = 0; i < 9; i++) out.push(<circle key={`gd${i}`} cx={(rnd(i + 30) - 0.5) * g.hw * 1.6} cy={gasTop + 14 + rnd(i + 31) * Math.max(10, gasBot - gasTop - 24)} r={3} fill="var(--sc-ink)" fillOpacity={0.4} />) // hạt khí
  if (hasLq) {
    out.push(<rect key="lq" x={-g.w} y={surf} width={g.w * 2} height={g.ib - surf + 6} fill={fill} />)
    if (isPale(str(s, 'lq'))) for (let i = 0; i < 4; i++) out.push(<circle key={`sp${i}`} cx={(rnd(i + 70) - 0.5) * g.hw * 1.4} cy={surf + 10 + rnd(i + 71) * Math.max(8, g.ib - surf - 20)} r={2} fill="#fff" fillOpacity={0.55} />) // dung dịch không màu: gradient mịn + vài điểm lấp lánh (không vân chéo)
    out.push(<rect key="lqv" x={-g.w} y={surf} width={g.w * 2} height={g.ib - surf + 6} fill={`url(#${pat}ld)`} />, <rect key="lqh2" x={-g.w} y={surf} width={g.w * 2} height={g.ib - surf + 6} fill={`url(#${pat}lv)`} />) // chiều sâu: tối dần xuống đáy, trụ tròn: sáng giữa-trái tối mép
    out.push(<rect key="lhl" x={-g.hw * 0.55} y={surf + 10} width={4} height={Math.max(0, g.ib - surf - 26)} rx={2} fill="#fff" fillOpacity={0.3} />)
  // mặt thoáng phát sáng + đốm sáng lơ lửng
    out.push(<ellipse key="mn" cx={0} cy={surf} rx={g.hw} ry={5} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeOpacity={0.95} strokeWidth={1.8} />, <ellipse key="mn2" cx={0} cy={surf} rx={g.hw} ry={9} fill="#fff" fillOpacity={0.12} />)
    for (let i = 0; i < 9; i++) out.push(<circle key={`sk${i}`} className="a-drift" cx={(rnd(i + 90) - 0.5) * g.hw * 1.5} cy={surf + 14 + rnd(i + 91) * Math.max(10, g.ib - surf - 30)} r={1.4 + rnd(i + 92) * 2.2} fill="#fff" fillOpacity={0.6} style={{ ['--rise' as string]: '-12px', ['--dx' as string]: '6px', ['--dur' as string]: `${6 + rnd(i) * 4}s`, ['--delay' as string]: `${-rnd(i + 3) * 8}s` }} />)
    if (num(s, 'ta') > 0.3 && /^#f[0-9a-f]f/i.test(str(s, 'tc') ?? '#ffffff')) out.push(<rect key="tab" x={-g.w} y={surf} width={g.w * 2} height={g.ib - surf + 6} fill="#8aa2b4" fillOpacity={0.55 * num(s, 'ta')} />) // đục trắng trên nền sáng: lót xám xanh để thấy được sữa đục
    if (num(s, 'ta') > 0.02) out.push(<rect key="ta" x={-g.w} y={surf} width={g.w * 2} height={g.ib - surf + 6} fill={str(s, 'tc') ?? '#ffffff'} fillOpacity={clamp(num(s, 'ta') * 0.7, 0, 0.75) * (fx?.drip !== undefined ? 0.35 + 0.65 * clamp(fx.drip / 0.45, 0, 1) : 1)} />)
    if (num(s, 'ta') > 0.1 && fx?.drip === undefined && fx?.pour === undefined) for (let i = 0; i < Math.round(num(s, 'ta') * 30); i++) { const cx = (rnd(i) - 0.5) * g.hw * 1.7, cy = surf + 10 + rnd(i + 9) * Math.max(6, g.ib - surf - 18); out.push(<ellipse key={`ts${i}`} cx={cx} cy={cy} rx={2.5 + rnd(i + 3) * 4} ry={2.2 + rnd(i + 4) * 3.5} fill={str(s, 'tc') && isHex(str(s, 'tc')) ? (str(s, 'tc') as string) : '#ffffff'} stroke="var(--sc-ink)" strokeOpacity={0.6} strokeWidth={1.4} />) }
  }
  if (l2h > 2) {
    out.push(<rect key="l2" x={-g.w} y={l2top} width={g.w * 2} height={l2h} fill={isPale(str(s, 'l2')) ? darken(liquidFill(str(s, 'l2')), 28) : liquidFill(str(s, 'l2'))} />)
    out.push(<path key="l2s" d={`M${-g.hw} ${l2top} H${g.hw} M${-g.hw} ${hasLq ? surf : g.ib} H${g.hw}`} className="sc-stroke" strokeWidth={SW} strokeOpacity={0.75} />)
  }
  if (num(s, 'cons') > 0) out.push(<g key="cons">{Array.from({ length: Math.round(num(s, 'cons') * 12) }, (_, i) => <circle key={i} cx={(rnd(i + 4) - 0.5) * g.hw * 1.5} cy={surf + 8 + rnd(i + 2) * (g.ib - surf - 14)} r={4} fill="var(--sc-ink)" fillOpacity={0.35} />)}</g>)
  // kết tủa: đống ở đáy + hạt đang lắng
  const pa = clamp(num(s, 'pa'), 0, 1)
  if (pa > 0.01) {
    const ph = 8 + pa * 46, pcc = str(s, 'pc'), white = isPale(pcc) && isHex(pcc) && sat(pcc) < 0.12
    const pf = white ? (pcc as string) : darken(solidFill(pcc), isPale(pcc) ? 6 : 12) // kết tủa trắng vẽ TRẮNG (viền đậm + chấm) đúng nhãn, ph = 8 + pa * 46
    if (fx?.drip !== undefined) { // nhỏ giọt: ĐỤC (mây) hình thành từ chỗ giọt rơi, lan ra, rồi bông mịn lắng xuống đáy
      const pg = fx.drip, spread = clamp(pg / 0.45, 0, 1), settle = clamp((pg - 0.45) / 0.4, 0, 1), A = clamp(pa / 0.8, 0, 1)
      const hh = ph * settle * 0.9
      for (let i = 0; i < 9; i++) out.push(<ellipse key={`cl${i}`} cx={(rnd(i + 130) - 0.5) * g.hw * 1.3 * (0.3 + spread)} cy={surf + 12 + rnd(i + 131) * Math.max(10, g.ib - surf - hh - 24) * clamp(pg / 0.3, 0, 1)} rx={Math.min(g.hw * 0.7, (14 + rnd(i + 132) * 16) * (0.4 + spread))} ry={14 + rnd(i + 133) * 18} fill={pf} fillOpacity={0.42 * A * (1 - settle * 0.7)} />)
      if (settle > 0.02) out.push(<path key="flo" d={`M${-g.hw} ${g.ib + 4} Q${-g.hw * 0.5} ${g.ib - hh * 0.8} 0 ${g.ib - hh} Q${g.hw * 0.5} ${g.ib - hh * 0.8} ${g.hw} ${g.ib + 4} Z`} fill={pf} fillOpacity={0.85 * A} stroke={pf} strokeOpacity={0.4} strokeWidth={1.2} />)
    } else {
    const pk = fx?.pk ?? 'floc', amp = pk === 'floc' ? 0.38 : pk === 'curd' ? 0.3 : 0.12, pale = isPale(pcc), edge = white ? '#587b96' : pale ? darken(solidFill(pcc), 48) : darken(solidFill(pcc), 40)
    const yT = (k: number) => g.ib - ph * (0.75 + amp * Math.sin(k * 1.7)), xk = (k: number) => -g.hw + (g.hw * 2 * k) / 12
    const prof = Array.from({ length: 13 }, (_, k) => `${xk(k).toFixed(1)} ${yT(k).toFixed(1)}`).join(' L')
    out.push(<path key="pre" d={`M${-g.hw} ${g.ib + 4} L${prof} L${g.hw} ${g.ib + 4} Z`} fill={pf} fillOpacity={0.92} />)
    if (pale || pk === 'fine') out.push(<path key="preh" d={`M${prof}`} fill="none" stroke={edge} strokeOpacity={0.7} strokeWidth={1.5} />)
    if (pk === 'floc') for (let k = 0; k < 14; k++) out.push(<ellipse key={`fl${k}`} cx={-g.hw + 6 + rnd(k + 40) * (g.hw * 2 - 12)} cy={yT(k * 0.9) + 2} rx={8 + (k % 3) * 2.5} ry={5 + (k % 2) * 2.5} fill={pf} fillOpacity={0.95} stroke={edge} strokeOpacity={white ? 0.85 : 0.45} strokeWidth={white ? 1.3 : 0.9} />) // bông: cụm xốp mềm, viền mờ
    else if (pk === 'curd') for (let k = 0; k < 10; k++) { const cx = -g.hw + 6 + rnd(k + 50) * (g.hw * 2 - 12), r = 4 + (k % 4) * 1.6; out.push(<g key={`cu${k}`}><circle cx={cx} cy={yT(k) + 1} r={r} fill={pf} stroke={edge} strokeOpacity={0.7} strokeWidth={0.9} /><circle cx={cx - r * 0.3} cy={yT(k) - r * 0.3} r={r * 0.3} fill="#fff" fillOpacity={0.9} /></g>) } // vón cục: hạt tròn đặc có điểm sáng
    else for (let k = 0; k < 14; k++) out.push(<circle key={`fi${k}`} cx={-g.hw + 6 + rnd(k + 60) * (g.hw * 2 - 12)} cy={g.ib - 4 - rnd(k + 61) * ph * 0.7} r={1.5} fill={edge} fillOpacity={0.5} />) // mịn: hạt nhỏ, mặt lắng phẳng
    if (hasLq) { // hạt lơ lửng/lắng CHỈ khi lượng kết tủa đang thay đổi (đang phản ứng)
      const sus = Math.round(clamp(fx?.rate ?? 0, 0, 1) * (fx?.q === 0 ? 7 : 18))
      for (let i = 0; i < sus; i++) { const cx = (rnd(i + 20) - 0.5) * g.hw * 1.6, cy = surf + 8 + rnd(i + 25) * 16, rr = pk === 'fine' ? 1.4 + rnd(i + 5) : pk === 'curd' ? 2.4 + rnd(i + 5) * 1.2 : 3 + rnd(i + 5) * 3; out.push(<ellipse key={`pd${i}`} className="a-fall" cx={cx} cy={cy} rx={rr} ry={pk === 'floc' ? rr * 0.7 : rr} fill={pf} fillOpacity={0.85} stroke={edge} strokeOpacity={0.5} strokeWidth={0.9} style={{ ['--fall' as string]: `${Math.max(10, g.ib - ph - surf - 16)}px`, ['--delay' as string]: `${-i * 0.4}s`, ['--dur' as string]: `${3.2 + rnd(i) * 1.8}s` }} />) }
    }
    }
  }
  const solidNodes = solids(s, g, surf, hasLq, pat)
  const falling = fx?.fall !== undefined && fx.fall < 1 && solidNodes.length > 0
  if (!falling) out.push(...solidNodes)
  if (fx?.rip !== undefined && fx.rip > 0 && hasLq) out.push(<Ripples key="rip" g={g} surf={surf} u={fx.rip} plume={isHex(str(s, 'lq')) ? darken(str(s, 'lq') as string, 14) : undefined} />)
  const bb = clamp(num(s, 'bb'), 0, 1)
  if (bb > 0.01) {
    const top = hasLq ? surf : g.it, n = Math.ceil(bb * 38 * (fx?.gp?.n ?? 1) * (fx?.q === 0 ? 0.4 : 1)), travel = g.ib - top - 14
    const sk = str(s, 'sk'), sa = clamp(num(s, 'sa'), 0, 1), sp = str(s, 'sp') ?? 'bottom'
    const lr = Math.min(g.hw * 0.85, 14 + 30 * sa ** 0.6) // bán kính khối kim loại (khớp solids)
    // bọt sinh ra TỪ BỀ MẶT chất rắn (nếu có), rồi bay lên và nở dần; số bọt tăng theo bb
    const src = sk === 'lump' && sa > 0.01 ? { x: lr * 0.9, y: (sp === 'bottom' ? g.ib - 4 - lr * 0.7 : sp === 'mid' ? (surf + g.ib) / 2 : g.ib - 20) - lr * 0.4 }
      : (sk === 'wire' || sk === 'strip') && sa > 0.01 ? { x: 10, y: Math.min(g.ib - 24, (surf + g.ib) / 2) }
      : sk === 'powder' ? { x: g.hw * 0.9, y: g.ib - 14 } : { x: g.hw * 0.75, y: g.ib - 10 }
    const bcol = str(s, 'bc') && !isPale(str(s, 'bc')) ? (str(s, 'bc') as string) : '#ffffff'
    for (let i = 0; i < n; i++) {
      const r = (i % 4 === 0 ? 2.5 + rnd(i + 2) * 2 : 4.5 + rnd(i + 7) * 8) * (0.85 + 0.5 * bb) * (fx?.gp?.r ?? 1), cx = (rnd(i + 40) - 0.5) * 2 * src.x * 1.25
      const room = Math.max(24, src.y - top - 8)
      out.push(<g key={`b${i}`} className="a-rise" style={{ ['--rise' as string]: `${-Math.min(travel, room)}px`, ['--dur' as string]: `${(2 + rnd(i) * 1.6) / (fx?.gp?.v ?? 1)}s`, ['--end' as string]: `${1 + (fx?.gp?.grow ?? 0.2) * 1.5}`, ['--delay' as string]: `${-rnd(i + 3) * 3}s` }}>
        <circle cx={cx} cy={src.y - rnd(i + 11) * 6} r={r} fill={bcol === '#ffffff' ? `url(#${pat}bu)` : bcol} fillOpacity={bcol === '#ffffff' ? 1 : 0.4} stroke={bcol === '#ffffff' ? '#fff' : bcol} strokeOpacity={bcol === '#ffffff' ? 0.85 : 0.9} strokeWidth={1.3} />
        <circle cx={cx - r * 0.35} cy={src.y - rnd(i + 11) * 6 - r * 0.35} r={Math.max(1, r * 0.25)} fill="#fff" fillOpacity={0.9} />
      </g>)
    }
    if (hasLq && bb > 0.4) for (let i = 0; i < Math.round(8 + bb * 10); i++) out.push(<circle key={`fr${i}`} cx={(rnd(i + 120) - 0.5) * g.hw * 1.8} cy={surf - 1 + rnd(i + 121) * 4} r={2.4 + rnd(i + 122) * 3.4} fill={`url(#${pat}bu)`} stroke="#fff" strokeOpacity={0.8} strokeWidth={1.1} />) // hàng bọt ở mặt thoáng
    if (sk === 'lump' && sa > 0.01) for (let i = 0; i < Math.round(bb * 6); i++) out.push(<circle key={`cb${i}`} cx={Math.cos(i * 1.7) * lr * 0.9} cy={src.y + lr * 0.4 - Math.abs(Math.sin(i * 2.3)) * lr * 0.9} r={2 + (i % 2)} fill="#fff" fillOpacity={0.75} stroke="var(--sc-ink)" strokeOpacity={0.4} strokeWidth={1.2} />) // bọt bám trên bề mặt kim loại
  }
  if (num(s, 'gl') > 0.02) out.push(<circle key="gl" cx={0} cy={g.ib - 22} r={26 + num(s, 'gl') * 26} fill={str(s, 'glc') ?? 'var(--sc-hot)'} fillOpacity={0.45 * num(s, 'gl')} />)
  if (num(s, 'fs') > 0.02) for (let i = 0; i < 10; i++) out.push(<circle key={`fs${i}`} cx={(rnd(i + 60) - 0.5) * g.hw * 1.7} cy={(hasLq ? surf : g.it + 20) + 4 - rnd(i + 2) * 22 * num(s, 'fs')} r={6 + rnd(i) * 5} fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={2} fillOpacity={0.9} />)
  if (num(s, 'mir') > 0.02) { const r = g.hw - 5, y0 = g.ib - 120, d = g.kind === 'tube' ? `M${-r} ${y0} V${g.ib - 38} A${r} ${r} 0 0 0 ${r} ${g.ib - 38} V${y0}` : `M${-r} ${y0} V${g.ib - 12} H${r} V${y0}`
    out.push(<g key="mir" fill="none" strokeLinecap="round" opacity={clamp(num(s, 'mir') + 0.25, 0.4, 1)}><path d={d} stroke="var(--sc-ink)" strokeWidth={12} /><path d={d} stroke="#eef2f6" strokeWidth={7} strokeDasharray="22 7" /></g>) }
  if (num(s, 'et') > 0.02) out.push(<path key="et" d={`M${-g.hw + 4} ${g.it + 40} l9 4 M${g.hw - 4} ${g.it + 54} l-9 4 M${-g.hw + 4} ${g.it + 80} l9 4`} className="sc-stroke" strokeWidth={2} strokeOpacity={num(s, 'et')} />)
  if (fx?.gas !== undefined && hasLq) out.push(<GasBubbles key="gas" g={g} surf={surf} p={fx.gas} pat={pat} />)
  let sprNode: ReactNode = null
  const yr = str(s, 'sp') === 'mid' ? (surf + g.ib) / 2 : str(s, 'sp') === 'float' ? surf - 6 : g.ib - 20
  const H = g.ib - g.it + 8, Lq = hasLq ? Math.max(0, yr - surf) : 0, ta = 0.45
  const travelled = (t: number) => (t < ta ? (H - Lq) * (t / ta) ** 2 : H - Lq + (Lq * (t - ta)) / (1 - ta)) // rơi tự do trong không khí rồi chìm chậm (kéo/nhớt) trong chất lỏng
  const dy = -(H - travelled(fx?.fall ?? 1))
  if (fx?.spr !== undefined && fx.spr > 0 && fx.spr < 1) { // hạt bột rắc: rơi, chạm mặt, CHÌM chậm (hạt nhỏ chậm hơn, lắc ngang nhẹ, có vệt), lắng dần ở đáy
    const c = solidFill(str(s, 'sc') ?? '#d8d8d8'), y0 = g.it - 70, ys = hasLq ? surf : g.ib - 14, flt = str(s, 'sp') === 'float', fa = 0.2
    sprNode = (<g key="spr">{Array.from({ length: fx.q === 0 ? 14 : 36 }, (_, i) => {
      const u = clamp((fx.spr! - rnd(i + 5) * 0.4) / 0.6, 0, 1), sz = rnd(i + 9), r = 1.7 + sz * 2.3
      if (u <= 0 || (u >= 1 && !hasLq)) return null
      const w = clamp(((u - fa) / (1 - fa)) * (0.7 + 0.5 * sz), 0, 1), inAir = u < fa, x0 = (rnd(i) - 0.5) * g.hw * 1.1
      const yb = g.ib - 5 - rnd(i + 14) * 7, y = inAir ? y0 + (ys - y0) * (u / fa) ** 1.5 : flt ? surf - 2 : ys + (yb - ys) * w
      const x = clamp(x0 + (inAir ? 0 : Math.sin(w * 15 + i * 1.7) * 4 * (1 - w * 0.6)), -g.hw + 5, g.hw - 5)
      const fade = fx.dis && !inAir ? 1 - 0.7 * w : 1, rr = r * (fx.dis && !inAir ? 1 - 0.45 * w : 1)
      return <g key={i} opacity={fade}>
        {!inAir && w < 1 && !flt && <line x1={x} x2={x} y1={y} y2={y - 8 - 4 * sz} stroke={c} strokeOpacity={0.3} strokeWidth={rr * 0.8} strokeLinecap="round" />}
        <circle cx={x} cy={y} r={rr} fill={c} stroke="var(--sc-ink)" strokeOpacity={0.55} strokeWidth={0.9} />
        {fx.fizz && !inAir && w > 0.08 && w < 0.95 && <circle cx={x + rr * 0.7} cy={y - rr * 1.2} r={1.5} fill="#fff" fillOpacity={0.9} stroke="var(--sc-ink)" strokeOpacity={0.35} strokeWidth={0.6} />}
      </g>
    })}</g>)
  }
  const sink = falling && hasLq && (fx?.fall ?? 1) > ta ? [0, 1, 2, 3].map((k) => <circle key={`tb${k}`} cx={(k % 2 ? 1 : -1) * (5 + k * 2)} cy={yr + dy - 18 - k * 11} r={2 + (k % 2)} fill="#fff" fillOpacity={0.7} stroke="var(--sc-ink)" strokeOpacity={0.3} strokeWidth={0.7} />) : null
  return <>
    <g clipPath={`url(#${id})`}>{out}</g>
    {sprNode && <g data-sub="">{sprNode}</g>}
    {fx?.spr !== undefined && <Spoon g={g} p={fx.spr} color={solidFill(str(s, 'sc') ?? '#d8d8d8')} />}
    {falling && <g data-sub="" transform={`translate(0 ${dy})`}>{solidNodes}</g>}
    {falling && str(s, 'sk') === 'lump' && !fx?.holder && <g transform={`translate(0 ${dy})`}><Tongs y={yr - 36} f={fx?.fall ?? 0} ta={ta} rise={150} /></g>}
    {fx?.fizz && sink && <g data-sub="">{sink}</g>}
    {fx?.pour !== undefined && hasLq && <Pour g={g} surf={surf} p={fx.pour} color="var(--sc-water)" />}
    {falling && fx?.holder && <path d={`M0 ${g.it - 150} V${g.it - 46} M-8 ${g.it - 46} h16`} className="sc-stroke" strokeWidth={3} fill="none" />}
    {fx?.drip !== undefined && hasLq && <Dropper g={g} surf={surf} p={fx.drip} color="var(--sc-water)" />}
  </>
}

function solids(s: Phase, g: Geo, surf: number, hasLq: boolean, pat: string): ReactNode[] {
  const sk = str(s, 'sk'), a = clamp(num(s, 'sa'), 0, 1), sp = str(s, 'sp') ?? 'bottom'
  if (!sk || a < 0.01) return []
  const fillC = solidFill(str(s, 'sc')), pale = isPale(str(s, 'sc')), metal = pale && isHex(str(s, 'sc')) && sat(str(s, 'sc') as string) < 0.1 && lum(str(s, 'sc') as string) < 0.85 // xám bạc (nhôm…)
  const edge = pale ? 'var(--sc-ink)' : darken(isHex(str(s, 'sc')) ? (str(s, 'sc') as string) : '#888888', 55)
  const y = sp === 'float' ? surf - 6 : sp === 'mid' ? (surf + g.ib) / 2 : sp === 'hang' ? g.it + 70 + (hasLq ? 0 : 20) : g.ib - 4
  if (sk === 'lump') { // khối góc cạnh, to, có mặt cắt
    const r = Math.min(g.hw * 0.85, 14 + 30 * a ** 0.6), cy = sp === 'bottom' ? y - r * 0.7 : y
    const P = [[-1, 0.5], [-0.8, -0.35], [-0.3, -0.85], [0.35, -0.95], [0.9, -0.4], [1, 0.45], [0.4, 0.8], [-0.5, 0.8]].map(([px, py]) => `${(px * r).toFixed(1)} ${(cy + py * r * 0.8).toFixed(1)}`)
    return [sp === 'hang' && <path key="th" d={`M0 ${g.it - 30} V${cy - r}`} className="sc-stroke" strokeWidth={2.5} />,
      <polygon key="lump" points={P.join(' ')} fill={fillC} stroke={edge} strokeWidth={SW + 1} strokeLinejoin="round" />,
      <ellipse key="shine" cx={-r * 0.3} cy={cy - r * 0.45} rx={r * 0.38} ry={r * 0.14} fill="#fff" fillOpacity={0.55} transform={`rotate(-20 ${-r * 0.3} ${cy - r * 0.45})`} />,
      pale && !metal && <polygon key="lumpd" points={P.join(' ')} fill={`url(#${pat}d)`} />,
      metal && <polygon key="lumpm" points={`${P[0]} ${P[7]} ${P[6]} ${P[5]}`} fill="#7d8791" fillOpacity={0.55} />, // kim loại bạc: nửa dưới tối hơn, mặt trên sáng bóng, không lưới đen
      metal && <ellipse key="shine2" cx={r * 0.25} cy={cy - r * 0.55} rx={r * 0.5} ry={r * 0.1} fill="#fff" fillOpacity={0.8} transform={`rotate(-20 ${r * 0.25} ${cy - r * 0.55})`} />,
      <path key="facet" d={`M${-r * 0.3} ${cy - r * 0.65} L${r * 0.1} ${cy} L${r * 0.9} ${cy - r * 0.3} M${r * 0.1} ${cy} L${r * 0.3} ${cy + r * 0.6}`} fill="none" stroke={edge} strokeWidth={2} strokeOpacity={0.7} />].filter(Boolean) as ReactNode[]
  }
  if (sk === 'powder') { // lớp bột mịn phủ đáy, nhiều chấm
    const w = g.hw * 0.95, h = 10 + 30 * a
    const pts = Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(rnd(i + 5) - 0.5) * w * 1.8} cy={g.ib - 4 - rnd(i + 8) * h * 0.85} r={1.8} fill={edge} fillOpacity={pale ? 0.4 : 0.8} />)
    return [<path key="pw" d={`M${-w} ${g.ib + 2} V${g.ib - h * 0.7} Q${-w * 0.4} ${g.ib - h * 1.1} 0 ${g.ib - h} Q${w * 0.4} ${g.ib - h * 1.1} ${w} ${g.ib - h * 0.7} V${g.ib + 2} Z`} fill={fillC} stroke={edge} strokeWidth={SW} />, ...pts]
  }
  if (sk === 'wire' || sk === 'strip') {
    const wide = sk === 'strip' ? 13 : 7
    const bottom = g.ib - 22, top = sp === 'mid' ? y - 34 : g.it - 38
    const ck = clamp(num(s, 'ck'), 0, 1)
    if (sp === 'mid') { // dây xoắn nằm giữa dung dịch
      const amp = Math.max(3, Math.min(16, g.hw - (wide + 3) / 2 - 4)), d = Array.from({ length: 7 }, (_, i) => `${i ? 'L' : 'M'}${i % 2 ? amp : -amp} ${y - 34 + i * 11}`).join(' ') // biên độ xoắn nằm TRONG lòng ống (trừ nét vẽ)
      return [<path key="coil" d={d} fill="none" stroke={edge} strokeWidth={wide + 3} strokeLinecap="round" />, <path key="coil2" d={d} fill="none" stroke={fillC} strokeWidth={wide - 1} strokeLinecap="round" />]
    }
    return [
      <rect key="rod" x={-wide / 2} y={top} width={wide} height={bottom - top} rx={2} fill={fillC} stroke={edge} strokeWidth={SW} />,
      ck > 0.02 && <rect key="coat" x={-wide / 2 - 3 * ck - 1} y={Math.max(surf - 4, top + 10)} width={wide + 6 * ck + 2} height={Math.max(10, bottom - Math.max(surf, top + 10))} rx={3} fill={str(s, 'cc') ?? 'var(--sc-hot)'} fillOpacity={0.55 + 0.45 * ck} stroke={edge} strokeWidth={2} />,
    ].filter(Boolean) as ReactNode[]
  }
  if (sk === 'plate') return [<rect key="plate" x={-g.hw * 0.7} y={g.ib - 16} width={g.hw * 1.4} height={12} rx={2} fill={fillC} stroke={edge} strokeWidth={SW} />]
  if (sk === 'foam') return [<path key="foam" d={`M${-g.hw * 0.6} ${g.ib} V${g.ib - 20 - 70 * a} Q0 ${g.ib - 40 - 70 * a} ${g.hw * 0.6} ${g.ib - 20 - 70 * a} V${g.ib} Z`} fill={fillC} stroke={edge} strokeWidth={SW} />, ...Array.from({ length: 6 }, (_, i) => <circle key={i} cx={(rnd(i + 3) - 0.5) * g.hw} cy={g.ib - 16 - rnd(i) * 60 * a} r={4} fill="var(--sc-ink)" fillOpacity={0.4} />)]
  if (sk === 'paper') return Array.from({ length: 5 }, (_, i) => <circle key={i} cx={(i - 2) * 16} cy={g.ib - 14 - (i % 2) * 12} r={11 + a * 3} fill={fillC} stroke={edge} strokeWidth={SW} />)
  return []
}
