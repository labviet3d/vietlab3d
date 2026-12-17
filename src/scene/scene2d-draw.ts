import { createElement, type ReactElement, type ReactNode, type SVGProps } from 'react'
import type { Scene } from '../contract'
import { stateAt, vesselCount, vesselKind, vesselLabel } from './scene2d'
import type { VesselState } from './scene2d'

export const W = 760, H = 370, BENCH = 310, BASE = 270
type SvgTag = keyof SVGElementTagNameMap
const svg = <K extends SvgTag>(tag: K, props: SVGProps<SVGElementTagNameMap[K]> = {}, ...children: ReactNode[]): ReactElement => createElement(tag, props, ...children)
const num = (s: VesselState, k: string) => typeof s[k] === 'number' ? s[k] as number : 0
const str = (s: VesselState, k: string) => typeof s[k] === 'string' ? s[k] as string : undefined
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const color = (s: VesselState, key: string, fallback: string) => {
  const value = str(s, key)
  return value && /^#[\da-f]{6}$/i.test(value) ? value : fallback
}
const luminance = (hex: string) => {
  if (!/^#[\da-f]{6}$/i.test(hex)) return 0.5
  const values = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return values.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
}
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const SPECKS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i), y: rnd(i + 100), v: 0.6 + rnd(i + 200) * 0.8 }))
const FONT = 'Noto Sans, system-ui, sans-serif'

interface Geo { x0: number; x1: number; top: number; bot: number; path: string }
interface Spec { hood?: boolean; rc?: string[]; rl?: string[]; pin?: boolean }
interface SceneGraphicProps { scene: Scene; code: string; progress: number; time?: number; ariaLabel: string }

function geometry(type: string): Geo {
  if (type === 'tube') return { x0: -29, x1: 29, top: 66, bot: BASE, path: `M-27 67 V${BASE - 30} A27 27 0 0 0 27 ${BASE - 30} V67` }
  if (type === 'beaker') return { x0: -75, x1: 75, top: 120, bot: BASE, path: `M-76 119 L-69 127 V${BASE - 12} Q-69 ${BASE} -57 ${BASE} H57 Q69 ${BASE} 69 ${BASE - 12} V127 L76 119` }
  if (type === 'jar') return { x0: -61, x1: 61, top: 66, bot: BASE, path: `M-61 67 V${BASE - 8} Q-61 ${BASE} -53 ${BASE} H53 Q61 ${BASE} 61 ${BASE - 8} V67` }
  if (type === 'cell') return { x0: -110, x1: 110, top: 126, bot: BASE, path: `M-110 126 V${BASE} H110 V126` }
  if (type === 'flask') return { x0: -80, x1: 80, top: 78, bot: BASE, path: `M-20 67 H20 V143 L70 ${BASE - 14} Q80 ${BASE} 64 ${BASE} H-64 Q-80 ${BASE} -70 ${BASE - 14} L-20 143 Z` }
  if (type === 'reactor') return { x0: -150, x1: 150, top: 78, bot: BASE + 8, path: `M-150 78 H150 V${BASE + 8} H-150 Z` }
  if (type === 'burner') return { x0: -14, x1: 14, top: 166, bot: BASE, path: `M-13 166 H13 V${BASE} H-13 Z` }
  return { x0: -30, x1: 30, top: 66, bot: BASE, path: `M-29 66 V${BASE - 30} A30 30 0 0 0 29 ${BASE - 30} V66` }
}

