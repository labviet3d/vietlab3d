import { describe, expect, it } from 'vitest'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import { renderToStaticMarkup } from 'react-dom/server'
import type { LibraryItem } from '../contract'
import library from '../data/library.json'
import { Scene2D } from './scene2d-view'
import { KEYS_3D, KINDS_3D, SCENES_3D, SOLIDS_3D } from './3d/keys'
import { L34_ENABLED, READY_L34 } from './scene3d-list'
import { SPEC } from './3d/vessels'

const SC = scenes as unknown as Record<string, Scene>

describe('SCENES_3D chỉ chứa cảnh mà bản 3D vẽ đủ', () => {
  it.each([...SCENES_3D])('%s: kiểu bình, khóa trạng thái và kiểu vật rắn đều được hỗ trợ', (code) => {
    const s = SC[code]
    expect(s, 'có trong scenes.json').toBeTruthy()
    for (const k of [s.v].flat()) expect(KINDS_3D.has(k), `bình ${k}`).toBe(true)
    for (const extra of ['hood', 'rc', 'rl', 'pin', 'burette'] as const) if (extra !== 'hood' && extra !== 'pin') expect(s[extra], extra).toBeUndefined()
    for (const p of s.ph) for (const q of [p].flat() as Record<string, unknown>[]) for (const [k, v] of Object.entries(q)) {
      expect(KEYS_3D.has(k), `khóa ${k}`).toBe(true)
      if (k === 'sk') expect(SOLIDS_3D.has(v as string), `vật rắn ${String(v)}`).toBe(true)
    }
  })
})

describe('cảnh báo an toàn trên mọi cảnh 3D', () => {
  const level = (code: string) => (library as LibraryItem[]).find((x) => x.code === code)!.level
  it.each([...SCENES_3D])('%s: mức ≥2 luôn hiện dải cảnh báo có mức nguy hiểm; mức 1 không cần', (code) => {
    const html = renderToStaticMarkup(<Scene2D code={code} />)
    if (level(code) >= 2) {
      expect(html).toContain('class="safety-band"')
      expect(html).toContain('không thử ngoài đời')
      expect(html).toContain(`Mức ${level(code)}`)
    } else expect(html).not.toContain('safety-band')
  })
  it('mức 3 (VIRTUAL_ONLY) ghi CHỈ MÔ PHỎNG', () => expect(renderToStaticMarkup(<Scene2D code="HH12-IA-011" />)).toContain('CHỈ MÔ PHỎNG'))
})

describe('nút Xem 3D không bị ẩn', () => {
  it.each([...SCENES_3D])('%s: luôn có nút; khi máy không hỗ trợ (không có DOM) nút tắt kèm dòng giải thích', (code) => {
    const html = renderToStaticMarkup(<Scene2D code={code} />)
    expect(html).toContain('Xem 3D (thử nghiệm)')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Xem 3D/)
    expect(html).toContain('?3d=1')
  })
  it('cảnh không có 3D thì không có nút', () => {
    const other = Object.keys(SC).find((c) => !SCENES_3D.has(c))!
    expect(renderToStaticMarkup(<Scene2D code={other} />)).not.toContain('Xem 3D')
  })
})

describe('3D-6: mức 3–4 chờ duyệt; hình bình mới hợp lệ', () => {
  it('cảnh mức 3–4 dựng sẵn không nằm trong danh sách khi cờ L34_ENABLED tắt', () => {
    expect(L34_ENABLED).toBe(false)
    for (const c of READY_L34) { expect(SCENES_3D.has(c), c).toBe(false); expect(c in SC, c).toBe(true) }
  })
  it.each(Object.keys(SPEC))('SPEC.%s: đường viền quay có bán kính ≥ 0, cao hơn đáy trong, miệng trên đáy + chiều cao trong', (k) => {
    const sp = SPEC[k as keyof typeof SPEC], ys = sp.profile.map((v) => v.y), rs = sp.profile.map((v) => v.x)
    expect(Math.min(...rs)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...ys)).toBeGreaterThanOrEqual(sp.B + sp.IN)
    expect(sp.R).toBeLessThanOrEqual(Math.max(...rs))
  })
})
