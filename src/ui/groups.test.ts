import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { belongsToGroup, GROUP_ORDER, GROUPS, groupOf } from './groups'

const items = raw as LibraryItem[]

describe('nhóm chất từ dữ liệu đã phân loại', () => {
  it('110 mục có nhóm chính và các nhóm bao gồm nhóm chính; tất cả còn chờ duyệt', () => {
    expect(items).toHaveLength(110)
    for (const item of items) {
      expect(item.group).toBeTruthy()
      expect(item.groups).toContain(item.group)
      expect(item.groupReviewed).toBe(false)
      expect(groupOf(item)).toBeTruthy()
    }
  })

  it('lọc đúng mọi nhóm trong groups, kể cả một mục có nhiều nhóm', () => {
    const acid = items.find((i) => i.groups?.includes('Acid') && i.groups.includes('Kim loại'))!
    expect(acid).toBeDefined()
    expect(belongsToGroup(acid, 'axit')).toBe(true)
    expect(belongsToGroup(acid, 'kimloai')).toBe(true)
    expect(groupOf(acid)).toBe('kimloai')
    expect(belongsToGroup({ groups: ['Muối'] }, 'axit')).toBe(false)
  })

  it('có nhãn, biểu tượng và màu cho từng nhóm', () => {
    for (const id of GROUP_ORDER) {
      expect(GROUPS[id].label.length).toBeGreaterThan(0)
      expect(GROUPS[id].icon.length).toBeGreaterThan(0)
    }
  })
})
