import { describe, expect, it } from 'vitest'
import { computeReaction } from './index'
import type { ReactionInput } from '../contract'

const input = { cHCl: 1, vHCl: 20, mZn: 1, tempC: 25 }
const defaults = { ...input, vHCl: 50 }

function completionTime(input: ReactionInput) {
  const state = computeReaction(input)
  let low = 0
  let high = 1e6
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2
    if (state.progressAt(mid).nH2 < state.nH2Max) low = mid
    else high = mid
  }
  return high
}

describe('computeReaction', () => {
  it('tính lượng Zn dư khi HCl hết', () => {
    const state = computeReaction(input)
    expect(state.nZn).toBeCloseTo(1 / 65.38, 12)
    expect(state.nHCl).toBe(0.02)
    expect(state.limiting).toBe('HCl')
    expect(state.excess.species).toBe('Zn')
    expect(state.excess.mol).toBeCloseTo(1 / 65.38 - 0.01, 12)
    expect(state.nH2Max).toBe(0.01)
    expect(state.progressAt(1e6).znRemainingFrac).toBeCloseTo(state.excess.mol / state.nZn, 12)
  })

  it('tính lượng HCl dư khi Zn hết', () => {
    const state = computeReaction({ ...input, vHCl: 50 })
    expect(state.limiting).toBe('Zn')
    expect(state.excess.species).toBe('HCl')
    expect(state.excess.mol).toBeCloseTo(0.05 - 2 / 65.38, 12)
    expect(state.nH2Max).toBeCloseTo(1 / 65.38, 12)
    expect(state.progressAt(1e6).znRemainingFrac).toBe(0)
  })

  it('trả lượng dư bằng 0 khi hai chất vừa đủ', () => {
    const state = computeReaction({ ...input, mZn: 0.6538 })
    expect(state.limiting).toBe('Zn')
    expect(state.excess).toEqual({ species: 'HCl', mol: 0 })
    expect(state.nH2Max).toBeCloseTo(0.01, 12)
    expect(state.progressAt(1e6).znRemainingFrac).toBe(0)
  })

  it('tăng tốc độ và lượng H₂ tại cùng thời điểm khi nhiệt độ tăng', () => {
    const cool = computeReaction(input)
    const warm = computeReaction({ ...input, tempC: 35 })
    expect(warm.rate).toBeGreaterThan(cool.rate)
    expect(warm.progressAt(1).nH2).toBeGreaterThan(cool.progressAt(1).nH2)
  })

  it('chặn cả bốn đầu vào ở biên dưới và biên trên', () => {
    const below = computeReaction({ cHCl: 0, vHCl: 0, mZn: 0, tempC: 0 })
    const above = computeReaction({ cHCl: 4, vHCl: 120, mZn: 6, tempC: 90 })
    expect(below.nZn).toBe(0.1 / 65.38)
    expect(below.nHCl).toBe(0.001)
    expect(below.rate).toBe(computeReaction({ cHCl: 0.1, vHCl: 10, mZn: 0.1, tempC: 20 }).rate)
    expect(above.nZn).toBe(5 / 65.38)
    expect(above.nHCl).toBe(0.3)
    expect(above.rate).toBe(computeReaction({ cHCl: 3, vHCl: 100, mZn: 5, tempC: 80 }).rate)
  })

  it('tăng H₂ và giảm phần Zn còn lại cho đến khi phản ứng kết thúc', () => {
    const state = computeReaction(input)
    const initial = state.progressAt(0)
    expect(initial).toEqual({ nH2: 0, znRemainingFrac: 1 })
    expect(state.progressAt(-1)).toEqual(initial)
    let previous = initial
    for (const time of [1, 10, 60, 1e6, 2e6]) {
      const current = state.progressAt(time)
      expect(current.nH2).toBeGreaterThanOrEqual(previous.nH2)
      expect(current.nH2).toBeLessThanOrEqual(state.nH2Max)
      expect(current.znRemainingFrac).toBeLessThanOrEqual(previous.znRemainingFrac)
      previous = current
    }
    expect(previous.nH2).toBe(state.nH2Max)
  })
})

