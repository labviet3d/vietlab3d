import type { VesselState } from './scene2d'

export const VESSEL_W = 240, VESSEL_H = 260
const num = (st: VesselState, k: string) => (typeof st[k] === 'number' ? (st[k] as number) : 0)
const col = (st: VesselState, k: string, d: string) => (typeof st[k] === 'string' && (st[k] as string).startsWith('#') ? (st[k] as string) : d)
const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }

interface Box { x0: number; x1: number; top: number; bot: number; path: (c: CanvasRenderingContext2D) => void }

function box(kind: string): Box {
  const cx = VESSEL_W / 2, base = VESSEL_H - 30
  const rect = (w: number, h: number, r = 6): Box => {
    const x0 = cx - w / 2, x1 = cx + w / 2, top = base - h
    return { x0, x1, top, bot: base, path: (c) => { c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, base - r); c.quadraticCurveTo(x0, base, x0 + r, base); c.lineTo(x1 - r, base); c.quadraticCurveTo(x1, base, x1, base - r); c.lineTo(x1, top) } }
  }
  if (kind === 'tube' || kind === 'burner') return { ...rect(64, 190, 32), path: (c) => { c.beginPath(); c.moveTo(cx - 32, base - 190); c.lineTo(cx - 32, base - 32); c.arc(cx, base - 32, 32, Math.PI, 0, true); c.lineTo(cx + 32, base - 190) } }
  if (kind === 'jar') return rect(120, 190)
  if (kind === 'reactor') return { ...rect(220, 190, 2), path: (c) => { c.beginPath(); c.rect(cx - 110, base - 190, 220, 190) } }
  if (kind === 'cell') return rect(220, 130)
  if (kind === 'flask') {
    const top = base - 170
    return { x0: cx - 80, x1: cx + 80, top, bot: base, path: (c) => { c.beginPath(); c.moveTo(cx - 24, top); c.lineTo(cx - 24, top + 50); c.lineTo(cx - 80, base - 4); c.lineTo(cx - 76, base); c.lineTo(cx + 76, base); c.lineTo(cx + 80, base - 4); c.lineTo(cx + 24, top + 50); c.lineTo(cx + 24, top) } }
  }
  return rect(150, 150) // beaker
}

