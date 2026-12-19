import { describe, expect, it } from 'vitest'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import { capLinesOf, perVesselOf, phaseChipsOf, tagTexts } from './labels'

const SC = scenes as unknown as Record<string, Scene>

describe('labels: nguồn chung của nhãn 2D và 3D', () => {
  it('dải nhãn có đúng một mảng dòng cho mỗi bình, mỗi mảng bắt đầu bằng tên bình', () => {
    for (const code of ['DH10-003', 'DH10-002', 'DH12-007', 'DH11-009']) {
      const caps = capLinesOf(SC[code] as Scene & { rl?: string[] }, 0.5, undefined), n = Array.isArray(SC[code].v) ? SC[code].v.length : 1
      expect(caps.length, code).toBe(n)
      caps.forEach((l, i) => expect(l[0], code).toBe(String(Array.isArray(SC[code].lab) ? SC[code].lab[i] : SC[code].lab)))
    }
  })
  it('chip pha: tối đa 2, độ đậm trong (0,1], không lấy nhãn riêng từng bình', () => {
    for (const code of Object.keys(SC)) for (const p of [0, 0.3, 0.6, 1]) {
      const c = phaseChipsOf(SC[code], p)
      expect(c.length).toBeLessThanOrEqual(2)
      for (const x of c) { expect(x.o).toBeGreaterThan(0.05); expect(x.o).toBeLessThanOrEqual(1); expect(x.text).not.toMatch(/^(?:Ống|Cốc|Bình)\s*\d/) }
    }
  })
  it('nhãn riêng bình lấy từ tag "Ống n: …" và chỉ gán cho bình n', () => {
    const tags = tagTexts(SC['DH10-002'], 0.5)
    const all = [0, 1].flatMap((i) => perVesselOf(tags, i))
    expect(all.length).toBe(tags.filter((t) => /^(?:Ống|Cốc|Bình)\s*\d+\s*:/.test(t)).length)
  })
})
