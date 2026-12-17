import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from './library.json'

const items = raw as LibraryItem[]
const LABELS = ['', 'SAFE_DEMO', 'SUPERVISED', 'VIRTUAL_ONLY', 'HIGH_RISK']
const DOC_STR = ['ident', 'chem', 'cond', 'before', 'during', 'afterx', 'macro', 'micro', 'symbol', 'redox', 'use', 'tools', 'simdesc', 'question'] as const

describe('library.json', () => {
  it('110 mục: 53 hazard + 57 teach, mã duy nhất', () => {
    expect(items).toHaveLength(110)
    expect(items.filter((i) => i.kind === 'hazard')).toHaveLength(53)
    expect(items.filter((i) => i.kind === 'teach')).toHaveLength(57)
    expect(new Set(items.map((i) => i.code)).size).toBe(110)
  })
  it('lớp 10/11/12 = 30/42/38; mức 1–4 = 18/52/27/13', () => {
    expect([10, 11, 12].map((g) => items.filter((i) => i.grade === g).length)).toEqual([30, 42, 38])
    expect([1, 2, 3, 4].map((l) => items.filter((i) => i.level === l).length)).toEqual([18, 52, 27, 13])
  })
  it('mọi mục đúng schema', () => {
    for (const i of items) {
      for (const k of ['code', 'chapter', 'lesson', 'name', 'hazard', 'phen', 'ghs', 'kw', 'source'] as const) expect(typeof i[k], `${i.code}.${k}`).toBe('string')
      expect([10, 11, 12]).toContain(i.grade)
      expect(i.label).toBe(LABELS[i.level])
      for (const k of ['eqs', 'videos', 'refs'] as const) expect(Array.isArray(i[k]), `${i.code}.${k}`).toBe(true)
      for (const k of DOC_STR) expect(typeof i.doc[k], `${i.code}.doc.${k}`).toBe('string')
      expect(Array.isArray(i.doc.risk) && Array.isArray(i.doc.links)).toBe(true)
    }
  })
})

describe('nhóm chất (S3.16)', () => {
  const GROUPS = ['Acid', 'Base', 'Kim loại', 'Muối', 'Khí', 'Hữu cơ', 'Khác']
  it('110/110 mục có group hợp lệ, groups chứa group, cờ duyệt/mơ hồ đúng kiểu', () => {
    for (const i of items) {
      expect(GROUPS, i.code).toContain(i.group)
      expect(i.groups?.length, i.code).toBeGreaterThan(0)
      expect(i.groups, i.code).toContain(i.group)
      for (const g of i.groups!) expect(GROUPS).toContain(g)
      expect(i.groupReviewed, i.code).toBe(false) // chưa giáo viên duyệt
      expect(['eq', 'name']).toContain(i.groupBasis)
      if (i.groupBasis === 'name') expect(i.groupAmbiguous, i.code).toBe(true)
      expect(i.groupAmbiguous, i.code).toBe(new Set(i.groups).size > 1 || i.groupBasis === 'name')
    }
  })
  it('basis "name" đúng với các mục không có phương trình phản ứng đọc được', () => {
    const noEq = items.filter((i) => i.groupBasis === 'name').map((i) => i.code)
    expect(noEq).toHaveLength(7)
    for (const c of noEq) expect(items.find((i) => i.code === c)!.eqs.filter((e) => /->|<=>/.test(e))).toHaveLength(0)
  })
})
