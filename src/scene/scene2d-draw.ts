import type { Scene } from '../contract'
import { stateAt, vesselCount, vesselKind, vesselLabel } from './scene2d'
import type { VesselState } from './scene2d'

// Bộ vẽ 2D cho scenes.json. Hình học và công thức vẽ theo bản legacy (legacy/js/scene.js), viết lại bằng TypeScript.
// shortcut: bỏ tinh chỉnh theo mức đồ họa, hiệu ứng trộn hai dung dịch, kiểu kết tủa (bông/cục) và bộ ngăn đèn cồn legacy;
// nâng cấp khi giáo viên/chủ dự án chỉ ra chỗ lệch cần sửa (bảng khác biệt trong reports/coder-2.md).
export const W = 760, H = 340, BENCH = 292, BASE = 250

type C = CanvasRenderingContext2D
interface Geo { x0: number; x1: number; top: number; bot: number; path: (c: C) => void }
export interface Spec { hood?: boolean; rc?: string[]; rl?: string[]; pin?: boolean }

const num = (s: VesselState, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)
const str = (s: VesselState, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const hex = (h: string) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16) || 0)
const rgb = (h: string | undefined, a = 1) => { const [r, g, b] = hex(h && h.startsWith('#') ? h : '#888888'); return `rgba(${r},${g},${b},${a})` }
const lum = (h: string) => { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 }
const mixc = (a: string, b: string, f: number) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0')).join('') }
/** Màu quá nhạt (gần trắng) được pha xanh xám để còn thấy trên nền sáng. */
const vis = (h: string | undefined, k = 0.35) => (h && h.startsWith('#') && lum(h) > 0.86 ? mixc(h, '#9fb8cc', k) : h && h.startsWith('#') ? h : '#d9eef7')
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const BUBS = Array.from({ length: 60 }, (_, i) => ({ x: rnd(i), y: rnd(i + 100), v: 0.6 + rnd(i + 200) * 0.8, r: 2 + rnd(i + 300) * 3 }))
const FONT = '"Segoe UI", Roboto, system-ui, sans-serif'

function shape(type: string, cx: number): Geo {
  const base = BASE
  const rounded = (hw: number, h: number, r: number): Geo => ({ x0: cx - hw, x1: cx + hw, top: base - h, bot: base, path: (c: C) => { c.beginPath(); c.moveTo(cx - hw, base - h); c.lineTo(cx - hw, base - r); c.quadraticCurveTo(cx - hw, base, cx - hw + r, base); c.lineTo(cx + hw - r, base); c.quadraticCurveTo(cx + hw, base, cx + hw, base - r); c.lineTo(cx + hw, base - h) } })
  if (type === 'tube') return { x0: cx - 29, x1: cx + 29, top: base - 190, bot: base, path: (c) => { c.beginPath(); c.moveTo(cx - 29, base - 190); c.lineTo(cx - 29, base - 29); c.arc(cx, base - 29, 29, Math.PI, 0, true); c.lineTo(cx + 29, base - 190) } }
  if (type === 'beaker') return rounded(75, 150, 8)
  if (type === 'jar') return rounded(60, 190, 6)
  if (type === 'cell') return rounded(115, 140, 8)
  if (type === 'flask') {
    const top = base - 180
    return { x0: cx - 80, x1: cx + 80, top, bot: base, path: (c) => { c.beginPath(); c.moveTo(cx - 22, top); c.lineTo(cx - 22, top + 58); c.lineTo(cx - 80, base - 6); c.quadraticCurveTo(cx - 80, base, cx - 72, base); c.lineTo(cx + 72, base); c.quadraticCurveTo(cx + 80, base, cx + 80, base - 6); c.lineTo(cx + 22, top + 58); c.lineTo(cx + 22, top) } }
  }
  if (type === 'reactor') return { x0: cx - 150, x1: cx + 150, top: base - 185, bot: base + 10, path: (c) => { c.beginPath(); c.rect(cx - 150, base - 185, 300, 195) } }
  return { x0: cx - 12, x1: cx + 12, top: base - 80, bot: base, path: (c) => { c.beginPath(); c.rect(cx - 12, base - 80, 24, 80) } } // burner
}

function bubble(c: C, x: number, y: number, r: number, col?: string) {
  c.fillStyle = col && col.startsWith('#') ? rgb(col, 0.55) : 'rgba(255,255,255,.4)'
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1
  c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.stroke()
}

