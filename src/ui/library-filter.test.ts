import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { buildTree, filterLibrary, fold } from './library-filter'

const items = raw as LibraryItem[]

describe('filterLibrary', () => {
  it('không lọc → đủ 110', () => expect(filterLibrary(items, { q: '' })).toHaveLength(110))
  it('lọc lớp, mức, loại khớp số liệu legacy', () => {
    expect(filterLibrary(items, { q: '', grade: 11 })).toHaveLength(42)
    expect(filterLibrary(items, { q: '', level: 4 })).toHaveLength(13)
    expect(filterLibrary(items, { q: '', kind: 'hazard' })).toHaveLength(53)
  })
  it('tìm không phân biệt dấu', () => {
    expect(fold('Đồng Hóa')).toBe('dong hoa')
    const a = filterLibrary(items, { q: 'halogen' })
    expect(a.length).toBeGreaterThan(0)
    expect(filterLibrary(items, { q: 'HALOGEN' })).toEqual(a)
    expect(filterLibrary(items, { q: 'zzzkhongco' })).toHaveLength(0)
  })
  it('cây lớp→chương→bài cộng đúng tổng', () => {
    const tree = buildTree(items)
    let n = 0
    for (const ch of tree.values()) for (const ls of ch.values()) for (const c of ls.values()) n += c
    expect(n).toBe(110)
    expect([...tree.keys()].sort()).toEqual([10, 11, 12])
  })
})
