import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { GROUP_ORDER, GROUPS, groupOf } from './groups'

const items = raw as LibraryItem[]
describe('groupOf', () => {
  it('ví dụ rõ ràng', () => {
    const g = (name: string) => groupOf({ name })
    expect(g('Đồng tác dụng với nitric acid đặc')).toBe('axit')
    expect(g('Kẽm tác dụng với dung dịch copper(II) sulfate')).toBe('kimloai')
    expect(g('Cháy của methane')).toBe('huuco')
    expect(g('Hydrogen tác dụng với chlorine')).toBe('khi')
    expect(g('Phản ứng tạo kết tủa hydroxide: Cu(OH)₂, Fe(OH)₃, Mg(OH)₂')).toBe('baso')
    expect(g('Nhận biết ion sulfate bằng dung dịch BaCl₂')).toBe('muoi')
  })
  it('mọi thẻ có nhóm hợp lệ; nhóm "Khác" không quá 25% để lọc theo nhóm có ích', () => {
    const counts = Object.fromEntries(GROUP_ORDER.map((k) => [k, 0]))
    for (const i of items) counts[groupOf(i)]++
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(110)
    expect(counts.khac / items.length).toBeLessThanOrEqual(0.25)
    for (const k of GROUP_ORDER) expect(GROUPS[k].label.length).toBeGreaterThan(0)
  })
})