function flame(c: C, x: number, y: number, h: number, w: number, col: string | undefined, t: number) {
  const hh = h * (0.9 + 0.1 * Math.sin(t * 14))
  const gw = c.createRadialGradient(x, y - hh * 0.4, 2, x, y - hh * 0.4, hh * 1.1); gw.addColorStop(0, rgb(col ?? '#ffb84a', 0.35)); gw.addColorStop(1, rgb(col ?? '#ffb84a', 0))
  c.fillStyle = gw; c.fillRect(x - hh * 1.1, y - hh * 1.5, hh * 2.2, hh * 2.2)
  const g = c.createLinearGradient(0, y, 0, y - hh)
  g.addColorStop(0, rgb(col ?? '#ff9d2e', 0.95)); g.addColorStop(1, rgb(col ?? '#ffd25a', 0))
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.6, y - hh * 0.55, x, y - hh); c.quadraticCurveTo(x + w * 0.6, y - hh * 0.55, x + w, y); c.closePath(); c.fill()
  c.fillStyle = 'rgba(255,255,230,.85)'; c.beginPath(); c.moveTo(x - w * 0.4, y); c.quadraticCurveTo(x, y - hh * 0.55, x + w * 0.4, y); c.closePath(); c.fill()
}

function lamp(c: C, cx: number, a: number, t: number) {
  const y = BENCH
  c.fillStyle = '#8c98a3'; c.beginPath(); c.moveTo(cx - 25, y - 1); c.lineTo(cx - 18, y - 24); c.lineTo(cx + 18, y - 24); c.lineTo(cx + 25, y - 1); c.closePath(); c.fill()
  c.fillStyle = 'rgba(255,255,255,.38)'; c.fillRect(cx - 15, y - 21, 6, 17)
  c.fillStyle = '#5b6670'; c.fillRect(cx - 7, y - 32, 14, 9)
  c.fillStyle = '#e8e0cf'; c.fillRect(cx - 1.5, y - 38, 3, 7)
  if (a > 0.02) flame(c, cx, y - 38, 20 + 28 * a, 7.5, '#ff9d2e', t)
}

function solid(c: C, s: VesselState, g: Geo, cx: number, surf: number, hasLiq: boolean, type: string, t: number): { x: number; y: number } | null {
  const sk = str(s, 'sk'), a = clamp(num(s, 'sa'), 0, 1)
  if (!sk || a < 0.01) return null
  const { top, bot } = g, col = str(s, 'sc') ?? '#999999', sp = str(s, 'sp')
  const ck = num(s, 'ck'), cc = str(s, 'cc')
  let pos: { x: number; y: number } | null = null
  if (sk === 'lump') {
    const r = 5 + 17 * Math.pow(a, 0.75); let x = cx, y: number
    if (sp === 'hang') { y = top + 86; c.strokeStyle = '#777'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, top - 14); c.lineTo(cx, y - r); c.stroke() }
    else if (sp === 'float') { y = (hasLiq ? surf : bot) - r * 0.4; x = cx + Math.sin(t * (num(s, 'bb') > 0.3 ? 2.2 : 0.6)) * (num(s, 'bb') > 0.3 ? 38 : 4) }
    else y = bot - r * 0.75
    c.fillStyle = col; c.beginPath()
    for (let k = 0; k < 9; k++) { const an = (k / 9) * 6.283, rr = r * (0.8 + 0.25 * Math.sin(k * 2.3)); c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.78) }
    c.closePath(); c.fill()
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 6.283); c.fill(); pos = { x, y }
  } else if (sk === 'powder') {
    const w = 16 + 50 * a, h = 5 + 20 * a
    c.fillStyle = col; c.beginPath(); c.moveTo(cx - w, bot); c.quadraticCurveTo(cx, bot - h * 2, cx + w, bot); c.closePath(); c.fill()
    if (lum(col) > 0.8) { c.strokeStyle = 'rgba(95,125,155,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx - w, bot); c.quadraticCurveTo(cx, bot - h * 2, cx + w, bot); c.stroke() }
    pos = { x: cx, y: bot - h }
  } else if (sk === 'wire') {
    if (sp === 'mid') {
      const my = (top + bot) / 2; c.strokeStyle = col; c.lineWidth = 3; c.beginPath()
      for (let k = 0; k < 8; k++) c.lineTo(cx + (k % 2 ? 12 : -12), my - 22 + k * 6)
      c.stroke(); pos = { x: cx, y: my }
    } else {
      const len = 130
      c.strokeStyle = '#777'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, top - 14); c.lineTo(cx, top); c.stroke()
      c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, top); c.lineTo(cx, top + len); c.stroke()
      if (ck > 0.02) { c.strokeStyle = rgb(cc, clamp(ck, 0, 1)); c.lineWidth = 6 + 4 * ck; c.beginPath(); c.moveTo(cx, top + 14); c.lineTo(cx, top + len - 4); c.stroke() }
      c.lineCap = 'butt'; pos = { x: cx, y: top + len * 0.6 }
    }
  } else if (sk === 'plate') {
    const pw = type === 'tube' ? 9 : 15, pl = 40 + 100 * a, py = top + 8
    c.fillStyle = col; c.fillRect(cx - pw / 2, py, pw, pl); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(cx - pw / 2 + 1, py, 2, pl)
    c.strokeStyle = '#777'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, top - 14); c.lineTo(cx, py); c.stroke()
    if (ck > 0.02) { c.fillStyle = rgb(cc, clamp(ck, 0, 1)); c.fillRect(cx - pw / 2 - 2 * ck, py + 10, pw + 4 * ck, pl - 12) }
    pos = { x: cx, y: py + pl * 0.6 }
  } else if (sk === 'strip') {
    const sw = 12, sl = 44 + 30 * a
    c.fillStyle = col; c.fillRect(cx - sw / 2 + 10, top + 6, sw, sl); c.strokeStyle = 'rgba(60,70,90,.55)'; c.lineWidth = 1; c.strokeRect(cx - sw / 2 + 10, top + 6, sw, sl)
    pos = { x: cx + 10, y: top + 6 + sl / 2 }
  } else if (sk === 'paper') {
    c.fillStyle = col
    for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(cx - 40 + (k % 5) * 20 + (k > 4 ? 10 : 0), bot - 14 - Math.floor(k / 5) * 14 - a * 6, 12 + a * 4, 0, 6.283); c.fill() }
    pos = { x: cx, y: bot - 20 }
  } else if (sk === 'foam') {
    const hh = a * (bot - top); c.fillStyle = col; c.beginPath(); c.moveTo(cx - 36, bot)
    for (let k = 0; k <= 8; k++) c.lineTo(cx - 36 + k * 9, bot - hh + Math.sin(k * 2.1 + t) * 4)
    c.lineTo(cx + 36, bot); c.closePath(); c.fill(); pos = { x: cx, y: bot - hh * 0.5 }
  }
  return pos
}

