import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import { SceneGraphic } from './scene2d-draw'
import { sceneMotionTime, stateAt, stateAtStage, tagsAt, vesselCount } from './scene2d'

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
  it('kết xuất SVG cho cả 110 cảnh ở mọi giai đoạn', () => {
    for (const [code, s] of all) for (const p of [0, 0.5, 1, 1.5, 2]) {
      const markup = renderToStaticMarkup(createElement(SceneGraphic, { scene: s, code, progress: p, time: p, ariaLabel: `${code} — mô phỏng` }))
      expect(markup, code).toContain('<svg')
      expect(markup, code).toContain('viewBox="0 0 760 370"')
      expect(markup, code).toContain('var(--text-2)')
    }
  })
})
