import { describe, expect, it } from 'vitest'
import { CATALOG, GRADES, byGrade } from './catalog'
describe('catalog', () => {
  it('has the 53 imported profiles plus the team entry, unique ids', () => {
    expect(CATALOG.length).toBe(54)
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(54)
  })
  it('grade counts match the source document (14/23/16) and grade 9 is empty', () => {
    expect([10, 11, 12].map((g) => byGrade(g).length)).toEqual([14, 23, 16])
    expect(byGrade(9).length).toBe(0)
    expect(GRADES).toContain(9)
  })
  it('every entry is unreviewed until a teacher signs off, and only one has a simulator', () => {
    expect(CATALOG.every((e) => e.reviewed === false)).toBe(true)
    expect(CATALOG.filter((e) => e.simulation === 'available').length).toBe(1)
  })
})
