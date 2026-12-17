import { describe, expect, it } from 'vitest'
import cfg from './amounts.json'
import library from './library.json'
import { allAdjustables } from '../core/amounts'
import { apply, build, CAP, HEAD, paramsOf } from '../../scripts/amounts-sheet.cjs'

const lines = (c: string) => c.replace(/^﻿/, '').trim().split('\r\n')
const csv = build(cfg, library)
const ROWS = lines(csv).slice(1)
const nParams = allAdjustables().reduce((s, c) => s + c.params.length, 0)
// DỮ LIỆU GIẢ: "GV-GIẢ", ngày 2000-01-01 chỉ để thử bộ nạp; không phải giáo viên thật và không có nghĩa là đã duyệt.
const TAIL = ['GV-GIẢ', '2000-01-01', ''] as const
type F = [string, string, string, string, string, string, string] // gv_dung_sai, gv_min, gv_max, gv_mac_dinh, gv_ten, gv_ngay, ghi_chu
const put = (t: string, start: string, f: F) => {
  const re = new RegExp(`^(${start}.*?),,,,,,,$`, 'm'); expect(re.test(t), start).toBe(true)
  return t.replace(re, (_m, a) => `${a},${f.join(',')}`)
}
const param = (code: string, id: string) => `tham số,${code},[^\r\n]*?,${id},`

describe('phiếu duyệt tham số lượng chất (S3.24)', () => {
  it('BOM, tiêu đề, mỗi tham số + mỗi hằng số một dòng; khớp allAdjustables của lõi', () => {
    expect(csv.charCodeAt(0)).toBe(0xfeff); expect(lines(csv)[0]).toBe(HEAD.join(','))
    expect(paramsOf(cfg).map((x) => `${x.code}|${x.p.id}`)).toEqual(allAdjustables().flatMap((c) => c.params.map((p) => `${c.code}|${p.id}`)))
    expect(nParams).toBeGreaterThanOrEqual(40)
    expect(ROWS).toHaveLength(nParams + Object.keys(cfg.constants).length)
    expect(ROWS.filter((r) => r.startsWith('tham số')).every((r) => r.includes('do coder đặt, minh họa'))).toBe(true)
    expect(ROWS.filter((r) => r.startsWith('hằng số'))).toHaveLength(6)
  })
  it('phiếu trống: không đổi gì', () => {
    const r = apply(cfg, csv)
    expect(r.errors).toEqual([]); expect(r.applied).toBe(0); expect(r.skipped).toBe(ROWS.length); expect(r.cfg).toEqual(cfg)
  })
  it('CSV mẫu giả: đúng → reviewed, sai → đổi giá trị hợp lệ, hằng số sai → đổi giá trị; bản gốc không bị sửa', () => {
    let t = put(csv, param('DH10-005', 'm_Zn'), ['đúng', '', '', '', ...TAIL])
    t = put(t, param('DH10-014', 'm_CaCO3'), ['sai', '0.1', '0.8', '0.3', ...TAIL])
    t = put(t, 'hằng số,,,Ka_CH3COOH,', ['sai', '', '', '1.75e-5', ...TAIL])
    const r = apply(cfg, t)
    expect(r.errors).toEqual([]); expect(r.applied).toBe(3)
    const z = paramsOf(r.cfg).find((x) => x.code === 'DH10-005' && x.p.id === 'm_Zn')!.p, c = paramsOf(r.cfg).find((x) => x.code === 'DH10-014' && x.p.id === 'm_CaCO3')!.p
    expect(z.reviewed).toBe(true); expect(z.min).toBe(0.05)
    expect([c.min, c.max, c.default, c.reviewed]).toEqual([0.1, 0.8, 0.3, true])
    expect(r.cfg.constants.Ka_CH3COOH.value).toBe(1.75e-5); expect(r.cfg.constants.Ka_CH3COOH.reviewed).toBe(true)
    expect(JSON.stringify(cfg)).not.toContain('"reviewed"')
    expect(JSON.stringify(r.cfg)).not.toContain('GV-GIẢ') // tên người duyệt không được lưu
  })
  it('lỗi → báo lỗi: thiếu tên/ngày, giá trị sai kiểu, "sai" không có giá trị, min>=max, vượt trần an toàn, mặc định ngoài khoảng', () => {
    const bad = (f: F, re: RegExp) => expect(apply(cfg, put(csv, param('DH10-014', 'm_CaCO3'), f)).errors.join(' ')).toMatch(re)
    bad(['đúng', '', '', '', '', '2000-01-01', ''], /gv_ten/)
    bad(['đúng', '', '', '', 'GV-GIẢ', '01/01/2000', ''], /gv_ngay/)
    bad(['có lẽ', '', '', '', ...TAIL], /đúng.*sai/)
    bad(['sai', '', '', '', ...TAIL], /ít nhất một/)
    bad(['sai', 'x', '', '', ...TAIL], /phải là số/)
    bad(['sai', '0.5', '0.5', '', ...TAIL], /min < max/)
    bad(['sai', '', '', '1.5', ...TAIL], /min < max|trong \[min, max\]/)
    bad(['sai', '', `${CAP.g + 1}`, '', ...TAIL], /trần an toàn/)
    bad(['sai', '-1', '', '', ...TAIL], /trần an toàn/)
    expect(apply(cfg, 'a,b\r\n1,2').errors[0]).toContain('Tiêu đề')
  })
  it('hằng số sai phải kèm giá trị đúng khác 0', () => {
    expect(apply(cfg, put(csv, 'hằng số,,,E0_Zn,', ['sai', '', '', '', ...TAIL])).errors.join(' ')).toContain('gv_mac_dinh')
  })
})
