import { describe, expect, it } from 'vitest'
import { computeReaction as oldEngine } from '../engine'
import golden from './__golden__/chemistry-golden.json'
import { computeReactionCore } from './adapter'
import { createReaction } from './visual'

describe('S2.1 VisualState + progressAt', () => {
  it('cuối quá trình khớp mô phỏng legacy (lưới 384, số mol H₂ và thời gian)', () => {
    for (const [m, a, massG, volMl, conc, tempC, ended, nums] of golden.sim as [string, string, number, number, number, number, string, number[]][]) {
      const r = createReaction({ metalId: m, acidId: a, massG, volMl, conc, tempC })
      expect(r.ended, `${m}|${a}`).toBe(ended)
      expect(r.duration).toBeCloseTo(nums[0], 6)
      const end = r.progressAt(1e9)
      expect(end.finished).toBe(true)
      expect(end.nH2).toBeCloseTo(nums[3], 10)
    }
  })
  it('đơn điệu, nén thời gian chỉ đổi trục thời gian', () => {
    const base = { metalId: 'Zn', acidId: 'HCl', massG: 1, volMl: 50, conc: 1, tempC: 25 }
    const r = createReaction(base), c = createReaction(base, { targetSec: 10 })
    expect(c.timeScale).toBeGreaterThan(1); expect(c.displayDuration).toBeCloseTo(10, 6)
    let prev = -1
    for (let i = 0; i <= 50; i++) { const v = r.progressAt((r.duration * i) / 50); expect(v.nH2).toBeGreaterThanOrEqual(prev); prev = v.nH2 }
    expect(c.progressAt(10).nH2).toBeCloseTo(r.progressAt(r.duration).nH2, 12)
    expect(c.progressAt(0).solidRemainingFrac).toBe(1)
  })
  it('Cu không phản ứng; Al có thời gian cảm ứng; Ca + H₂SO₄ bị lớp muối chặn', () => {
    expect(createReaction({ metalId: 'Cu', acidId: 'HCl', massG: 1, volMl: 20, conc: 1, tempC: 25 }).progressAt(5).nH2).toBe(0)
    const al = createReaction({ metalId: 'Al', acidId: 'HCl', massG: 0.5, volMl: 20, conc: 1, tempC: 25 })
    expect(al.progressAt(5).gasMl).toBe(0); expect(al.progressAt(al.duration).gasMl).toBeGreaterThan(0)
    expect(createReaction({ metalId: 'Ca', acidId: 'H2SO4', massG: 2, volMl: 50, conc: 1, tempC: 25 }).limitedBy).toBe('coating')
  })
})

describe('adapter ↔ engine cũ (chênh lệch ghi vào báo cáo)', () => {
  it('trường cũ giữ nguyên, trường mới song song; nH2Max lệch < 1,5% (khối lượng mol nguyên vs chính xác)', () => {
    for (const metal of ['Mg', 'Zn', 'Fe', 'Cu'] as const) for (const form of ['lump', 'granule', 'powder'] as const) {
      const input = { metal, form, cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 }
      const a = oldEngine(input), b = computeReactionCore(input)
      expect(b.reacts).toBe(a.reacts); expect(b.limiting).toBe(a.limiting)
      if (a.reacts) expect(Math.abs(b.nH2Max / a.nH2Max - 1)).toBeLessThan(0.015)
      const p = b.progressAt(5)
      expect(p.znRemainingFrac).toBe((p as { solidRemainingFrac?: number }).solidRemainingFrac)
    }
  })
  it('hỗ trợ Ca/Al và H₂SO₄ qua trường acid', () => {
    const s = computeReactionCore({ metal: 'Al' as never, acid: 'H2SO4', cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 })
    expect(s.nH2Max).toBeGreaterThan(0)
  })
})
