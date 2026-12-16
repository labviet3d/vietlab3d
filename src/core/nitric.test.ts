import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import { HNO3_CASES } from '../data/experiments'
import library from '../data/library.json'
import { computeReactionCore } from './adapter'
import { computeNitric } from './nitric'
import { check, parseEq } from './library'

const base = { cHCl: 1, vHCl: 20, mZn: 1, tempC: 25 }
const lib = library as LibraryItem[]

describe('S3.7 Cu + HNO₃ (định tính, VIRTUAL_ONLY)', () => {
  it('phương trình của mô hình cân bằng nguyên tử + điện tích và khớp phương trình trong hồ sơ HH11-NS-008/009', () => {
    for (const [id, code] of [['cu-hno3-conc', 'HH11-NS-008'], ['cu-hno3-dilute', 'HH11-NS-009']] as const) {
      const eq = HNO3_CASES[id].equation.replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace('→', '->').replace(/↑/g, '')
      const r = check(parseEq(eq))
      expect(r.skipped === false && r.ok, id).toBe(true)
      // cùng chất tham gia/sản phẩm chính với hồ sơ thư viện
      const prof = lib.find((i) => i.code === code)!.eqs[0]
      const strip = (s: string) => s.replace(/\s|\d(?=[A-Z(])/g, '').replace(/[↑↓]/g, '').split('->')[0].split('+').sort().join()
      expect(strip(eq).replace(/\[.*?\]/g, '')).toBe(strip(prof).replace(/\[.*?\]/g, ''))
    }
  })
  it('hợp thức: khí chính, chất hết/dư theo hệ số', () => {
    const conc = computeNitric({ ...base, experiment: 'cu-hno3-conc' })
    const nCu = 1 / 63.546
    expect(conc.gas).toMatchObject({ formula: 'NO2', colorless: false, turnsBrownInAir: false })
    expect(conc.nH2Max).toBeCloseTo(Math.min(nCu, (14 * 0.02) / 4) * 2, 12)
    const dil = computeNitric({ ...base, experiment: 'cu-hno3-dilute' })
    expect(dil.gas).toMatchObject({ formula: 'NO', colorless: true, turnsBrownInAir: true })
    expect(dil.limiting).toBe('HNO3') // 20 mL acid loãng không đủ cho 1 g Cu (mô hình)
    expect(dil.excess.species).toBe('Cu'); expect(dil.excess.mol).toBeGreaterThan(0)
  })
  it('không có nút nồng độ/nhiệt độ: cHCl và tempC không đổi kết quả; khối lượng và thể tích bị kẹp vào khoảng dạy học', () => {
    const a = computeNitric({ ...base, experiment: 'cu-hno3-conc' }), b = computeNitric({ ...base, cHCl: 3, tempC: 80, experiment: 'cu-hno3-conc' })
    expect(b.nH2Max).toBe(a.nH2Max)
    expect(computeNitric({ ...base, mZn: 1000, vHCl: 1e6, experiment: 'cu-hno3-conc' }).nZn).toBeCloseTo(2 / 63.546, 12)
  })
  it('hiện tượng: NO2 nâu ngay; NO chỉ nâu sau khi gặp không khí; dung dịch từ không màu sang xanh lam; đơn điệu', () => {
    const conc = computeNitric({ ...base, experiment: 'cu-hno3-conc' }), dil = computeNitric({ ...base, experiment: 'cu-hno3-dilute' })
    expect(conc.progressAt(0.1).brownFrac).toBe(1)
    expect(dil.progressAt(0.5).brownFrac).toBe(0)
    expect(dil.progressAt(25).brownFrac).toBe(1)
    expect(dil.progressAt(0).solutionColor).toBe('#f2f8fb'); expect(dil.progressAt(25).solutionColor).toBe('#4aa3df')
    let prev = -1
    for (let t = 0; t <= 30; t += 1) { const v = conc.progressAt(t); expect(v.nH2).toBeGreaterThanOrEqual(prev); prev = v.nH2 }
    expect(conc.progressAt(100).nH2).toBeCloseTo(conc.nH2Max, 12)
    expect(dil.progressAt(0).phenomena).toEqual([])
    expect(dil.progressAt(25).phenomena?.join(' ')).toMatch(/hóa nâu/)
  })
  it('adapter chung điều hướng sang lõi Cu + HNO₃; HCl vẫn đi đường kim loại', () => {
    expect(computeReactionCore({ ...base, experiment: 'cu-hno3-conc' }).gas?.formula).toBe('NO2')
    expect(computeReactionCore({ ...base, metal: 'Zn' }).nH2Max).toBeGreaterThan(0)
  })
})
