import { describe, expect, it } from 'vitest'
// vitest trả chuỗi rỗng cho `?raw` của .css và dự án không có @types/node → đọc tệp bằng process.getBuiltinModule (Node ≥22).
const fs = (globalThis as unknown as { process: { getBuiltinModule(n: string): { readFileSync(u: URL, e: string): string } } }).process.getBuiltinModule('node:fs')
const css = fs.readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const block = (start: string) => { const i = css.indexOf(start); return css.slice(i, css.indexOf('}', i)) }
const vars = (b: string) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]))
const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const L = (h: string) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255) }
export const contrast = (a: string, b: string) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

const light = vars(block(':root {')), dark = vars(block(":root[data-theme='dark'] {"))
const GROUPS = ['g-axit', 'g-baso', 'g-kimloai', 'g-muoi', 'g-khi', 'g-huuco', 'g-nguyhiem']

describe.each([['sáng', light], ['tối', dark]] as const)('tương phản theme %s (WCAG, tính từ tokens.css)', (_n, t) => {
  it('chữ chính ≥7, chữ phụ ≥4,5 trên nền và thẻ', () => {
    for (const bg of [t.bg, t.surface]) { expect(contrast(t.text, bg)).toBeGreaterThanOrEqual(7); expect(contrast(t['text-2'], bg)).toBeGreaterThanOrEqual(4.5) }
  })
  it('chữ cảnh ≥4,5 trên nền cảnh và mặt bàn', () => {
    for (const bg of [t['scene-bg'], t['scene-surface']]) expect(contrast(t['scene-ink'], bg), `scene-ink/${bg}`).toBeGreaterThanOrEqual(4.5)
  })
  it('màu nhóm chất làm chữ trên nền và thẻ ≥4,5; chữ trên nền đặc ≥4,5', () => {
    for (const g of GROUPS) for (const bg of [t.bg, t.surface]) expect(contrast(t[g], bg), `${g}/${bg}`).toBeGreaterThanOrEqual(4.5)
    for (const g of GROUPS) expect(contrast(t['on-solid'], t[g]), `on-solid/${g}`).toBeGreaterThanOrEqual(4.5)
  })
  it('accent và viền focus nhìn thấy được (≥3)', () => { expect(contrast(t.accent, t.surface)).toBeGreaterThanOrEqual(3); expect(contrast(t.focus, t.bg)).toBeGreaterThanOrEqual(3) })
})
it('lần đầu dùng theme sáng, không tự theo hệ điều hành', () => {
  expect(light.bg).toBe('#F7F8FA')
  expect(light['scene-bg']).toBe('#e2edf0')
  expect(light['scene-surface']).toBeDefined()
  expect(light['scene-ink']).toBeDefined()
  expect(dark['scene-bg']).toBeDefined()
  expect(dark['scene-surface']).toBeDefined()
  expect(dark['scene-ink']).toBeDefined()
  expect(css).not.toContain('prefers-color-scheme')
})
