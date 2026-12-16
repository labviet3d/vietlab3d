import { describe, expect, it } from 'vitest'
import families from './reaction-families.json'
import library from './library.json'

describe('reaction-families.json', () => {
  it('phủ đủ 110 mã thư viện, mỗi mã đúng một họ', () => {
    expect(Object.keys(families)).toEqual(library.map((i) => i.code))
  })
  it('số đếm theo họ (luật đề xuất, chưa giáo viên duyệt)', () => {
    const c: Record<string, number> = {}
    for (const f of Object.values(families)) c[f] = (c[f] ?? 0) + 1
    expect(c).toMatchInlineSnapshot(`
      {
        "acid-base": 4,
        "displacement": 6,
        "electrolysis": 5,
        "equilibrium": 15,
        "metal-acid": 4,
        "organic": 35,
        "other": 12,
        "precipitation": 10,
        "redox": 14,
        "thermal": 5,
      }
    `)
  })
})