function vesselSolid(s: VesselState, g: Geo, type: string, time: number, fill: string): ReactNode[] {
  const sk = str(s, 'sk'), amount = clamp(num(s, 'sa'), 0, 1), sc = color(s, 'sc', 'var(--text-2)'), sp = str(s, 'sp')
  if (!sk || amount < 0.01) return []
  const cx = sp === 'float' ? Math.sin(time * (num(s, 'bb') > 0.3 ? 2.2 : 0.6)) * (num(s, 'bb') > 0.3 ? 38 : 4) : 0
  const y = sp === 'hang' ? g.top + 74 : sp === 'float' ? g.bot - clamp(num(s, 'lv'), 0, 1) * (g.bot - g.top) - 8 : g.bot - 10
  const edge = luminance(sc) > 0.8 ? 'var(--text-2)' : 'var(--line)'
  if (sk === 'lump') {
    const r = 5 + 17 * Math.pow(amount, 0.75)
    const points = `M${cx - r} ${y} Q${cx - r * 0.94} ${y - r * 0.55} ${cx - r * 0.42} ${y - r * 0.72} Q${cx + r * 0.12} ${y - r * 1.1} ${cx + r * 0.53} ${y - r * 0.68} Q${cx + r} ${y - r * 0.48} ${cx + r} ${y} Z`
    return [
      sp === 'hang' && svg('path', { key: 'suspension', d: `M0 ${g.top - 14} V${y - r}`, stroke: 'var(--text-2)', strokeWidth: 1.6 }),
      svg('path', { key: 'lump', d: points, fill, stroke: edge, strokeWidth: 1.5 }),
    ].filter(Boolean)
  }
  if (sk === 'powder') {
    const w = 16 + 50 * amount, h = 5 + 20 * amount
    return [svg('path', { key: sk, d: `M${-w} ${g.bot} Q0 ${g.bot - h * 2} ${w} ${g.bot} Z`, fill, stroke: edge, strokeWidth: 1.5 })]
  }
  if (sk === 'wire') {
    if (sp === 'mid') return [svg('path', { key: sk, d: `M-12 ${g.top + 58} l24 10 -24 10 24 10 -24 10 24 10 -24 10 24 10`, fill: 'none', stroke: sc, strokeWidth: 3 })]
    const top = sp === 'hang' ? g.top + 4 : g.top - 4
    return [svg('path', { key: 'wire-core', d: `M0 ${g.top - 15} V${top + 130}`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 1.4 }), svg('path', { key: 'wire', d: `M0 ${top} V${top + 130}`, fill: 'none', stroke: sc, strokeWidth: 6, strokeLinecap: 'round' })]
  }
  if (sk === 'plate' || sk === 'strip') {
    const w = sk === 'strip' ? 12 : type === 'tube' ? 10 : 16, x = sk === 'strip' ? 11 : 0, top = g.top + 8, h = (sk === 'strip' ? 44 : 40) + amount * (sk === 'strip' ? 30 : 100)
    const cc = color(s, 'cc', sc), coated = clamp(num(s, 'ck'), 0, 1)
    return [
      sp === 'hang' && svg('path', { key: 'suspension', d: `M${x} ${g.top - 14} V${top}`, stroke: 'var(--text-2)', strokeWidth: 1.5 }),
      svg('rect', { key: sk, x: x - w / 2, y: top, width: w, height: h, fill, stroke: edge, strokeWidth: 1.5 }),
      coated > 0.02 && svg('rect', { key: 'coating', x: x - w / 2 - 2 * coated, y: top + 10, width: w + 4 * coated, height: h - 12, fill: cc, opacity: coated }),
    ].filter(Boolean)
  }
  if (sk === 'paper') return Array.from({ length: 9 }, (_, i) => svg('circle', { key: `paper-${i}`, cx: -40 + (i % 5) * 20 + (i > 4 ? 10 : 0), cy: g.bot - 14 - Math.floor(i / 5) * 14 - amount * 6, r: 12 + amount * 4, fill, stroke: edge, strokeWidth: 1.5 }))
  if (sk === 'foam') {
    const h = amount * (g.bot - g.top), d = `M-36 ${g.bot} V${g.bot - h} ${Array.from({ length: 8 }, (_, i) => `L${-27 + i * 9} ${g.bot - h + Math.sin(i * 2.1 + time) * 4}`).join(' ')} L36 ${g.bot} Z`
    return [svg('path', { key: sk, d, fill, stroke: edge, strokeWidth: 1.5 })]
  }
  return []
}

