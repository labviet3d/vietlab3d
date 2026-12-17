import { Color } from 'three'
import type { Mesh } from 'three'

export const str = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
export const num = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)

const scratch = new Color()
/** Màu nhạt (trắng, kem) khó thấy trên nền sáng: hạ độ sáng xuống tối đa `maxL`, giữ sắc độ. Chỉ để hiển thị. */
export function readable(col: string, maxL: number) {
  const h = { h: 0, s: 0, l: 0 }; scratch.set(col).getHSL(h)
  return h.l > maxL ? scratch.setHSL(h.h, Math.min(h.s, 0.35), maxL).getStyle() : col
}

/** Dung dịch không màu (sáng, gần như không bão hòa) → màu nước xanh nhạt để thấy được; dung dịch có sắc nhạt chỉ hạ sáng. Chỉ để hiển thị. */
export function liquidView(col: string) {
  const h = { h: 0, s: 0, l: 0 }; scratch.set(col).getHSL(h)
  return h.l > 0.85 && h.s < 0.45 && Math.abs(h.h - 0.55) < 0.08 || (h.l > 0.85 && h.s < 0.1) ? '#a7d0e4' : readable(col, 0.82)
}

/** Đổ đầy tới độ cao `top` (tính từ B): ống nghiệm có đáy tròn → nửa elipsoid (đáy trong ở 0,11, cao 0,28) + trụ phía trên 0,39; cốc đáy phẳng → chỉ trụ. */
export function fill(cap: Mesh | null, cyl: Mesh | null, kind: 'tube' | 'beaker', top: number, r: number, base: number) {
  const round = kind === 'tube', cy0 = round ? 0.39 : base
  if (cap) {
    cap.visible = round && top > 0.12
    const ch = Math.min(0.28, Math.max(0.001, top - 0.11))
    cap.scale.set(r, ch, r); cap.position.y = 0.11 + ch
  }
  if (cyl) { const hh = Math.max(0.001, top - cy0); cyl.scale.set(r, hh, r); cyl.position.y = cy0 + hh / 2; cyl.visible = top > cy0 + 0.005 }
}
