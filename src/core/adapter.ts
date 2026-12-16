// S2.1 adapter: ReactionInput (contract cũ) → lõi chuẩn D7. Coder-2 có thể thay computeReaction của src/engine bằng hàm này.
import type { ComputeReaction, ProgressExt, ReactionStateExt } from '../contract'
import { FORM_FACTOR } from '../data/metals'
import { computeNitric } from './nitric'
import { createReaction } from './visual'

const clamp = (v: number, lo: number, hi: number) => (Number.isNaN(v) ? lo : Math.min(hi, Math.max(lo, v)))
const TARGET_SEC = 18.6 // nén hoạt ảnh (lớp hiển thị); khớp thời gian mặc định của cảnh cũ

export const computeReactionCore: ComputeReaction = (input) => {
  if (input.experiment && input.experiment !== 'metal-hcl') return computeNitric(input) // Cu + HNO₃ (VIRTUAL_ONLY)
  const metalId = input.metal ?? 'Zn'
  const acidId = input.acid ?? 'HCl'
  const ci = {
    metalId, acidId, massG: clamp(input.mZn, 0.1, 5), volMl: clamp(input.vHCl, 10, 100), conc: clamp(input.cHCl, 0.1, 3), tempC: clamp(input.tempC, 20, 80),
    rateScale: FORM_FACTOR[input.form ?? 'granule'] / FORM_FACTOR.granule,
  }
  const r = createReaction(ci, { targetSec: TARGET_SEC })
  const end = r.progressAt(Infinity), start = r.progressAt(0)
  const acidFormula = acidId === 'HCl' ? 'HCl' : 'H2SO4'
  const state: ReturnType<ComputeReaction> & ReactionStateExt = {
    nZn: start.nSolid, nHCl: start.nAcid,
    // limiting = chất hết trước; excess = chất còn lại. Lớp muối chặn (Ca + H₂SO₄): kim loại còn dư.
    limiting: !r.occurs ? 'none' : r.limitedBy === 'acid' ? acidFormula : metalId,
    excess: r.limitedBy === 'acid' || r.limitedBy === 'coating' ? { species: metalId, mol: end.nSolid } : { species: acidFormula, mol: end.nAcid },
    nH2Max: end.nH2,
    // shortcut: rate 0–1 chỉ để chọn mật độ bọt; ngưỡng 5e-4 mol/s chọn tay, hiệu chỉnh khi có mô hình kiểm chứng.
    rate: r.occurs ? Math.max(0.1, r.maxRate / (r.maxRate + 5e-4)) : 0,
    solutionColor: end.solutionColor, reacts: r.occurs, limitedBy: r.limitedBy, duration: r.duration, timeScale: r.timeScale,
    progressAt(t) {
      const v = r.progressAt(t)
      const out: ReturnType<ReturnType<ComputeReaction>['progressAt']> & ProgressExt = {
        nH2: v.nH2, znRemainingFrac: v.solidRemainingFrac, solutionColor: v.solutionColor,
        solidRemainingFrac: v.solidRemainingFrac, gasMl: v.gasMl, rate: v.rate, heat: v.heat, phenomena: v.phenomena,
      }
      return out
    },
  }
  return state
}