describe('bất biến của engine', () => {
  it.each([10, 20, 50, 100])('bảo toàn mol và tiến trình với vHCl = %i', (vHCl) => {
    const state = computeReaction({ ...input, vHCl })
    const { nZn, nHCl, nH2Max, excess } = state
    const expectedMax = Math.min(nZn, nHCl / 2)
    const zincExcess = nZn > nHCl / 2

    expect(nH2Max).toBe(expectedMax)
    expect(excess.species).toBe(zincExcess ? 'Zn' : 'HCl')
    expect(excess.mol).toBeCloseTo(zincExcess ? nZn - expectedMax : nHCl - 2 * expectedMax, 12)
    expect(state.progressAt(0).nH2).toBe(0)
    expect(state.progressAt(1e6).nH2).toBe(nH2Max)
  })

  it.each([
    ['mặc định', 1, 25, 18, 22],
    ['nồng độ và nhiệt độ cao', 3, 80, 2, 3],
    ['nồng độ và nhiệt độ thấp', 0.1, 20, 30, 45],
  ] as const)('hoàn thành trong khoảng yêu cầu ở mức %s', (_, cHCl, tempC, earliest, latest) => {
    const state = computeReaction({ ...input, vHCl: 50, cHCl, tempC })
    expect(state.progressAt(earliest).nH2).toBeLessThan(state.nH2Max)
    expect(state.progressAt(latest).nH2).toBe(state.nH2Max)
  })

  it('giữ rate trong [0.1, 1] và tăng theo từng biến trên lưới thanh trượt', () => {
    for (let concentrationStep = 1; concentrationStep <= 30; concentrationStep++) {
      const cHCl = concentrationStep / 10
      for (let tempC = 20; tempC <= 80; tempC++) {
        const { rate } = computeReaction({ ...input, cHCl, tempC })
        expect(rate).toBeGreaterThanOrEqual(0.1)
        expect(rate).toBeLessThanOrEqual(1)
        if (concentrationStep < 30) {
          expect(computeReaction({ ...input, cHCl: (concentrationStep + 1) / 10, tempC }).rate).toBeGreaterThan(rate)
        }
        if (tempC < 80) {
          expect(computeReaction({ ...input, cHCl, tempC: tempC + 1 }).rate).toBeGreaterThan(rate)
        }
      }
    }
  })

  it.each([
    ['cHCl', 0.1, 3],
    ['vHCl', 10, 100],
    ['mZn', 0.1, 5],
    ['tempC', 20, 80],
  ] as const)('đưa giá trị không hữu hạn của %s về biên', (field, min, max) => {
    for (const [value, bound] of [[NaN, min], [-Infinity, min], [Infinity, max]]) {
      const { progressAt, ...state } = computeReaction({ ...input, [field]: value })
      const { progressAt: expectedProgressAt, ...expected } = computeReaction({ ...input, [field]: bound })

      expect(state).toEqual(expected)
      expect(progressAt(1)).toEqual(expectedProgressAt(1))
    }
  })
})