/** Vẽ một bình ở trạng thái `st` vào ctx (kích thước VESSEL_W × VESSEL_H). `t` là giây, chỉ để làm bọt/khói/lửa chuyển động. */
export function drawVessel(c: CanvasRenderingContext2D, kind: string, st: VesselState, t = 0) {
  const b = box(kind), w = b.x1 - b.x0, h = b.bot - b.top, cx = (b.x0 + b.x1) / 2
  c.clearRect(0, 0, VESSEL_W, VESSEL_H)
  c.fillStyle = '#d8c9ae'; c.fillRect(0, VESSEL_H - 30, VESSEL_W, 30) // mặt bàn
  const lv = Math.min(1, Math.max(0, num(st, 'lv')))
  const surf = b.bot - h * lv

  if (num(st, 'lamp') > 0.05 || kind === 'burner') { // đèn cồn + ngọn lửa
    c.fillStyle = '#8a8f94'; c.fillRect(cx - 22, VESSEL_H - 28, 44, 20)
    const fh = 14 + 22 * Math.max(num(st, 'lamp'), kind === 'burner' ? 0.6 : 0) + 3 * Math.sin(t * 9)
    c.fillStyle = 'rgba(255,150,40,.85)'; c.beginPath(); c.ellipse(cx, b.bot + 4, 9, fh, 0, 0, Math.PI * 2); c.fill()
  }
  c.save(); b.path(c); c.clip()
  if (kind === 'flask' || kind === 'tube' || kind === 'jar' || kind === 'beaker' || kind === 'cell' || kind === 'reactor') {
    c.fillStyle = 'rgba(235,245,250,.35)'; c.fillRect(b.x0, b.top, w, h)
  }
  const ga = num(st, 'ga'), gc = col(st, 'gc', '#cccccc')
  if (ga > 0.02) { c.globalAlpha = Math.min(1, ga) * 0.75; c.fillStyle = gc; c.fillRect(b.x0, b.top, w, surf - b.top); c.globalAlpha = 1 }
  if (lv > 0) {
    c.fillStyle = col(st, 'lq', '#d9eef7'); c.globalAlpha = 0.85; c.fillRect(b.x0, surf, w, b.bot - surf); c.globalAlpha = 1
    const l2 = num(st, 'l2v')
    if (l2 > 0) { c.fillStyle = col(st, 'l2', '#e8d9a0'); c.globalAlpha = 0.8; c.fillRect(b.x0, surf, w, Math.min(h * l2, b.bot - surf)); c.globalAlpha = 1 }
    if (num(st, 'ta') > 0) { c.fillStyle = col(st, 'tc', '#ffffff'); c.globalAlpha = Math.min(1, num(st, 'ta')) * 0.7; c.fillRect(b.x0, surf, w, b.bot - surf); c.globalAlpha = 1 }
  }
  const pa = num(st, 'pa')
  if (pa > 0) { c.fillStyle = col(st, 'pc', '#f4f4f4'); c.fillRect(b.x0, b.bot - h * 0.3 * Math.min(1, pa), w, h * 0.3 * Math.min(1, pa) + 2) }
  const sa = num(st, 'sa')
  if (sa > 0 && typeof st.sk === 'string') { // chất rắn: ≤ 12 hình, vị trí theo sp
    const n = Math.max(1, Math.round(sa * 12)), pos = st.sp as string
    c.fillStyle = col(st, 'sc', '#888888')
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd(i) - 0.5) * w * 0.6
      const y = pos === 'hang' ? b.top + 20 + i * 4 : pos === 'float' ? surf + 4 : pos === 'mid' ? (surf + b.bot) / 2 + rnd(i + 9) * 14 : b.bot - 6 - rnd(i + 5) * 8
      if (st.sk === 'wire' || st.sk === 'strip') c.fillRect(x, y, 3, 26); else c.fillRect(x, y, 7, 5)
    }
  }
  const bb = num(st, 'bb')
  if (bb > 0 && lv > 0) { // bọt khí nổi lên từ đáy; gz = khí không màu (viền trắng)
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.fillStyle = col(st, 'bc', 'rgba(255,255,255,.35)')
    const n = Math.round(4 + 22 * Math.min(1, bb))
    for (let i = 0; i < n; i++) {
      const ph = (t * (0.4 + rnd(i)) + rnd(i + 3)) % 1, y = b.bot - 8 - ph * (b.bot - surf - 8)
      c.beginPath(); c.arc(b.x0 + 8 + rnd(i + 1) * (w - 16), y, 2 + rnd(i + 7) * 2.5, 0, Math.PI * 2); c.fill(); c.stroke()
    }
  }
  c.restore()
  c.strokeStyle = 'rgba(70,100,120,.9)'; c.lineWidth = 3; b.path(c); c.stroke()
  const sm = num(st, 'sm') // khói/hơi bay lên từ miệng
  if (sm > 0) { c.fillStyle = col(st, 'smc', '#dddddd'); c.globalAlpha = Math.min(1, sm) * 0.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx + Math.sin(t + i) * 14, b.top - 8 - i * 12, 10 + i * 3, 0, Math.PI * 2); c.fill() } c.globalAlpha = 1 }
  if (num(st, 'fl') > 0) { c.fillStyle = col(st, 'flc', '#ff9a2a'); c.globalAlpha = 0.85; c.beginPath(); c.ellipse(cx, b.top - 10, 14, 24 + 4 * Math.sin(t * 8), 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1 }
  const gl = num(st, 'gl')
  if (gl > 0) { c.fillStyle = `rgba(255,80,20,${0.5 * Math.min(1, gl)})`; c.fillRect(cx - 12, b.bot - 40, 24, 30) }
  if (num(st, 'ht') > 0.2) { c.strokeStyle = `rgba(255,90,40,${0.7 * Math.min(1, num(st, 'ht'))})`; c.lineWidth = 2; b.path(c); c.stroke() }
  if (kind === 'cell' && num(st, 'e') > 0) { c.fillStyle = '#333'; c.fillRect(cx - 55, b.top - 20, 6, 20 + h * 0.8); c.fillRect(cx + 49, b.top - 20, 6, 20 + h * 0.8) }
  if (kind === 'reactor') { // d1..d3: hạt trong thiết bị công nghiệp (mật độ)
    ;(['d1', 'd2', 'd3'] as const).forEach((k, j) => {
      c.fillStyle = ['#3b7dd8', '#d86a3b', '#3bb06a'][j]
      for (let i = 0; i < Math.round(num(st, k) * 18); i++) c.fillRect(b.x0 + 8 + rnd(i * 3 + j) * (w - 24), b.top + 8 + ((rnd(i + j * 7) * (h - 24) + t * 12 * (j + 1)) % (h - 16)), 5, 5)
    })
  }
}