function vesselEffects(s: VesselState, g: Geo, time: number): ReactNode[] {
  const out: ReactNode[] = []
  const bb = clamp(num(s, 'bb'), 0, 1), ta = clamp(num(s, 'ta'), 0, 1), surf = g.bot - clamp(num(s, 'lv'), 0, 1) * (g.bot - g.top)
  const gasColor = color(s, 'bc', 'var(--surface)')
  for (let i = 0; i < Math.round(bb * 10); i++) {
    const b = SPECKS[i], f = (b.y + time * 0.12 * b.v) % 1
    out.push(svg('circle', { key: `bubble-${i}`, cx: (b.x - 0.5) * Math.min(46, (g.x1 - g.x0) * 0.45), cy: g.bot - 5 - f * (g.bot - 5 - (num(s, 'lv') > 0.005 ? surf : g.top)), r: 2 + (i % 2), fill: gasColor, fillOpacity: 0.78, stroke: 'var(--text-2)', strokeWidth: 0.8 }))
  }
  for (let i = 0; i < Math.round(ta * 5); i++) {
    const b = SPECKS[(i * 5) % SPECKS.length], y = surf + 8 + b.y * Math.max(8, g.bot - surf - 16)
    out.push(svg('circle', { key: `microbubble-${i}`, cx: g.x0 + 8 + b.x * (g.x1 - g.x0 - 16), cy: y, r: 2.2, fill: color(s, 'tc', 'var(--surface)'), fillOpacity: 0.8, stroke: 'var(--text-2)', strokeWidth: 0.7 }))
  }
  const smoke = clamp(num(s, 'sm'), 0, 1)
  for (let i = 0; i < Math.round(smoke * 9); i++) {
    const b = SPECKS[i], f = (b.y + time * 0.12 * b.v) % 1
    out.push(svg('circle', { key: `smoke-${i}`, cx: (b.x - 0.5) * (g.x1 - g.x0) * 0.7, cy: g.top - f * 86, r: 8 + f * 14, fill: color(s, 'smc', 'var(--text-2)'), fillOpacity: (1 - f) * 0.45 * smoke }))
  }
  const gz = clamp(num(s, 'gz'), 0, 1)
  for (let i = 0; i < Math.round(gz * 5); i++) {
    const x = g.x0 + 12 + (g.x1 - g.x0 - 24) * ((i + 0.5) / Math.max(1, Math.round(gz * 5))), y = g.top + 26 + ((i * 31 + time * 24) % 50)
    out.push(svg('path', { key: `gas-${i}`, d: `M${x} ${y + 10} V${y} m-4 5 4-5 4 5`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))
  }
  return out
}

function burner(s: VesselState, time: number, label: string): ReactNode {
  const flame = clamp(num(s, 'fl'), 0, 1), ht = clamp(num(s, 'ht'), 0, 1)
  return svg('g', {},
    svg('ellipse', { cx: 0, cy: 269, rx: 39, ry: 5, fill: 'var(--text)', opacity: 0.1 }),
    svg('path', { d: 'M-35 262 H35 L27 252 H-27 Z', fill: 'var(--line)', stroke: 'var(--text-2)', strokeWidth: 1.8, strokeLinejoin: 'round' }),
    svg('path', { d: 'M-17 253 L-12 190 H12 L17 253 Z', fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 2.2, strokeLinejoin: 'round' }),
    svg('path', { d: 'M-13 218 H13 M-12 226 H12', stroke: 'var(--line)', strokeWidth: 1.5 }),
    svg('circle', { cx: -8, cy: 222, r: 2.3, fill: 'var(--text-2)' }), svg('circle', { cx: 8, cy: 222, r: 2.3, fill: 'var(--text-2)' }),
    svg('circle', { cx: -7, cy: 233, r: 2.3, fill: 'var(--text-2)' }), svg('circle', { cx: 7, cy: 233, r: 2.3, fill: 'var(--text-2)' }),
    svg('path', { d: 'M12 238 H25 Q31 238 31 244 V247 H22', fill: 'none', stroke: 'var(--text-2)', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
    svg('rect', { x: -13, y: 185, width: 26, height: 8, rx: 2, fill: 'var(--line)', stroke: 'var(--text-2)', strokeWidth: 1.5 }),
    svg('ellipse', { cx: 0, cy: 185, rx: 12, ry: 3.5, fill: 'var(--bg)', stroke: 'var(--text-2)', strokeWidth: 1.5 }),
    flame > 0.02 && svg('path', { d: `M-13 184 Q-18 ${166 - 12 * flame} 0 ${160 - 34 * flame} Q18 ${166 - 12 * flame} 13 184 Q5 178 0 169 Q-5 178 -13 184 Z`, fill: color(s, 'flc', 'var(--g-axit)'), stroke: 'var(--text-2)', strokeWidth: 1.2, opacity: 0.94 + Math.sin(time * 5) * 0.025 }),
    flame > 0.02 && svg('path', { d: 'M-4 184 Q-3 174 0 170 Q4 177 4 184 Z', fill: 'var(--bg)', opacity: 0.9 }),
    ht > 0.02 && svg('path', { d: 'M-23 164 q-6-7 0-14 m0 8 q-6-7 0-14 m46 20 q6-7 0-14 m0 8 q6-7 0-14', fill: 'none', stroke: 'var(--g-axit)', strokeWidth: 2, opacity: ht }),
    svg('text', { className: 'scene-caption', x: 0, y: 300, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 21, fontWeight: 600 }, label),
  )
}

function reactor(s: VesselState, g: GeoWithId, time: number, spec: Spec, label: string): ReactNode {
  const colors = spec.rc ?? ['var(--g-baso)', 'var(--text-2)', 'var(--g-huuco)'], labels = spec.rl ?? []
  const particleGroups = (['d1', 'd2', 'd3'] as const).map((key, j) => Array.from({ length: Math.round(clamp(num(s, key), 0, 1) * 18) }, (_, i) => {
    const x = ((rnd(i * 3 + j) + 0.015 * time * (rnd(i + j * 9) - 0.5) * 6 + 1) % 0.94) + 0.03
    const y = ((rnd(i * 7 + j * 5) + 0.015 * time * (rnd(i + 50) - 0.5) * 6 + 1) % 0.88) + 0.05
    return svg('circle', { key: `${key}-${i}`, cx: g.x0 + x * (g.x1 - g.x0), cy: g.top + 12 + y * (g.bot - g.top - 34), r: j === 2 ? 7 : 5.5, fill: colors[j] ?? 'var(--text-2)', stroke: 'var(--text-2)', strokeWidth: 0.7 })
  }))
  return svg('g', {},
    svg('path', { d: g.path, fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 2.5 }),
    svg('g', { clipPath: `url(#${g.id})` },
      num(s, 'gl') > 0.02 && svg('rect', { x: g.x0, y: g.top, width: g.x1 - g.x0, height: g.bot - g.top, fill: 'var(--g-axit)', opacity: num(s, 'gl') * 0.12 }),
      num(s, 'pa') > 0.02 && svg('rect', { x: g.x0, y: g.bot - 8 - num(s, 'pa') * 45, width: g.x1 - g.x0, height: 8 + num(s, 'pa') * 45, fill: color(s, 'pc', 'var(--surface)'), stroke: 'var(--text-2)', strokeWidth: 1 }),
      ...particleGroups.flat(),
    ),
    svg('path', { d: `M${g.x0} ${g.top + 48} h-30 M${g.x1} ${g.bot - 48} h30`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 5 }),
    svg('text', { x: g.x0 - 28, y: g.top + 38, textAnchor: 'end', fill: 'var(--text)', fontFamily: FONT, fontSize: 16 }, 'vào'),
    svg('text', { x: g.x1 + 31, y: g.bot - 54, fill: 'var(--text)', fontFamily: FONT, fontSize: 16 }, 'ra'),
    ...labels.map((text, i) => text && svg('text', { key: `label-${i}`, x: g.x0 + i * 100, y: g.bot + 24, fill: colors[i] ?? 'var(--text-2)', fontFamily: FONT, fontSize: 16 }, text)),
    svg('text', { x: 0, y: 300, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 21, fontWeight: 600 }, label),
  )
}

interface GeoWithId extends Geo { id: string }
function apparatus(s: VesselState, type: string, g: GeoWithId, time: number, spec: Spec, label: string, count: number): ReactNode {
  if (type === 'burner') return burner(s, time, label)
  if (type === 'reactor') return reactor(s, g, time, spec, label)
  const inner = g.bot - g.top, lv = str(s, 'lq') ? clamp(num(s, 'lv'), 0, 1) : 0, surface = g.bot - lv * inner
  const l2v = clamp(num(s, 'l2v'), 0, 1), l2top = surface - l2v * inner, hasLiquid = lv > 0.005
  const solidColor = color(s, 'sc', 'var(--text-2)'), solidFill = luminance(solidColor) > 0.82 ? `url(#${g.id}-solid)` : solidColor
  const sSolid = vesselSolid(s, g, type, time, solidFill)
  const outline = 'var(--text-2)'
  const paleLiquid = luminance(color(s, 'lq', 'var(--surface)')) > 0.82
  const children: ReactNode[] = [
    svg('ellipse', { key: 'shadow', cx: 0, cy: BASE + 6, rx: (g.x1 - g.x0) * 0.46, ry: 5, fill: 'var(--text)', opacity: 0.09 }),
    svg('path', { key: 'glass', d: g.path, fill: 'var(--surface)', fillOpacity: 0.34, stroke: 'var(--line)', strokeWidth: 1.3, strokeLinejoin: 'round' }),
    svg('g', { key: 'contents', clipPath: `url(#${g.id})` },
      num(s, 'ga') > 0.01 && svg('rect', { x: g.x0, y: g.top, width: g.x1 - g.x0, height: (hasLiquid ? Math.min(surface, l2top) : g.bot) - g.top, fill: color(s, 'gc', 'var(--surface)'), fillOpacity: clamp(num(s, 'ga') * 0.58, 0, 0.65) }),
      hasLiquid && svg('path', { d: `M${g.x0} ${surface} Q0 ${surface + 3} ${g.x1} ${surface} V${g.bot + 2} H${g.x0} Z`, fill: color(s, 'lq', 'var(--surface)'), fillOpacity: 0.78, stroke: 'var(--text-2)', strokeOpacity: 0.55, strokeWidth: 1.25 }),
      hasLiquid && paleLiquid && svg('rect', { x: g.x0, y: surface, width: g.x1 - g.x0, height: g.bot - surface, fill: `url(#${g.id}-hatch)` }),
      l2v > 0.005 && str(s, 'l2') && svg('rect', { x: g.x0, y: l2top, width: g.x1 - g.x0, height: surface - l2top, fill: color(s, 'l2', 'var(--surface)'), fillOpacity: 0.78, stroke: 'var(--text-2)', strokeOpacity: 0.5, strokeWidth: 1 }),
      num(s, 'pa') > 0.01 && svg('path', { d: `M${g.x0} ${g.bot} Q${g.x0 * 0.6} ${g.bot - 4} 0 ${g.bot - (4 + num(s, 'pa') * 30)} Q${g.x1 * 0.6} ${g.bot - 4} ${g.x1} ${g.bot} Z`, fill: color(s, 'pc', 'var(--surface)'), stroke: 'var(--text-2)', strokeWidth: 1.35 }),
      ...Array.from({ length: Math.round(clamp(num(s, 'pa'), 0, 1) * 4) }, (_, i) => {
        const phase = (rnd(i + 71) + time * 0.08) % 1
        return svg('circle', { key: `settling-${i}`, cx: g.x0 * 0.45 + rnd(i + 91) * (g.x1 - g.x0) * 0.45, cy: Math.min(surface + phase * (g.bot - surface - 12), g.bot - 14), r: 2.2, fill: color(s, 'pc', 'var(--surface)'), stroke: 'var(--text-2)', strokeWidth: 0.8 })
      }),
      num(s, 'mir') > 0.01 && svg('path', { d: `M${g.x0 + 5} ${g.bot - 78} v68 m${g.x1 - g.x0 - 10} -68 v68`, fill: 'none', stroke: 'var(--text-2)', strokeOpacity: clamp(num(s, 'mir'), 0, 0.7), strokeWidth: 5 }),
      num(s, 'et') > 0.01 && svg('path', { d: `M${g.x0 + 5} ${g.top + 45} l8 3 m${g.x1 - g.x0 - 26} 5 -7 3 m-2 12 8 3`, fill: 'none', stroke: 'var(--text-2)', strokeOpacity: 0.55, strokeWidth: 1.3 }),
      ...sSolid,
      ...vesselEffects(s, g, time),
      num(s, 'gl') > 0.02 && svg('circle', { cx: 0, cy: g.bot - 18, r: 28 + num(s, 'gl') * 22, fill: color(s, 'glc', 'var(--g-axit)'), fillOpacity: num(s, 'gl') * 0.12 }),
      num(s, 'fs') > 0.02 && svg('rect', { x: g.x0, y: g.top, width: g.x1 - g.x0, height: g.bot - g.top, fill: 'var(--surface)', fillOpacity: clamp(num(s, 'fs') * 0.6, 0, 0.6) }),
      type === 'cell' && num(s, 'mb') > 0.5 && svg('path', { d: `M0 ${g.top + 18} V${g.bot}`, stroke: 'var(--text-2)', strokeWidth: 2, strokeDasharray: '5 4' }),
    ),
    svg('path', { key: 'outline', d: g.path, fill: 'none', stroke: outline, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' }),
  ]
  if (type === 'tube') children.push(...tubeSupport(count === 1))
  if (type === 'beaker' || type === 'flask' || type === 'cell') children.push(
    svg('path', { key: 'support-shadow', d: `M${g.x0 - 10} ${BASE + 7} h${g.x1 - g.x0 + 20}`, stroke: 'var(--line)', strokeWidth: 5, strokeLinecap: 'round' }),
    svg('path', { key: 'support', d: `M${g.x0 - 10} ${BASE + 5} h${g.x1 - g.x0 + 20} M${g.x0 - 6} ${BASE + 7} l-14 ${BENCH - BASE - 7} M${g.x1 + 6} ${BASE + 7} l14 ${BENCH - BASE - 7}`, fill: 'none', stroke: 'var(--text-2)', strokeOpacity: 0.58, strokeWidth: 2, strokeLinecap: 'round' }),
  )
  if (type === 'beaker') for (let i = 1; i <= 5; i++) children.push(svg('path', { key: `mark-${i}`, d: `M${g.x0} ${g.top + i * 21} h${i % 2 ? 10 : 16}`, stroke: outline, strokeWidth: 1 }))
  if (type !== 'cell') children.push(
    svg('ellipse', { key: 'rim', cx: 0, cy: g.top + (type === 'flask' ? -10 : 0), rx: type === 'flask' ? 21 : (g.x1 - g.x0) / 2, ry: type === 'tube' ? 4 : 5, fill: 'var(--bg)', fillOpacity: 0.38, stroke: outline, strokeWidth: 1.8 }),
    svg('path', { key: 'glass-highlight', d: type === 'flask' ? `M-14 82 V139 M-66 213 Q-72 242 -54 253` : `M${g.x0 + 7} ${g.top + 15} V${g.bot - 38}`, fill: 'none', stroke: 'var(--surface)', strokeWidth: type === 'tube' ? 3.5 : 4, strokeOpacity: 0.82, strokeLinecap: 'round' }),
  )
  if (type === 'cell') children.push(...electrodes(s, g))
  if (num(s, 'el') > 0.5 && type !== 'cell') children.push(...conduct(s, g))
  if (num(s, 'tp') > 0) children.push(...thermometer(s, g))
  if (num(s, 'ht') > 0.02) children.push(heat(s, g, time))
  if (num(s, 'st') > 0.02) children.push(steam(s, g, time))
  if (num(s, 'spk') > 0.02) children.push(spark(s, g, time))
  if (num(s, 'fl') > 0.02) children.push(flame(s, g, time))
  if (num(s, 'sm') > 0.01) children.push(...smokeOut(s, g, time))
  if (spec.hood) children.push(
    svg('path', { key: 'hood', d: `M${g.x0 - 28} ${g.top - 42} h${g.x1 - g.x0 + 56} v${BENCH - g.top + 42} h-${g.x1 - g.x0 + 56} Z`, fill: 'none', stroke: 'var(--g-nguyhiem)', strokeWidth: 1.8, strokeDasharray: '6 5' }),
    svg('rect', { key: 'hood-label-bg', x: -170, y: g.top - 58, width: 340, height: 34, rx: 4, fill: 'var(--bg)', stroke: 'var(--g-nguyhiem)', strokeWidth: 1.5 }),
    svg('text', { key: 'hood-label', className: 'scene-safety-label', x: 0, y: g.top - 35, textAnchor: 'middle', fill: 'var(--g-nguyhiem)', fontFamily: FONT, fontSize: 22, fontWeight: 700 }, 'Tủ hút – giáo viên thực hiện'),
  )
  if (num(s, 'lamp') > 0.02) children.push(alcoholLamp(num(s, 'lamp'), time))
  children.push(svg('text', { key: 'caption', className: 'scene-caption', x: 0, y: BENCH + 30, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 20, fontWeight: 600 }, label))
  return svg('g', { transform: `translate(0 0)` }, ...children)
}

function tubeSupport(clamped: boolean): ReactNode[] {
  if (clamped) return [
    svg('path', { key: 'stand-foot', d: `M24 ${BENCH} H66 L58 ${BENCH - 5} H28 Z`, fill: 'var(--line)', stroke: 'var(--text-2)', strokeWidth: 1.5, strokeLinejoin: 'round' }),
    svg('path', { key: 'stand-post', d: `M48 64 V${BENCH - 4}`, stroke: 'var(--text-2)', strokeWidth: 5, strokeLinecap: 'round' }),
    svg('path', { key: 'boss-head', d: 'M28 111 H48 V125 H32', fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 2, strokeLinejoin: 'round' }),
    svg('path', { key: 'clamp-jaws', d: 'M-38 125 H-25 M25 125 H38 M-38 125 Q-34 134 -25 134 M38 125 Q34 134 25 134', fill: 'none', stroke: 'var(--text-2)', strokeWidth: 2.2, strokeLinecap: 'round' }),
    svg('circle', { key: 'boss-knob', cx: 42, cy: 118, r: 3.5, fill: 'var(--accent)', stroke: 'var(--bg)', strokeWidth: 1 }),
  ]
  return [
    svg('path', { key: 'rack-top', d: `M-43 ${BENCH - 29} H43 V${BENCH - 18} H-43 Z`, fill: 'var(--line)', stroke: 'var(--text-2)', strokeWidth: 1.5, strokeLinejoin: 'round' }),
    svg('path', { key: 'rack-holes', d: `M-31 ${BENCH - 29} v11 M-15 ${BENCH - 29} v11 M1 ${BENCH - 29} v11 M17 ${BENCH - 29} v11 M33 ${BENCH - 29} v11`, stroke: 'var(--surface)', strokeWidth: 2, strokeLinecap: 'round' }),
    svg('path', { key: 'rack-legs', d: `M-38 ${BENCH - 18} l-8 18 M38 ${BENCH - 18} l8 18`, stroke: 'var(--text-2)', strokeWidth: 2.4, strokeLinecap: 'round' }),
  ]
}

function electrodes(s: VesselState, g: Geo): ReactNode[] {
  const len = 40 + (g.bot - g.top) * 0.72, ck = clamp(num(s, 'ck'), 0, 1)
  return [
    svg('rect', { key: 'cathode', x: -56, y: g.top - 40, width: 12, height: len, fill: 'var(--text-2)' }),
    svg('rect', { key: 'anode', x: 44, y: g.top - 40, width: 12, height: len, fill: color(s, 'ac', 'var(--text-2)') }),
    ck > 0.02 && svg('rect', { key: 'coating', x: -59 - 2 * ck, y: g.top + 30, width: 18 + 4 * ck, height: (g.bot - g.top) * 0.62, fill: color(s, 'cc', 'var(--text-2)'), opacity: ck }),
    svg('text', { key: 'minus', x: -50, y: g.top - 47, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 20, fontWeight: 700 }, '−'),
    svg('text', { key: 'plus', x: 50, y: g.top - 47, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 20, fontWeight: 700 }, '+'),
    svg('path', { key: 'leads', d: `M-50 ${g.top - 40} V${g.top - 65} H-20 M50 ${g.top - 40} V${g.top - 65} H20`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 2 }),
    svg('rect', { key: 'source', x: -36, y: g.top - 80, width: 72, height: 28, rx: 3, fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 1.5 }),
    svg('text', { key: 'source-label', x: 0, y: g.top - 61, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 14 }, 'Nguồn điện'),
    svg('text', { key: 'cathode-label', x: -101, y: g.top + 27, fill: 'var(--text)', fontFamily: FONT, fontSize: 14, fontWeight: 600 }, 'Catốt'),
    svg('text', { key: 'anode-label', x: 63, y: g.top + 27, fill: 'var(--text)', fontFamily: FONT, fontSize: 14, fontWeight: 600 }, 'Anốt'),
    num(s, 'e') > 0.1 && [...Array.from({ length: Math.round(clamp(num(s, 'b1'), 0, 1) * 12) }, (_, i) => svg('circle', { key: `b1-${i}`, cx: 50 + (i % 3 - 1) * 8, cy: g.bot - 30 - (i * 17 % Math.max(1, g.bot - g.top - 30)), r: 3, fill: color(s, 'b1c', 'var(--surface)'), stroke: 'var(--text-2)', strokeWidth: 0.8 }))],
    num(s, 'e') > 0.1 && [...Array.from({ length: Math.round(clamp(num(s, 'b2'), 0, 1) * 12) }, (_, i) => svg('circle', { key: `b2-${i}`, cx: -50 + (i % 3 - 1) * 8, cy: g.bot - 30 - (i * 13 % Math.max(1, g.bot - g.top - 30)), r: 3, fill: color(s, 'b2c', 'var(--surface)'), stroke: 'var(--text-2)', strokeWidth: 0.8 }))],
  ]
}

function conduct(s: VesselState, g: Geo): ReactNode[] {
  const y = g.top - 56, glow = clamp(num(s, 'bu'), 0, 1)
  return [
    svg('path', { key: 'conduct-wire', d: `M-20 ${g.top - 30} V${y + 8} H-6 M20 ${g.top - 30} V${y + 8} H6`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 2 }),
    svg('circle', { key: 'conduct-bulb', cx: 0, cy: y, r: 14, fill: glow > 0.02 ? 'var(--g-axit)' : 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 2 }),
    svg('text', { key: 'conduct-state', x: 20, y: y + 5, fill: 'var(--text)', fontFamily: FONT, fontSize: 16, fontWeight: 600 }, glow > 0.02 ? 'Sáng' : 'Tắt'),
  ]
}

function thermometer(s: VesselState, g: Geo): ReactNode[] {
  const tp = num(s, 'tp'), f = clamp((tp + 10) / 110, 0, 1), x = g.x1 - 14, top = g.top - 35, bottom = g.bot - 26
  return [
    svg('rect', { key: 'thermo', x: x - 3, y: top, width: 6, height: bottom - top, rx: 3, fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 1.3 }),
    svg('rect', { key: 'thermo-fill', x: x - 1.5, y: bottom - (bottom - top) * f, width: 3, height: (bottom - top) * f, fill: 'var(--g-axit)' }),
    svg('circle', { key: 'thermo-bulb', cx: x, cy: bottom, r: 5, fill: 'var(--g-axit)' }),
    svg('text', { key: 'thermo-label', x: x + 8, y: top + 12, fill: 'var(--text)', fontFamily: FONT, fontSize: 15 }, `${Math.round(tp)} °C`),
  ]
}

function heat(s: VesselState, g: Geo, time: number): ReactNode {
  const amount = clamp(num(s, 'ht'), 0, 1)
  return svg('path', { d: `M-42 ${g.top - 7} q8-8 0-16 t0-16 M-14 ${g.top - 7} q8-8 0-16 t0-16 M14 ${g.top - 7} q8-8 0-16 t0-16 M42 ${g.top - 7} q8-8 0-16 t0-16`, fill: 'none', stroke: 'var(--g-axit)', strokeWidth: 2, opacity: amount * (0.85 + Math.sin(time * 4) * 0.1) })
}
function steam(s: VesselState, g: Geo, time: number): ReactNode {
  const amount = clamp(num(s, 'st'), 0, 1)
  return svg('g', { fill: 'none', stroke: 'var(--text-2)', strokeOpacity: 0.65 * amount, strokeWidth: 2.4, strokeLinecap: 'round' },
    ...[-21, -7, 7, 21].map((x, i) => svg('path', { key: i, d: `M${x} ${g.top - 2} q${Math.sin(time + i) * 6} -10 0 -20 t0 -20` })),
  )
}
function spark(s: VesselState, g: Geo, time: number): ReactNode {
  const y = g.top + 60, pulse = 0.6 + Math.sin(time * 8) * 0.25
  return svg('path', { d: `M-46 ${y} h12 l7-10 8 20 8-20 8 20 8-10 h12`, fill: 'none', stroke: 'var(--g-axit)', strokeOpacity: pulse, strokeWidth: 2.4, strokeLinejoin: 'round' })
}
function flame(s: VesselState, g: Geo, time: number): ReactNode {
  const amount = clamp(num(s, 'fl'), 0, 1), x = str(s, 'flp') === 'mouth' ? 0 : 0, y = str(s, 'flp') === 'mouth' ? g.top - 3 : g.bot - 12
  return svg('g', {},
    svg('path', { d: `M${x - 11 * amount} ${y} Q${x - 8 * amount} ${y - 18 * amount} ${x} ${y - 34 * amount} Q${x + 11 * amount} ${y - 20 * amount} ${x + 11 * amount} ${y} Z`, fill: color(s, 'flc', 'var(--g-axit)'), stroke: 'var(--text-2)', strokeWidth: 1, opacity: 0.92 + Math.sin(time * 10) * 0.07 }),
    svg('path', { d: `M${x - 4 * amount} ${y} Q${x - 2 * amount} ${y - 10 * amount} ${x} ${y - 16 * amount} Q${x + 4 * amount} ${y - 9 * amount} ${x + 4 * amount} ${y} Z`, fill: 'var(--surface)' }),
  )
}
function smokeOut(s: VesselState, g: Geo, time: number): ReactNode[] {
  const amount = clamp(num(s, 'sm'), 0, 1)
  return Array.from({ length: Math.round(amount * 5) }, (_, i) => {
    const x = (rnd(i) - 0.5) * (g.x1 - g.x0) * 0.65, y = g.top - 10 - (i * 19 + time * 12) % 58
    return svg('circle', { key: `smoke-out-${i}`, cx: x, cy: y, r: 5 + i * 1.5, fill: color(s, 'smc', 'var(--text-2)'), fillOpacity: 0.36 * amount })
  })
}

function alcoholLamp(amount: number, time: number): ReactNode {
  return svg('g', {},
    svg('ellipse', { cx: 0, cy: BENCH - 1, rx: 27, ry: 4, fill: 'var(--text)', opacity: 0.1 }),
    svg('path', { d: `M-21 ${BENCH - 3} Q-23 ${BENCH - 7} -18 ${BENCH - 21} Q-15 ${BENCH - 28} -11 ${BENCH - 30} H11 Q15 ${BENCH - 28} 18 ${BENCH - 21} Q23 ${BENCH - 7} 21 ${BENCH - 3} Z`, fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 1.8, strokeLinejoin: 'round' }),
    svg('path', { d: `M-16 ${BENCH - 9} Q0 ${BENCH - 14} 16 ${BENCH - 9} M-14 ${BENCH - 6} Q0 ${BENCH - 10} 14 ${BENCH - 6}`, fill: 'none', stroke: 'var(--line)', strokeWidth: 1.2 }),
    svg('rect', { x: -10, y: BENCH - 37, width: 20, height: 8, rx: 2, fill: 'var(--line)', stroke: 'var(--text-2)', strokeWidth: 1.5 }),
    svg('path', { d: `M0 ${BENCH - 29} V${BENCH - 39}`, stroke: 'var(--text-2)', strokeWidth: 2.3, strokeLinecap: 'round' }),
    amount > 0.02 && svg('path', { d: `M-6 ${BENCH - 39} Q-9 ${BENCH - 44} 0 ${BENCH - 47} Q9 ${BENCH - 44} 6 ${BENCH - 39} Z`, fill: 'var(--g-axit)', stroke: 'var(--text-2)', strokeWidth: 1.1, opacity: 0.92 + Math.sin(time * 5) * 0.025 }),
  )
}

function pinOverlay(cxs: number[], voltage: number, time: number): ReactNode {
  const [left, right] = cxs, mid = (left + right) / 2, top = 120, y = 48
  return svg('g', {},
    svg('path', { d: `M${left + 38} ${top + 40} v-54 h${right - left - 76} v54`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 7, strokeLinecap: 'round' }),
    svg('path', { d: `M${left + 38} ${top + 40} v-54 h${right - left - 76} v54`, fill: 'none', stroke: 'var(--surface)', strokeWidth: 3, strokeLinecap: 'round' }),
    svg('text', { x: mid, y: top - 20, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 16 }, 'Cầu muối'),
    svg('path', { d: `M${left} ${top - 14} V${y} H${mid - 26} M${right} ${top - 14} V${y} H${mid + 26}`, fill: 'none', stroke: 'var(--text-2)', strokeWidth: 1.8 }),
    svg('circle', { cx: mid, cy: y, r: 25, fill: 'var(--surface)', stroke: 'var(--text-2)', strokeWidth: 2 }),
    svg('text', { x: mid, y: y + 3, textAnchor: 'middle', fill: 'var(--text)', fontFamily: FONT, fontSize: 16, fontWeight: 700 }, `${voltage > 0.05 ? voltage.toFixed(2) : '0'} V`),
    svg('text', { x: mid, y: y + 18, textAnchor: 'middle', fill: 'var(--text-2)', fontFamily: FONT, fontSize: 12 }, 'Vôn kế'),
    voltage > 0.1 && svg('text', { x: left + 18, y: y - 8, fill: 'var(--text)', fontFamily: FONT, fontSize: 14 }, `e⁻  ${Math.floor(time * 2) % 2 ? '›' : '»'}`),
  )
}

function vesselSvg(scene: Scene, i: number, cx: number, progress: number, time: number, spec: Spec, prefix: string, count: number): ReactNode {
  const state = stateAt(scene, progress, i), type = vesselKind(scene, i), label = vesselLabel(scene, i)
  const geo = geometry(type), g: GeoWithId = { ...geo, id: `${prefix}-v${i}` }
  const zoom = count === 1 && !spec.hood && type !== 'cell' && type !== 'reactor' ? 1.25 : 1
  const transform = `translate(${cx} ${BASE}) scale(${zoom}) translate(0 -${BASE})`
  if (type === 'reactor') return svg('g', { key: i, transform },
    svg('defs', {}, svg('clipPath', { id: g.id }, svg('path', { d: g.path }))),
    reactor(state, g, time, spec, label),
  )
  const hatch = svg('pattern', { id: `${g.id}-hatch`, width: 7, height: 7, patternUnits: 'userSpaceOnUse' }, svg('path', { d: 'M-2 2 l4-4 M0 7 l7-7 M5 9 l4-4', fill: 'none', stroke: 'var(--text-2)', strokeOpacity: 0.3, strokeWidth: 1 }))
  const solidColor = color(state, 'sc', 'var(--text-2)')
  const solidHatch = svg('pattern', { id: `${g.id}-solid`, width: 6, height: 6, patternUnits: 'userSpaceOnUse' },
    svg('rect', { width: 6, height: 6, fill: solidColor }),
    svg('path', { d: 'M-1 1 l6 6 M3 -1 l4 4', stroke: 'var(--text-2)', strokeOpacity: 0.42, strokeWidth: 0.9 }),
  )
  return svg('g', { key: i, transform },
    svg('defs', {}, svg('clipPath', { id: g.id }, svg('path', { d: g.path })), hatch, solidHatch),
    apparatus(state, type, g, time, spec, label, count),
  )
}

/** SVG renderer for every scene entry; colors from VisualState stay data-driven, while structure follows CSS theme tokens. */
export function SceneGraphic({ scene, code, progress, time = 0, ariaLabel }: SceneGraphicProps): ReactElement {
  const n = vesselCount(scene), spec = scene as unknown as Spec
  const cxs = n === 1 ? [380] : n === 2 ? (spec.pin ? [250, 510] : [240, 520]) : [140, 380, 620]
  const id = `scene-${code.replace(/[^a-z0-9_-]/gi, '').slice(0, 24)}`
  const children: ReactNode[] = [
    svg('style', { key: 'responsive-type' }, `@media (max-width: 640px) { #${id} text { font-size: 22px; } #${id} .scene-caption { font-size: 28px; } }`),
    svg('title', { key: 'title' }, ariaLabel),
    svg('desc', { key: 'desc' }, 'Sơ đồ dụng cụ và trạng thái mô phỏng theo dữ liệu của thí nghiệm.'),
    svg('rect', { key: 'background', width: W, height: H, fill: 'var(--bg)' }),
    svg('rect', { key: 'bench', y: BENCH, width: W, height: H - BENCH, fill: 'var(--surface)' }),
    svg('path', { key: 'bench-edge', d: `M0 ${BENCH} H${W} M0 ${BENCH + 4} H${W}`, stroke: 'var(--line)', strokeWidth: 1 }),
    ...Array.from({ length: n }, (_, i) => vesselSvg(scene, i, cxs[i], progress, time, spec, id, n)),
  ]
  if (spec.pin && n > 1) children.push(pinOverlay(cxs, num(stateAt(scene, progress, 0), 'vo'), time))
  return svg('svg', { id, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': ariaLabel, preserveAspectRatio: 'xMidYMid meet', style: { display: 'block', width: '100%', height: 'auto' } }, ...children)
}
