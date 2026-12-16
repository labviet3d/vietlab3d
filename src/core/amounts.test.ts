import { describe, expect, it } from 'vitest'
import library from '../data/library.json'
import cfg from '../data/amounts.json'
import type { LibraryItem } from '../contract'
import { ATOMIC_MASS, adjustables, amountSupport, computeWith, molarMass } from './amounts'
import { check, parseEq } from './library'

const items = library as unknown as LibraryItem[]
const by = (c: string) => items.find((i) => i.code === c)!
const supported = items.filter((i) => amountSupport(i).supported)
const near = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol)

describe('điều chỉnh lượng chất (S3.22)', () => {
  it('khối lượng mol SGK', () => {
    expect([molarMass('CaCO3'), molarMass('HCl'), molarMass('C6H8O7'), molarMass('NaHCO3'), molarMass('CuSO4'), molarMass('Ca(OH)2')]).toEqual([100, 36.5, 192, 84, 160, 74])
    expect(Object.keys(ATOMIC_MASS)).toContain('Cl')
  })
  it('18/18 thẻ mức 1 được tính hoặc có lý do khóa; không thẻ mức ≥2 nào nằm trong cấu hình', () => {
    const l1 = items.filter((i) => i.level === 1)
    expect(l1).toHaveLength(18)
    expect(supported.map((i) => i.code).sort()).toEqual(Object.keys(cfg.cards).sort())
    expect(supported).toHaveLength(8)
    for (const i of l1.filter((x) => !amountSupport(x).supported)) expect(amountSupport(i).reason.length, i.code).toBeGreaterThan(20)
    for (const i of items.filter((x) => x.level >= 2)) { expect(adjustables(i), i.code).toBeNull(); expect(computeWith(i, {}), i.code).toBeNull(); expect(amountSupport(i).reason).toContain('SAFE_DEMO') }
    for (const c of [...Object.keys(cfg.cards), ...Object.keys(cfg.unsupported)]) expect(by(c).level, c).toBe(1)
  })
  it('phương trình của thẻ hỗ trợ cân bằng; mỗi tham số có khoảng hợp lệ và mặc định nằm trong khoảng', () => {
    for (const i of supported) {
      for (const e of i.eqs.slice(0, 2)) { const p = parseEq(e); expect(p.type).toBe('rxn'); if (p.type === 'rxn') { const k = check(p); expect(!k.skipped && k.ok, i.code).toBe(true) } }
      const ids = new Set<string>()
      for (const a of adjustables(i)!) {
        expect(ids.has(a.id), `${i.code} ${a.id}`).toBe(false); ids.add(a.id)
        expect(a.min).toBeLessThan(a.max); expect(a.step).toBeGreaterThan(0)
        expect(a.default).toBeGreaterThanOrEqual(a.min); expect(a.default).toBeLessThanOrEqual(a.max)
        expect(['g', 'mL', 'M']).toContain(a.unit)
      }
    }
  })
  it('kết quả mặc định khớp tính tay (3 thẻ)', () => {
    const a = computeWith(by('DH10-014'))! // CaCO3 2 mmol, HCl 5 mmol → CaCO3 hết, HCl dư 1 mmol, CO2 2 mmol
    expect(a.results.limiting).toBe('CaCO3'); near(a.results.extentMol, 0.002); near(a.results.excess!.mol, 0.001)
    near(a.results.gasMl!, 0.002 * 24.79 * 1000, 1e-6); near(a.visual.solidRemainingFrac, 0)
    const b = computeWith(by('DH10-005'))! // Zn 0,3/65 mol, CuSO4 2,5 mmol → CuSO4 hết, Cu 2,5 mmol = 0,16 g
    expect(b.results.limiting).toBe('CuSO4'); expect(b.results.excess!.f).toBe('Zn'); near(b.results.precipitateG!, 0.16, 1e-9)
    near(b.visual.precipitateFrac, 1); expect(b.visual.solutionColor).toBe('#d7ebf3') // hết CuSO4: màu cuối của cảnh
    const c = computeWith(by('DH12-018'))! // 4,5 mL CO2 < Ca(OH)2 0,2 mmol → kết tủa = n CO2
    near(c.results.precipitateG!, (4.5 / 1000 / 24.79) * 100, 1e-9)
  })
  it('mặc định = bỏ trống; mọi thẻ hỗ trợ cho kết quả hữu hạn, không âm', () => {
    for (const i of supported) {
      const d = Object.fromEntries(adjustables(i)!.map((a) => [a.id, a.default]))
      const x = computeWith(i, d)!, y = computeWith(i)!
      expect(x).toEqual(y); expect(x.clamped).toEqual({}); expect(x.ignored).toEqual([])
      for (const p of x.results.products) { expect(Number.isFinite(p.mol)).toBe(true); expect(p.mol).toBeGreaterThanOrEqual(0) }
      expect(x.visual.solidRemainingFrac).toBeGreaterThanOrEqual(0); expect(x.visual.solidRemainingFrac).toBeLessThanOrEqual(1)
      expect(x.visual.precipitateFrac).toBeLessThanOrEqual(1); expect(x.notes.join(' ')).toContain('CHƯA giáo viên duyệt')
    }
  })
  it('kẹp biên: dưới min, trên max, NaN/Infinity/chuỗi → mặc định; id lạ bị bỏ qua', () => {
    for (const i of supported) for (const a of adjustables(i)!) {
      const lo = computeWith(i, { [a.id]: a.min - 100 })!, atLo = computeWith(i, { [a.id]: a.min })!
      const hi = computeWith(i, { [a.id]: a.max + 100 })!, atHi = computeWith(i, { [a.id]: a.max })!
      expect(lo.values[a.id]).toBe(a.min); expect(hi.values[a.id]).toBe(a.max)
      expect(lo.results).toEqual(atLo.results); expect(hi.results).toEqual(atHi.results)
      expect(Object.keys(lo.clamped)).toEqual([a.id])
      for (const bad of [NaN, Infinity, '5' as unknown as number]) expect(computeWith(i, { [a.id]: bad })!.values[a.id]).toBe(a.default)
    }
    expect(computeWith(by('DH10-014'), { khong_co: 1 })!.ignored).toEqual(['khong_co'])
  })
  it('đơn điệu: tăng lượng chất không làm giảm sản phẩm; tăng chất dư không đổi sản phẩm', () => {
    let excessChecks = 0
    for (const i of supported.filter((x) => x.code !== 'DH12-018')) {
      const d = computeWith(i)!
      for (const a of adjustables(i)!) {
        let prev = -1
        for (let k = 0; k <= 10; k++) {
          const val = a.min + ((a.max - a.min) * k) / 10, r = computeWith(i, { [a.id]: val })!
          const tot = r.results.products.reduce((s, p) => s + p.mol, 0)
          expect(tot, `${i.code} ${a.id}`).toBeGreaterThanOrEqual(prev - 1e-12); prev = tot
        }
        const f = d.results.excess?.f // tăng chất dư đã dư: sản phẩm không đổi
        if (f && a.id.includes(f.replace(/[^A-Za-z0-9]/g, '').replace(/^C6H8O7$/, 'citric'))) {
          excessChecks++
          const up = computeWith(i, { [a.id]: a.max })!
          expect(up.results.products.map((p) => p.mol), `${i.code} ${a.id}`).toEqual(d.results.products.map((p) => p.mol))
        }
      }
    }
    expect(excessChecks).toBeGreaterThanOrEqual(4)
  })
  it('DH10-005: tăng Zn dư không đổi Cu; tăng CuSO4 tăng Cu cho đến khi Zn hết', () => {
    const cu = (o: Record<string, number>) => computeWith(by('DH10-005'), o)!.results.precipitateG!
    near(cu({ m_Zn: 1 }), cu({ m_Zn: 0.3 })); expect(cu({ C_CuSO4: 0.5, m_Zn: 0.05 })).toBeLessThan(cu({ m_Zn: 0.3 }))
    near(cu({ m_Zn: 0.05, C_CuSO4: 0.5 }), (0.05 / 65) * 64, 1e-9) // Zn hết: Cu = n(Zn)·64
  })
  it('nước vôi trong: đục tăng rồi tan khi CO2 dư (kết tủa đỉnh ở n CO2 = n Ca(OH)2, hết ở 2×)', () => {
    const p = (v: number) => computeWith(by('DH12-018'), { V_CO2: v, V_limewater: 10, C_limewater: 0.02 })!
    const n0 = 0.2e-3, mlAt = (n: number) => n * 24.79 * 1000
    near(p(mlAt(n0)).results.precipitateG!, 0.02, 1e-9) // 0,2 mmol × 100
    near(p(mlAt(n0) / 2).results.precipitateG!, 0.01, 1e-9)
    expect(p(0).results.precipitateG!).toBe(0); expect(p(12).results.precipitateG!).toBe(0) // 12 mL ≈ 0,484 mmol > 2×0,2
    const mid = p(7.5)!; near(mid.results.precipitateG!, ((n0 * 2 - 7.5 / 1000 / 24.79) * 100), 1e-9)
    expect(mid.visual.phenomena.join(' ')).toContain('CaCO₃')
    expect(p(12).visual.phenomena.join(' ')).toContain('trong suốt')
  })
  it('mô tả chất dư/hết cùng lúc khi lượng vừa đủ', () => {
    const r = computeWith(by('DH10-014'), { m_CaCO3: 0.5, V_HCl: 10, C_HCl: 1.0 })! // 5 mmol CaCO3, 10 mmol HCl
    expect(r.results.limiting).toBe('CaCO3 và HCl'); expect(r.results.excess).toBeNull()
  })
})
