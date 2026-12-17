import { describe, expect, it } from 'vitest'
import type { AmountVisual } from '../../contract'
import type { Scene } from '../../contract'
import type { VisualState } from '../../core/visual'
import scenes from '../../data/scenes.json'
import { phaseAt } from './state'

const SC = scenes as unknown as Record<string, Scene>
const vs = (o: Partial<VisualState>): VisualState => ({ tSim: 1, finished: false, occurs: true, solidRemainingFrac: 1, nSolid: 0, nAcid: 0, nH2: 0, nSalt: 0, gasMl: 5, rate: 0, heat: 0, solutionColor: '#112233', flags: {} as VisualState['flags'], phenomena: [], ...o })
const av = (o: Partial<AmountVisual>): AmountVisual => ({ finished: true, occurs: true, solidRemainingFrac: 1, gasMl: 1, solutionColor: '#112233', precipitateFrac: 0, liquidFrac: 0, phenomena: [], ...o })

describe('phaseAt: ghi đè kịch bản bằng trạng thái lõi', () => {
  it('không có state = đúng kịch bản (stateAt)', () => {
    expect(phaseAt(SC['DH10-012'], 1 / 2, 0).sk).toBe('lump')
  })
  it('VisualState: occurs=false → giữ giai đoạn đầu, không vẽ phản ứng', () => {
    expect(phaseAt(SC['DH10-012'], 1, 0, vs({ occurs: false })).sk).toBeUndefined()
  })
  it('VisualState: màu dung dịch và lượng rắn còn lại ghi đè; gasMl=0 tắt bọt', () => {
    const s = phaseAt(SC['DH10-012'], 0.5, 0, vs({ solutionColor: '#aa0000', solidRemainingFrac: 0.5, gasMl: 0 }))
    expect(s.lq).toBe('#aa0000'); expect(s.bb).toBe(0); expect(s.sa).toBeCloseTo(0.2)
  })
  it('AmountVisual: tubes[i] ưu tiên theo ống; precipitateFrac→pa ở progress=1', () => {
    const s = phaseAt(SC['DH11-007'], 1, 2, av({ tubes: [{ label: 'a', solutionColor: '#010101' }, { label: 'b', solutionColor: '#020202' }, { label: 'c', solutionColor: '#030303' }], precipitateFrac: 0.6 }))
    expect(s.lq).toBe('#030303'); expect(s.pa).toBeCloseTo(0.6)
  })
  it('AmountVisual: ở progress=0 vẫn là giai đoạn đầu (nội suy)', () => {
    const base = phaseAt(SC['DH11-007'], 0, 0)
    expect(phaseAt(SC['DH11-007'], 0, 0, av({ precipitateFrac: 0.6 })).pa ?? 0).toBe(base.pa ?? 0)
  })
})
