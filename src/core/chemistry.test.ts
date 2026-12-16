import { describe, expect, it } from 'vitest'
import raw from '../data/chemistry.json'
import golden from './__golden__/chemistry-golden.json'
import * as R from './reactions'
import * as S from './simulation'
import { Base, buildSubstancesFromRecords, MetalAcid, react, type Substance } from './substance'

const near = (got: number, want: number) => expect(got).toBeCloseTo(want, 9 - Math.max(0, Math.floor(Math.log10(Math.abs(want) || 1))))
const close = (got: number[], want: number[]) => got.forEach((g, i) => (Math.abs(want[i]) < 1e-12 ? expect(g).toBeCloseTo(0, 12) : expect(g / want[i]).toBeCloseTo(1, 9)))

describe('T1.5 khớp legacy', () => {
  it('getReaction: phương trình, hệ số, muối, động học (12 cặp)', () => {
    for (const g of golden.reactions) {
      const r = R.getReaction(g.m, g.a)
      expect(r.occurs, `${g.m}|${g.a}`).toBe(g.occurs)
      expect(r.eqText).toBe(g.eqText)
      expect(r.coef ?? null).toEqual(g.coef)
      expect(r.ratio ?? null).toEqual(g.ratio)
      expect(r.salt ?? null).toEqual(g.salt)
      expect(r.kin ?? null).toEqual(g.kin)
    }
  })
  it('stoich trên lưới 432 đầu vào', () => {
    expect(golden.stoich).toHaveLength(432)
    for (const [m, a, massG, volMl, conc, occurs, limiting, nums] of golden.stoich as [string, string, number, number, number, boolean, string, number[]][]) {
      const s = R.stoich({ metalId: m, massG, acidId: a, volMl, conc })
      expect(s.occurs).toBe(occurs); expect(s.limiting).toBe(limiting)
      close([s.nMetal, s.nAcid, s.nH2, s.vH2L, s.nSalt, s.mSalt, s.metalLeft, s.acidLeft], nums)
    }
  })
  it('hPlus', () => { for (const [a, c, want] of golden.hPlus as [string, number, number][]) near(R.hPlus(a, c), want) })
  it('mô phỏng chạy đến cuối trên lưới 384 đầu vào (kết thúc, số mol, cờ, số dòng hiện tượng)', () => {
    expect(golden.sim).toHaveLength(384)
    for (const [m, a, massG, volMl, conc, tempC, ended, nums, flags, nObs] of golden.sim as [string, string, number, number, number, number, string, number[], string, number][]) {
      const t = S.createTube('x'); S.setMetal(t, m); S.setAcid(t, a)
      Object.assign(t, { massG, volMl, conc, tempC })
      S.runToEnd(t, 20000)
      const tag = `${m}|${a} ${massG}g ${volMl}mL ${conc}M ${tempC}C`
      expect(t.ended, tag).toBe(ended)
      close([t.t, t.nMetal, t.nAcid, t.nH2, t.nSalt, t.maxRate, t.tGas ?? -1], nums)
      expect(JSON.stringify(Object.keys(t.flags).filter((k) => t.flags[k as keyof typeof t.flags]).sort()), tag).toBe(flags)
      expect(S.observe(t).length, tag).toBe(nObs)
    }
  })
  it('conclusion không ném lỗi và có đoạn H₂ khi phản ứng hết', () => {
    const t = S.createTube('x'); S.setMetal(t, 'Zn'); S.setAcid(t, 'HCl'); S.runToEnd(t)
    expect(S.conclusion(t).join(' ')).toMatch(/Số mol H₂/)
  })
})

describe('T1.6 chất là đối tượng, luật đa hình', () => {
  const rules = [MetalAcid]
  const without = { ...raw, metals: Object.fromEntries(Object.entries(raw.metals).filter(([k]) => k !== 'Al')), acids: Object.fromEntries(Object.entries(raw.acids).filter(([k]) => k !== 'H2SO4')) }

  it('bộ dữ liệu thiếu Al và H₂SO₄ không có chúng; thêm bản ghi dữ liệu là có phản ứng đúng, không thêm mã', () => {
    const base = buildSubstancesFromRecords(without)
    expect(base.metals.Al).toBeUndefined()
    expect(base.acids.H2SO4).toBeUndefined()
    const full = buildSubstancesFromRecords({ ...without, metals: { ...without.metals, Al: raw.metals.Al }, acids: { ...without.acids, H2SO4: raw.acids.H2SO4 } })
    const run = (m: string, a: string) => react(rules, { a: full.metals[m] as Substance, b: full.acids[a] as Substance })!.result as ReturnType<typeof MetalAcid.compute>
    const al = run('Al', 'H2SO4')
    expect(al.eqText).toBe('2Al + 3H2SO4 -> Al2(SO4)3 + 3H2')
    expect(al.salt).toEqual({ formulaText: 'Al2(SO4)3', M: 342, perMetal: 0.5 })
    expect(run('Al', 'HCl').eqText).toBe('2Al + 6HCl -> 2AlCl3 + 3H2')
    expect(run('Zn', 'H2SO4').eqText).toBe('Zn + H2SO4 -> ZnSO4 + H2')
  })
  it('luật MetalAcid trùng getReaction cho 12 cặp; Cu không phản ứng', () => {
    for (const m of R.metalOrder) for (const a of R.acidOrder) {
      const r = react(rules, { a: R.metals[m], b: R.acids[a] })!.result as ReturnType<typeof MetalAcid.compute>
      expect(r.eqText).toBe(R.getReaction(m, a).eqText)
    }
    expect(R.getReaction('Cu', 'HCl').occurs).toBe(false)
  })
  it('luật không áp dụng cho cặp khác họ', () => {
    expect(react(rules, { a: R.acids.HCl, b: R.acids.HCl })).toBeNull()
    expect(MetalAcid.applies({ a: new Base({ id: 'NaOH', formula: 'NaOH', iupacName: 'sodium hydroxide' }), b: R.acids.HCl })).toBe(false)
  })
})