function vessel(c: C, type: string, s: VesselState, cx: number, t: number, spec: Spec, label: string) {
  const g = shape(type, cx), { x0, x1, top, bot } = g
  const innerH = bot - top, wid = x1 - x0
  const lq = str(s, 'lq'), lv = lq ? clamp(num(s, 'lv'), 0, 1) : 0
  const surf = bot - lv * innerH, l2v = num(s, 'l2v'), l2top = surf - l2v * innerH, hasLiq = lv > 0.005

  if (type === 'tube') { c.fillStyle = '#7a5a3a'; c.fillRect(cx + 70, 60, 8, BENCH - 60); c.fillRect(cx + 40, 118, 38, 6); c.fillStyle = '#5a3f26'; c.fillRect(cx + 30, 114, 14, 14) }
  if (type === 'beaker' || type === 'flask' || type === 'cell') {
    c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - 20, BASE + 6); c.lineTo(x1 + 20, BASE + 6); c.stroke()
    c.beginPath(); c.moveTo(x0 - 6, BASE + 6); c.lineTo(x0 - 24, BENCH); c.moveTo(x1 + 6, BASE + 6); c.lineTo(x1 + 24, BENCH); c.stroke()
  }
  if (type === 'jar') { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x0 - 10, BASE + 2, wid + 20, 6) }

  if (type === 'burner') {
    c.fillStyle = '#8a95a0'; c.fillRect(cx - 14, top, 28, bot - top); c.fillStyle = '#6f7a84'; c.fillRect(cx - 36, BASE - 8, 72, 12); c.fillStyle = '#556'; c.fillRect(cx - 10, top - 8, 20, 10)
    if (num(s, 'fl') > 0.02) flame(c, cx, top - 6, 34 * num(s, 'fl'), 13 * num(s, 'fl'), str(s, 'flc'), t)
    if (num(s, 'ht') > 0.02) heat(c, num(s, 'ht'), cx, top - 70, 70, t)
    caption(c, label, cx); return
  }
  if (type === 'reactor') { reactor(c, s, g, cx, t, spec); caption(c, label, cx, bot + 44); return }

  c.save(); g.path(c); c.clip()
  c.fillStyle = 'rgba(235,245,250,.3)'; c.fillRect(x0, top, wid, innerH)
  const ga = num(s, 'ga')
  if (ga > 0.01) { c.fillStyle = rgb(str(s, 'gc') ?? '#ffffff', ga * 0.62); c.fillRect(x0, top, wid, (hasLiq ? Math.min(surf, l2top) : bot) - top) }
  if (hasLiq) {
    const lqc = vis(lq), gr = c.createLinearGradient(0, surf, 0, bot)
    gr.addColorStop(0, rgb(mixc(lqc, '#ffffff', 0.2), 0.88)); gr.addColorStop(1, rgb(lqc, 0.94))
    c.fillStyle = gr; c.fillRect(x0, surf, wid, bot - surf)
    if (type === 'cell') { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0, surf, wid, 2); c.fillStyle = 'rgba(70,110,140,.4)'; c.fillRect(x0, surf - 1, wid, 1.4) }
    else { const ry = Math.min(7, wid * 0.085); c.beginPath(); c.ellipse(cx, surf, wid / 2 - 1, ry, 0, 0, 6.283); c.fillStyle = rgb(mixc(lqc, '#ffffff', 0.38), 0.8); c.fill(); c.strokeStyle = 'rgba(60,95,120,.45)'; c.lineWidth = 1; c.stroke() }
    const l2 = str(s, 'l2')
    if (l2 && l2v > 0.005) { c.fillStyle = rgb(vis(l2, 0.4), 0.85); c.fillRect(x0, l2top, wid, surf - l2top); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x0, l2top, wid, 2) }
  } else if (str(s, 'l2') && l2v > 0.005) { c.fillStyle = rgb(vis(str(s, 'l2'), 0.4), 0.88); c.fillRect(x0, bot - l2v * innerH, wid, l2v * innerH) }
  if (type === 'cell' && num(s, 'e') > 0.1 && num(s, 'ht') > 0.05) { c.fillStyle = `rgba(255,140,40,${0.15 * num(s, 'ht')})`; c.fillRect(x0, surf, wid, bot - surf) }
  const ta = num(s, 'ta'), tc = str(s, 'tc') ?? '#cccccc'
  if (ta > 0.01 && hasLiq) for (let k = 0; k < 40; k++) {
    const q = BUBS[k], yy = surf + 4 + ((q.y + t * 0.01 * q.v) % 1) * (bot - surf - 8)
    c.fillStyle = lum(tc) > 0.86 ? `rgba(135,158,180,${Math.min(0.8, ta * 0.75)})` : rgb(vis(tc, 0.4), ta * 0.6)
    c.beginPath(); c.arc(x0 + 6 + q.x * (wid - 12), yy, q.r * 0.5 + 1, 0, 6.283); c.fill()
  }
  const pa = num(s, 'pa'), pc = str(s, 'pc') ?? '#cccccc'
  if (pa > 0.01) {
    const pale = lum(pc) > 0.86, ph = 4 + pa * (type === 'tube' ? 34 : 40)
    c.fillStyle = pale ? rgb(pc, 0.97) : rgb(vis(pc, 0.38), 1); c.beginPath(); c.moveTo(x0, bot)
    for (let k = 0; k <= 12; k++) c.lineTo(x0 + (wid * k) / 12, bot - ph * (0.75 + 0.25 * Math.sin(k * 1.7)))
    c.lineTo(x1, bot); c.closePath(); c.fill()
    if (pale) { c.strokeStyle = 'rgba(95,125,155,.85)'; c.lineWidth = 1.2; c.stroke() }
  }
  const sPos = solid(c, s, g, cx, surf, hasLiq, type, t)
  const mir = num(s, 'mir')
  if (mir > 0.01) {
    const mg = c.createLinearGradient(x0, 0, x1, 0)
    mg.addColorStop(0, `rgba(235,238,242,${mir})`); mg.addColorStop(0.18, `rgba(150,156,165,${mir * 0.8})`); mg.addColorStop(0.5, 'rgba(255,255,255,0)')
    mg.addColorStop(0.82, `rgba(150,156,165,${mir * 0.8})`); mg.addColorStop(1, `rgba(235,238,242,${mir})`)
    c.fillStyle = mg; c.fillRect(x0, bot - 110, wid, 110)
  }
  const et = num(s, 'et')
  if (et > 0.01) {
    c.strokeStyle = `rgba(255,255,255,${0.7 * et})`; c.lineWidth = 2
    for (let k = 0; k < 40 * et; k++) { const ex = x0 + 3 + ((k * 37) % 20), ey = top + 50 + ((k * 53) % 120); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + 6 + (k % 5), ey + 2); c.moveTo(x1 - ex + x0, ey + 4); c.lineTo(x1 - ex + x0 - 6, ey + 6); c.stroke() }
    c.fillStyle = `rgba(235,240,245,${0.45 * et})`; c.fillRect(x0, top + 40, 14, 140); c.fillRect(x1 - 14, top + 40, 14, 140)
  }
  const gl = num(s, 'gl')
  if (gl > 0.02 && sPos) {
    const glc = str(s, 'glc') ?? '#ff6a1a', rg = c.createRadialGradient(sPos.x, sPos.y, 2, sPos.x, sPos.y, 60)
    rg.addColorStop(0, rgb(glc, 0.65 * gl)); rg.addColorStop(1, rgb(glc, 0))
    c.fillStyle = rg; c.fillRect(sPos.x - 60, sPos.y - 60, 120, 120)
  }
  const gz = num(s, 'gz')
  if (gz > 0.02) {
    c.strokeStyle = `rgba(120,140,160,${0.5 * gz})`; c.lineWidth = 1.5
    for (let k = 0; k < 6; k++) { const gx = x0 + 10 + (wid - 20) * ((k + 0.5) / 6), gy = top + 20 + ((k * 31 + t * 30) % 60); c.beginPath(); c.moveTo(gx, gy + 10); c.lineTo(gx, gy); c.lineTo(gx - 3, gy + 4); c.moveTo(gx, gy); c.lineTo(gx + 3, gy + 4); c.stroke() }
  }
  const bb = num(s, 'bb')
  if (bb > 0.01) {
    const n = Math.min(BUBS.length, Math.round(bb * BUBS.length)), yTop = hasLiq ? surf : top, yBot = bot - 6
    for (let k = 0; k < n; k++) {
      const b = BUBS[k], f = (b.y + t * 0.22 * b.v) % 1
      const bx = sPos && num(s, 'sa') > 0.05 && type !== 'cell' ? sPos.x + (b.x - 0.5) * Math.min(60, wid * 0.5) : x0 + 5 + b.x * (wid - 10)
      bubble(c, bx + Math.sin(t * 3 + k) * 2, yBot - f * (yBot - yTop), b.r * (type === 'tube' ? 0.85 : 1) * (1 + 0.2 * f), str(s, 'bc'))
    }
  }
  if (type === 'cell' && num(s, 'mb') > 0.5) { c.strokeStyle = 'rgba(90,90,90,.8)'; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(cx, top + 20); c.lineTo(cx, bot); c.stroke(); c.setLineDash([]) }
  c.restore()

  c.strokeStyle = 'rgba(70,100,120,.9)'; c.lineWidth = 3; g.path(c); c.stroke()
  // miệng bình (elip), ánh sáng bên trái kính, vạch chia độ của cốc
  c.lineWidth = 2; c.beginPath(); c.ellipse(cx, top, type === 'flask' ? 22 : wid / 2, type === 'tube' ? 4 : 6, 0, 0, 6.283); c.stroke()
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x0 + 6, top + 14, 4, innerH * 0.6)
  if (type === 'beaker') { c.strokeStyle = 'rgba(70,100,120,.55)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x0, top + k * 22); c.lineTo(x0 + (k % 2 ? 10 : 16), top + k * 22); c.stroke() } }
  if (type === 'cell') electrodes(c, s, g, cx, surf, t)
  if (num(s, 'el') > 0.5 && type !== 'cell') conduct(c, s, g, cx)
  if (num(s, 'tp') > 0) thermo(c, s, g, cx)
  const ht = num(s, 'ht'); if (ht > 0.02) heat(c, ht, cx, top, wid, t)
  const fl = num(s, 'fl')
  if (fl > 0.02) { const at = str(s, 'flp') === 'mouth' || !sPos ? { x: cx, y: top - 4 } : sPos; flame(c, at.x, at.y, 34 * fl, 13 * fl, str(s, 'flc'), t) }
  if (num(s, 'st') > 0.02) steam(c, num(s, 'st'), cx, top, t)
  if (num(s, 'spk') > 0.02) spark(c, cx, top, t)
  const fs = num(s, 'fs')
  if (fs > 0.02) {
    const fg = c.createRadialGradient(cx, top + innerH * 0.4, 4, cx, top + innerH * 0.4, 170 * fs)
    fg.addColorStop(0, `rgba(255,255,230,${0.95 * Math.min(1, fs)})`); fg.addColorStop(0.5, `rgba(255,220,120,${0.5 * fs})`); fg.addColorStop(1, 'rgba(255,200,80,0)')
    c.fillStyle = fg; c.fillRect(cx - 190, top - 50, 380, innerH + 100)
  }
  if (num(s, 'sm') > 0.01) smoke(c, s, cx, top, wid, t)
  if (spec.hood) {
    c.setLineDash([6, 5]); c.strokeStyle = 'rgba(200,70,50,.7)'; c.lineWidth = 2; c.strokeRect(x0 - 38, top - 52, wid + 76, innerH + 118); c.setLineDash([])
    c.fillStyle = 'rgba(200,70,50,.9)'; c.font = `bold 12px ${FONT}`; c.textAlign = 'left'; c.fillText('Tủ hút – giáo viên thực hiện', x0 - 34, top - 38)
  }
  if (num(s, 'lamp') > 0.02) lamp(c, cx, num(s, 'lamp'), t)
  caption(c, label, cx)
}

