import { describe, expect, it } from 'vitest'
import names from './substance-names.json'
import { apply, build, HEAD } from '../../scripts/names-sheet.cjs'

const rows = (c: string) => c.replace(/^﻿/, '').trim().split('\r\n')
// DỮ LIỆU GIẢ: "GV-GIẢ" / 2000-01-01 chỉ để thử bộ nạp; không phải giáo viên thật.
describe('phiếu duyệt tên chất', () => {
  it('mỗi công thức một dòng, không có tên người duyệt trong phiếu sinh ra', () => {
    expect(rows(build(names)).length).toBe(1 + Object.keys(names).length)
    expect(build(names)).not.toContain('GV-GIẢ')
  })
  it('đúng → reviewed; sai cần tên đúng; thiếu tên người duyệt/ngày → lỗi và không ghi', () => {
    const head = HEAD.join(',')
    const ok = apply(names, `${head}\r\nCuSO4,x,y,z,đúng,,GV-GIẢ,2000-01-01\r\n`)
    expect(ok.errors).toEqual([]); expect(ok.names.CuSO4.reviewed).toBe(true)
    expect(JSON.stringify(ok.names)).not.toContain('GV-GIẢ')
    expect(apply(names, `${head}\r\nCuSO4,x,y,z,sai,,GV-GIẢ,2000-01-01\r\n`).errors.length).toBe(1)
    expect(apply(names, `${head}\r\nCuSO4,x,y,z,đúng,,,\r\n`).errors.length).toBe(1)
    const fixed = apply(names, `${head}\r\nCuSO4,x,y,z,sai,copper(II) sulfate,GV-GIẢ,2000-01-01\r\n`)
    expect(fixed.names.CuSO4.name).toBe('copper(II) sulfate')
  })
})
