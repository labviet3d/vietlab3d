// Màu và tiện ích cho bộ vẽ 2D: màu chất lấy từ dữ liệu trạng thái, nhưng màu nhạt (trắng, kem, gần không màu) được pha để LUÔN nhìn thấy trên nền cảnh.
export type Phase = Record<string, unknown>
export const str = (s: Phase, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
export const num = (s: Phase, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const isHex = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)
export function lum(c: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const isPale = (c?: string) => isHex(c) && lum(c) > 0.55
export const darken = (c: string, pct: number) => `color-mix(in srgb, ${c} ${100 - pct}%, var(--sc-ink))`
/** Màu dung dịch hiển thị: nhạt → pha với màu nước của chủ đề để nhìn thấy; có màu thì giữ. */
export function liquidFill(c?: string) {
  if (!isHex(c)) return 'var(--sc-water)'
  return isPale(c) ? `color-mix(in srgb, ${c} var(--sc-mix, 30%), var(--sc-water))` : c
}
export function solidFill(c?: string) {
  if (!isHex(c)) return 'var(--sc-pale-solid)'
  return isPale(c) ? `color-mix(in srgb, ${c} 25%, var(--sc-pale-solid))` : c
}
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x) } // tất định theo chỉ số
