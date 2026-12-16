import { describe, expect, it } from 'vitest'
import library from './library.json'
import { apply, build, HEAD } from '../../scripts/review-sheet.cjs'

const items = library as { code: string; group: string; groups: string[]; groupAmbiguous: boolean; groupReviewed: boolean }[]
const lines = (csv: string) => csv.replace(/^﻿/, '').trim().split('\r\n')

describe('phiếu duyệt nhóm chất (S3.18)', () => {
  const csv = build(items)
  it('có BOM, 110 dòng + tiêu đề, mơ hồ xếp trước', () => {
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    const l = lines(csv)
    expect(l[0]).toBe(HEAD.join(','))
    expect(l).toHaveLength(111)
    const flags = l.slice(1).map((x) => x.includes(',có,'))
    const nAmb = items.filter((i) => i.groupAmbiguous).length
    expect(flags.slice(0, nAmb).every(Boolean)).toBe(true)
    expect(flags.slice(nAmb).some(Boolean)).toBe(false)
  })
  it('phiếu trống: áp không đổi gì', () => {
    const r = apply(items, csv)
    expect(r.errors).toEqual([]); expect(r.applied).toBe(0); expect(r.skipped).toBe(110)
    expect(r.items).toEqual(items)
  })
  // DỮ LIỆU GIẢ cho test: "GV-GIẢ" không phải giáo viên thật, ngày giả; không có nghĩa là giáo viên nào đã duyệt.
  it('CSV mẫu giả: đúng → reviewed, sai → đổi group, thiếu tên/ngày/nhóm → lỗi, không áp', () => {
    const [a, b, c] = items
    const other = a.group === 'Muối' ? 'Khí' : 'Muối'
    const fill = (code: string, ...f: string[]) => csv.replace(new RegExp(`^(${code},.*),,,,,$`, 'm'), `$1,${f.join(',')},`)
    let t = fill(a.code, 'đúng', '', 'GV-GIẢ', '2000-01-01')
    t = t.replace(new RegExp(`^(${b.code},.*),,,,,$`, 'm'), `$1,sai,${other},GV-GIẢ,2000-01-01,`)
    const ok = apply(items, t)
    expect(ok.errors).toEqual([]); expect(ok.applied).toBe(2)
    const A = ok.items.find((i) => i.code === a.code)!, B = ok.items.find((i) => i.code === b.code)!, C = ok.items.find((i) => i.code === c.code)!
    expect(A.groupReviewed).toBe(true); expect(A.group).toBe(a.group)
    expect(B.groupReviewed).toBe(true); expect(B.group).toBe(other); expect(B.groups).toContain(other)
    expect(C.groupReviewed).toBe(false)
    expect(items.every((i) => i.groupReviewed === false)).toBe(true) // bản gốc không bị sửa
    for (const [fields, msg] of [[['đúng', '', '', '2000-01-01'], 'gv_ten'], [['đúng', '', 'GV-GIẢ', ''], 'gv_ngay'], [['sai', '', 'GV-GIẢ', '2000-01-01'], 'gv_nhom_dung'], [['có lẽ', '', 'GV-GIẢ', '2000-01-01'], 'gv_dung_sai']] as [string[], string][]) {
      const r = apply(items, fill(a.code, ...fields))
      expect(r.errors.join()).toContain(msg)
    }
  })
  it('tiêu đề sai bị từ chối', () => {
    expect(apply(items, 'a,b\r\n1,2').errors[0]).toContain('Tiêu đề')
  })
})