function caption(c: C, label: string, cx: number, y = BENCH + 24) {
  if (!label) return
  c.fillStyle = '#1d2b3a'; c.font = `bold 13px ${FONT}`; c.textAlign = 'center'; c.fillText(label, cx, y); c.textAlign = 'left'
}

function heat(c: C, ht: number, cx: number, top: number, wid: number, t: number) {
  c.strokeStyle = `rgba(230,110,40,${0.55 * ht})`; c.lineWidth = 2
  for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i < 28; i++) c.lineTo(cx - wid * 0.35 + k * wid * 0.23 + Math.sin(i * 0.45 + t * 5 + k) * 4, top - 6 - i * 2.4); c.stroke() }
}
function steam(c: C, st: number, cx: number, top: number, t: number) {
  c.strokeStyle = `rgba(255,255,255,${0.8 * st})`; c.lineWidth = 3
  for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i < 30; i++) c.lineTo(cx - 24 + k * 16 + Math.sin(i * 0.5 + t * 3 + k) * 5, top - i * 2.2); c.stroke() }
}
function spark(c: C, cx: number, top: number, t: number) {
  const y = top + 60
  c.fillStyle = '#555'; c.fillRect(cx - 55, y - 3, 20, 6); c.fillRect(cx + 35, y - 3, 20, 6)
  c.strokeStyle = `rgba(255,240,120,${0.6 + 0.4 * Math.sin(t * 40)})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx - 35, y)
  for (let k = 1; k < 7; k++) c.lineTo(cx - 35 + k * 11.5, y + (k % 2 ? -9 : 9) * Math.sin(t * 33 + k))
  c.lineTo(cx + 35, y); c.stroke()
}
function smoke(c: C, s: VesselState, cx: number, top: number, wid: number, t: number) {
  const col = vis(str(s, 'smc') ?? '#dddddd', 0.3), sm = num(s, 'sm')
  for (let i = 0; i < 14; i++) {
    const q = BUBS[i], f = (q.y + t * 0.12 * q.v) % 1, x = cx + (q.x - 0.5) * wid * 0.9 + Math.sin(t + i) * 8 * f
    const y = top - f * 95, r = 10 + f * 26 * q.v, al = Math.max(0, 1 - f) * 0.6 * sm
    c.fillStyle = rgb(col, al); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill()
  }
}
function thermo(c: C, s: VesselState, g: Geo, cx: number) {
  const tp = num(s, 'tp'), x = cx + 14, y0 = g.top - 40, y1 = g.bot - 26, hgt = y1 - y0, f = clamp((tp + 10) / 110, 0, 1)
  c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = '#6b7b8a'; c.lineWidth = 1.5; c.beginPath(); c.rect(x - 3, y0, 6, hgt); c.fill(); c.stroke()
  c.fillStyle = '#d9342b'; c.fillRect(x - 1.5, y1 - hgt * f, 3, hgt * f); c.beginPath(); c.arc(x, y1 + 2, 5, 0, 6.283); c.fill()
  c.fillStyle = '#16314d'; c.font = `bold 12px ${FONT}`; c.fillText(`${Math.round(tp)} °C`, x + 8, y0 + 10)
}
function conduct(c: C, s: VesselState, g: Geo, cx: number) {
  const top = g.top, by = top - 66
  c.fillStyle = '#3d3d3d'; c.fillRect(cx - 24, top - 44, 8, 40 + (g.bot - top) * 0.42); c.fillRect(cx + 16, top - 44, 8, 40 + (g.bot - top) * 0.42)
  c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 20, top - 44); c.lineTo(cx - 20, by + 12); c.lineTo(cx - 6, by + 12); c.moveTo(cx + 20, top - 44); c.lineTo(cx + 20, by + 12); c.lineTo(cx + 6, by + 12); c.stroke()
  const gl = clamp(num(s, 'bu'), 0, 1)
  if (gl > 0.02) { const gr = c.createRadialGradient(cx, by - 6, 3, cx, by - 6, 54); gr.addColorStop(0, `rgba(255,240,150,${0.9 * gl})`); gr.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gr; c.fillRect(cx - 60, by - 62, 120, 112) }
  c.fillStyle = gl > 0.02 ? `rgba(255,236,140,${0.55 + 0.45 * gl})` : 'rgba(210,225,235,.75)'; c.strokeStyle = '#6b7b8a'; c.lineWidth = 2
  c.beginPath(); c.arc(cx, by - 6, 14, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#8a95a0'; c.fillRect(cx - 7, by + 6, 14, 8)
}
function electrodes(c: C, s: VesselState, g: Geo, cx: number, surf: number, t: number) {
  const ck = num(s, 'ck'), len = 40 + (g.bot - g.top) * 0.72
  c.fillStyle = '#444'; c.fillRect(cx - 56, g.top - 40, 12, len)
  if (ck > 0.02) { c.fillStyle = rgb(str(s, 'cc'), clamp(ck, 0, 1)); c.fillRect(cx - 59 - 2 * ck, g.top + 30, 18 + 4 * ck, (g.bot - g.top) * 0.62) }
  c.fillStyle = str(s, 'ac') ?? '#444'; c.fillRect(cx + 44, g.top - 40, 12, len)
  c.fillStyle = '#d33'; c.font = 'bold 14px sans-serif'; c.fillText('–', cx - 54, g.top - 46); c.fillText('+', cx + 46, g.top - 46)
  c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 50, g.top - 40); c.lineTo(cx - 50, g.top - 60); c.lineTo(cx - 20, g.top - 60); c.moveTo(cx + 50, g.top - 40); c.lineTo(cx + 50, g.top - 60); c.lineTo(cx + 20, g.top - 60); c.stroke()
  c.fillStyle = '#2b3a55'; c.fillRect(cx - 22, g.top - 74, 44, 28); c.fillStyle = '#fff'; c.font = '11px sans-serif'; c.textAlign = 'center'; c.fillText('Nguồn', cx, g.top - 55); c.textAlign = 'left'
  if (num(s, 'e') < 0.1) return
  const sets: [number, string | undefined, number][] = [[num(s, 'b1'), str(s, 'b1c'), cx + 50], [num(s, 'b2'), str(s, 'b2c'), cx - 50]]
  for (const [amt, col, x] of sets) {
    if (amt < 0.02) continue
    for (let k = 0; k < Math.round(amt * 26); k++) {
      const b = BUBS[(k * 3) % BUBS.length], yy = g.bot - 30 - ((b.y + t * 0.3 * b.v) % 1) * (g.bot - 30 - surf)
      c.fillStyle = rgb(col, 0.7); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.beginPath(); c.arc(x + (b.x - 0.5) * 26, yy, b.r, 0, 6.283); c.fill(); c.stroke()
    }
  }
}

function reactor(c: C, s: VesselState, g: Geo, cx: number, t: number, spec: Spec) {
  const { x0, top, bot } = g, wid = 300, cols = spec.rc ?? ['#5b7fd6', '#9aa4ad', '#2e9d62'], labels = spec.rl ?? []
  c.fillStyle = '#ffffff'; c.fillRect(x0, top, wid, bot - top)
  c.save(); c.beginPath(); c.rect(x0, top, wid, bot - top); c.clip()
  const gl = num(s, 'gl'), ht = num(s, 'ht')
  if (gl > 0.02) { const rg = c.createLinearGradient(0, top, 0, bot); rg.addColorStop(0, `rgba(255,120,40,${0.15 * gl})`); rg.addColorStop(1, `rgba(255,90,20,${0.5 * gl})`); c.fillStyle = rg; c.fillRect(x0, top, wid, bot - top) }
  if (ht > 0.02 && gl < 0.02) { c.fillStyle = `rgba(255,150,60,${0.16 * ht})`; c.fillRect(x0, top, wid, bot - top) }
  if (str(s, 'sk') === 'lump' && num(s, 'sa') > 0.02) { c.fillStyle = str(s, 'sc') ?? '#888'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(x0 + 30 + k * 18, bot - 24 - (k % 3) * 8, 9 * Math.max(0.3, num(s, 'sa') + 0.2), 0, 6.283); c.fill() } }
  if (num(s, 'pa') > 0.02) { c.fillStyle = str(s, 'pc') ?? '#ccc'; c.fillRect(x0, bot - 8 - num(s, 'pa') * 50, wid, 8 + num(s, 'pa') * 50) }
  ;(['d1', 'd2', 'd3'] as const).forEach((k, ti) => {
    const n = Math.round(clamp(num(s, k), 0, 1) * 26); c.fillStyle = cols[ti] ?? '#888'
    for (let i = 0; i < n; i++) { // hạt trôi chậm theo thời gian, vị trí gốc xác định theo chỉ số
      const x = ((rnd(i * 3 + ti) + 0.02 * t * (rnd(i + ti * 9) - 0.5) * 6 + 1) % 0.94) + 0.03, y = ((rnd(i * 7 + ti * 5) + 0.02 * t * (rnd(i + 50) - 0.5) * 6 + 1) % 0.88) + 0.05
      c.beginPath(); c.arc(x0 + x * wid, top + 12 + y * (bot - top - 40), ti === 2 ? 8 : 6, 0, 6.283); c.fill()
    }
  })
  c.restore()
  c.strokeStyle = '#4b5a6b'; c.lineWidth = 5; c.strokeRect(x0, top, wid, bot - top)
  c.fillStyle = '#4b5a6b'; c.fillRect(x0 - 30, top + 40, 30, 8); c.fillRect(x0 + wid, bot - 48, 30, 8)
  c.fillStyle = '#1d2b3a'; c.font = `12px ${FONT}`; c.fillText('vào', x0 - 30, top + 34); c.fillText('ra', x0 + wid + 6, bot - 54)
  c.font = `bold 12px ${FONT}`; let lx = x0
  labels.forEach((tx, q) => { if (!tx) return; c.fillStyle = cols[q] ?? '#888'; c.beginPath(); c.arc(lx + 8, bot + 20, 6, 0, 6.283); c.fill(); c.fillStyle = '#1d2b3a'; c.fillText(tx, lx + 18, bot + 24); lx += 28 + c.measureText(tx).width })
  if (ht > 0.02) heat(c, ht, cx, top, wid, t)
}

function pinOverlay(c: C, cxs: number[], vo: number, t: number) {
  const top = BASE - 150, y = top - 56, mx = (cxs[0] + cxs[1]) / 2
  c.strokeStyle = 'rgba(70,110,140,.85)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(cxs[0] + 38, top + 40); c.lineTo(cxs[0] + 38, top - 14); c.lineTo(cxs[1] - 38, top - 14); c.lineTo(cxs[1] - 38, top + 40); c.stroke()
  c.strokeStyle = '#f2ead2'; c.lineWidth = 8; c.stroke(); c.lineCap = 'butt'
  c.fillStyle = '#16314d'; c.font = `11px ${FONT}`; c.textAlign = 'center'; c.fillText('cầu muối', mx, top - 20); c.textAlign = 'left'
  c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(cxs[0], top - 14); c.lineTo(cxs[0], y); c.lineTo(mx - 28, y); c.moveTo(cxs[1], top - 14); c.lineTo(cxs[1], y); c.lineTo(mx + 28, y); c.stroke()
  c.fillStyle = '#fff'; c.strokeStyle = '#2b3a55'; c.lineWidth = 3; c.beginPath(); c.arc(mx, y, 26, 0, 6.283); c.fill(); c.stroke()
  c.fillStyle = '#2b3a55'; c.font = `bold 12px ${FONT}`; c.textAlign = 'center'; c.fillText(vo > 0.05 ? `${vo.toFixed(2)} V` : '0 V', mx, y + 4); c.font = '10px sans-serif'; c.fillText('Vôn kế', mx, y + 17); c.textAlign = 'left'
  if (vo > 0.1) { c.fillStyle = '#e67e22'; for (let k = 0; k < 3; k++) { const f = (t * 0.5 + k / 3) % 1, x = cxs[0] + (mx - 28 - cxs[0]) * f; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 8, y); c.lineTo(x, y + 7); c.closePath(); c.fill() } c.font = '11px sans-serif'; c.fillText('e⁻', cxs[0] + 18, y - 9) }
}

/** Vẽ cả cảnh (mọi bình) tại điểm p của thanh thời gian lên canvas W × H. `t` là giây, chỉ để làm hoạt ảnh bọt, khói, lửa. */
/** Vẽ cảnh theo trạng thái từng bình do người gọi cung cấp (ví dụ phaseAt có ghi đè từ lõi). */
export function drawScene(c: C, scene: Scene, p: number, t = 0) { drawSceneWith(c, scene, (i) => stateAt(scene, p, i), t) }
export function drawSceneWith(c: C, scene: Scene, stateOf: (i: number) => VesselState, t = 0) {
  c.clearRect(0, 0, W, H)
  c.fillStyle = '#f4f9fb'; c.fillRect(0, 0, W, H)
  const bg = c.createLinearGradient(0, BENCH, 0, H); bg.addColorStop(0, '#c9a176'); bg.addColorStop(1, '#a37a4d')
  c.fillStyle = bg; c.fillRect(0, BENCH, W, H - BENCH); c.fillStyle = '#8f6a3f'; c.fillRect(0, BENCH, W, 4); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, BENCH + 4, W, 1.5)
  const n = vesselCount(scene), spec = scene as unknown as Spec
  const cxs = n === 1 ? [380] : n === 2 ? (spec.pin ? [250, 510] : [240, 520]) : [140, 380, 620]
  const states: VesselState[] = []
  for (let i = 0; i < n; i++) {
    states.push(stateOf(i))
    vessel(c, vesselKind(scene, i), states[i], cxs[i], t, spec, vesselLabel(scene, i))
  }
  if (spec.pin) pinOverlay(c, cxs, num(states[0], 'vo'), t)
}
