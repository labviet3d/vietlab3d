import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import Scene2D from './2d'
import { ApparatusDrawing } from './2d/apparatus'
import { sceneMotionTime, stateAt, stateAtStage, tagsAt, vesselCount, vesselLabel } from './scene2d'

const all = Object.entries(scenes as unknown as Record<string, Scene>)

describe('scene2d', () => {
  it('cộng dồn các giai đoạn (legacy chỉ ghi phần đổi)', () => {
    const s = scenes['HH10-HAL-001' as keyof typeof scenes] as unknown as Scene
    expect(stateAtStage(s, 0).ga).toBe(0.85)
    expect(stateAtStage(s, 1)).toMatchObject({ ga: 0.45, gc: '#c9d44a', lq: '#e8efb8' })
    expect(stateAtStage(s, 2).lv).toBe(0.26)
  })
  it('nội suy số giữa hai giai đoạn và kẹp ngoài khoảng', () => {
    const s = scenes['HH10-HAL-001' as keyof typeof scenes] as unknown as Scene
    expect(stateAt(s, 0.5).ga).toBeCloseTo((0.85 + 0.45) / 2)
    expect(stateAt(s, -3)).toEqual(stateAtStage(s, 0))
    expect(stateAt(s, 99)).toEqual(stateAtStage(s, 2))
  })
  it('dừng chuyển động trang trí khi hệ thống yêu cầu giảm chuyển động', () => {
    expect(sceneMotionTime(4.2, true)).toBe(0)
    expect(sceneMotionTime(4.2, false)).toBe(4.2)
  })
  it('đủ 110 cảnh, 22 cảnh nhiều bình, nhãn còn hiệu lực theo giai đoạn', () => {
    expect(all).toHaveLength(110)
    expect(all.filter(([, s]) => vesselCount(s) > 1)).toHaveLength(22)
    const s = all[0][1]
    expect(tagsAt(s, 0).map((t) => t.text)).toEqual(['Cl₂: khí vàng lục'])
  })
  it('kết xuất SVG (bộ vẽ mới src/scene/2d) cho cả 110 cảnh ở mọi mức tiến trình, có nhãn từng bình', () => {
    for (const [code, s] of all) for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      const markup = renderToStaticMarkup(createElement(Scene2D, { itemId: code, progress: p, size: { width: 390, height: 300 }, reducedMotion: false }))
      expect(markup, code).toMatch(/viewBox="0 (0|12|44) (4[6-9]\d|[5-9]\d\d|1\d{3}) \d+"/)
      expect(markup, code).toContain('class="sc2"')
      for (let i = 0; i < vesselCount(s); i++) expect(markup, `${code} nhãn bình ${i}`).toContain(String(vesselLabel(s, i)).split(' ')[0])
    }
  })
  it('thẻ nhiều ống có phenomena pH → chú giải pH ngay trong dải chú thích dưới cảnh', () => {
    const st = { phenomena: ['HCl 0,1 M: pH ≈ 1.00.', 'CH3COOH: pH ≈ 2.88.', 'Nước: pH ≈ 7.00.'] } as never
    const m = renderToStaticMarkup(createElement(Scene2D, { itemId: 'DH10-016', progress: 1, state: st, size: { width: 390, height: 300 }, reducedMotion: true }))
    expect(m).toContain('pH ≈ 1.00')
    expect(m).toContain('pH ≈ 7.00')
  })
  it('ApparatusDrawing vẽ được mọi kiểu dụng cụ', () => {
    for (const k of ['tube', 'beaker', 'flask', 'jar', 'cell', 'burner', 'lamp', 'tripod', 'rack', 'thermometer'] as const) expect(renderToStaticMarkup(createElement(ApparatusDrawing, { kind: k }))).toContain('<svg')
  })
  it('reducedMotion: lớp static; không có cảnh → null', () => {
    expect(renderToStaticMarkup(createElement(Scene2D, { itemId: all[0][0], progress: 0.5, size: { width: 700, height: 340 }, reducedMotion: true }))).toContain('sc2 static')
    expect(renderToStaticMarkup(createElement(Scene2D, { itemId: 'KHONG-CO', progress: 0, size: { width: 700, height: 340 }, reducedMotion: false }))).toBe('')
  })
})

describe('lượng chất đổi → cảnh pha đầu đổi ngay', () => {
  it('khối lượng Zn, thể tích, nồng độ làm đổi lv/sa/lq ở progress 0 (DH10-005)', async () => {
    const { phaseAt } = await import('./phase')
    const { default: sc } = await import('../data/scenes.json')
    const scene = (sc as any)['DH10-005']
    const base = { finished: true, occurs: true, solidRemainingFrac: 0.5, gasMl: 0, solutionColor: '#3b82c4', precipitateFrac: 0, liquidFrac: 0.5, phenomena: [] } as any
    const at = (initial: any) => phaseAt(scene, 0, 0, { ...base, initial }) as any
    const lo = at({ liquidFrac: 0.2, solidFrac: 0, concFrac: 0 }), hi = at({ liquidFrac: 1, solidFrac: 1, concFrac: 1 })
    expect(hi.lv).toBeGreaterThan(lo.lv)
    expect(hi.sa).toBeGreaterThan(lo.sa)
    expect(hi.lq).not.toBe(lo.lq)
    expect(hi.lv).toBeLessThanOrEqual(0.9)
    expect(hi.sa).toBeLessThanOrEqual(1)
  })
})