describe('kim loại và động học', () => {
  it.each([['Mg', 24.305], ['Zn', 65.38], ['Fe', 55.845]] as const)(
    'cân bằng mol và hai nhánh chất dư cho %s', (metal, mass) => {
      const acidLimited = computeReaction({ ...input, metal })
      const metalLimited = computeReaction({ ...input, metal, cHCl: 3, vHCl: 100 })

      expect(acidLimited.limiting).toBe('HCl')
      expect(acidLimited.nH2Max).toBe(0.01)
      expect(acidLimited.excess.species).toBe(metal)
      expect(acidLimited.excess.mol).toBeCloseTo(1 / mass - 0.01, 12)
      expect(metalLimited.limiting).toBe(metal)
      expect(metalLimited.nH2Max).toBeCloseTo(1 / mass, 12)
      expect(metalLimited.excess.species).toBe('HCl')
      expect(metalLimited.excess.mol).toBeCloseTo(0.3 - 2 / mass, 12)
    },
  )

  it('áp dụng quy ước vừa đủ trong 2% và vẫn bảo toàn mol', () => {
    const state = computeReaction({ ...input, mZn: 0.66 })
    expect(state.limiting).toBe('Zn')
    expect(state.excess).toEqual({ species: 'HCl', mol: 0 })
    expect(state.nH2Max).toBe(0.01)
    expect(state.progressAt(1e6).znRemainingFrac).toBeGreaterThan(0)
  })

  it('Cu giữ nguyên kim loại và không sinh H₂', () => {
    const state = computeReaction({ ...defaults, metal: 'Cu' })
    expect(state).toMatchObject({
      reacts: false, rate: 0, nH2Max: 0, limiting: 'none',
      excess: { species: 'Cu', mol: 1 / 63.546 }, solutionColor: '#f2f8fb',
    })
    expect(state.progressAt(1e6)).toEqual({ nH2: 0, znRemainingFrac: 1 })
  })

  it('mặc định Mg hoàn thành trước Zn, Fe muộn hơn và trong 60 giây', () => {
    const mg = completionTime({ ...defaults, metal: 'Mg' })
    const zn = completionTime(defaults)
    const fe = completionTime({ ...defaults, metal: 'Fe' })
    expect(mg).toBeLessThan(zn)
    expect(zn).toBeLessThan(fe)
    expect(fe).toBeLessThanOrEqual(60)
  })

  it('tăng nồng độ hoặc nhiệt độ làm nhanh hơn ở mốc mặc định', () => {
    const zn = completionTime(defaults)
    expect(completionTime({ ...defaults, cHCl: 2 })).toBeLessThan(zn)
    expect(completionTime({ ...defaults, tempC: 35 })).toBeLessThan(zn)
  })

  it('sinh ít H₂ hơn ở khoảng thời gian sau khi chất phản ứng đã giảm', () => {
    const state = computeReaction(defaults)
    const early = state.progressAt(1).nH2
    const late = state.progressAt(6).nH2 - state.progressAt(5).nH2
    expect(late).toBeGreaterThan(0)
    expect(late).toBeLessThan(early)
  })
})

describe('diện tích bề mặt', () => {
  it.each(['Mg', 'Zn', 'Fe'] as const)('%s phản ứng nhanh hơn khi dạng kim loại mịn hơn', (metal) => {
    const input = { ...defaults, metal }
    const powder = completionTime({ ...input, form: 'powder' })
    const granule = completionTime({ ...input, form: 'granule' })
    const lump = completionTime({ ...input, form: 'lump' })

    expect(powder).toBeLessThan(granule)
    expect(granule).toBeLessThan(lump)
    const expected = computeReaction(input).nH2Max
    for (const form of ['powder', 'granule', 'lump'] as const) {
      expect(computeReaction({ ...input, form }).progressAt(1e6).nH2).toBe(expected)
    }
  })

  it('giữ miếng Zn mặc định trong 60 giây và bột ở biên nhanh ít nhất 2 giây', () => {
    expect(completionTime({ ...defaults, form: 'lump' })).toBeLessThanOrEqual(60)
    for (const metal of ['Mg', 'Zn', 'Fe'] as const) {
      expect(completionTime({ ...defaults, metal, form: 'powder', cHCl: 3, tempC: 80 }))
        .toBeGreaterThanOrEqual(2)
    }
  })

  it.each(['powder', 'granule', 'lump'] as const)('Cu dạng %s giữ nguyên', (form) => {
    const state = computeReaction({ ...defaults, metal: 'Cu', form })
    expect(state).toMatchObject({ reacts: false, rate: 0, nH2Max: 0, limiting: 'none' })
    expect(state.progressAt(1e6)).toEqual({ nH2: 0, znRemainingFrac: 1 })
  })
})
