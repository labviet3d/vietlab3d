// S3.7: lõi Cu + HNO₃ (đặc/loãng), VIRTUAL_ONLY. Mô hình ĐỊNH TÍNH: chỉ hiện tượng, sản phẩm, cảnh báo.
// Không nhận nồng độ/nhiệt độ từ người dùng (cHCl, tempC bị bỏ qua); hằng số nominalAcidM là nội bộ, không hiển thị.
// Không có mô phỏng legacy tương ứng (chỉ có hồ sơ HH11-NS-008/009): hồi quy so với hồ sơ chỉ ở phương trình và hiện tượng.
import type { ComputeReaction, ProgressExt, ReactionState, ReactionStateExt } from '../contract'
import { BLUE_CU2, COLORLESS_SOLUTION, CU_M, CU_RANGES, HNO3_CASES } from '../data/experiments'

const clamp = (v: number, lo: number, hi: number) => (Number.isNaN(v) ? lo : Math.min(hi, Math.max(lo, v)))
const mix = (a: string, b: string, k: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')
}

export const computeNitric: ComputeReaction = (input) => {
  const id = input.experiment === 'cu-hno3-conc' ? 'cu-hno3-conc' : 'cu-hno3-dilute' // mặc định loãng: nhẹ hơn
  const c = HNO3_CASES[id]
  const mCu = clamp(input.mZn, CU_RANGES.mCu[0], CU_RANGES.mCu[1]), vAcid = clamp(input.vHCl, CU_RANGES.vAcid[0], CU_RANGES.vAcid[1])
  const nCu = mCu / CU_M, nAcid = (c.nominalAcidM * vAcid) / 1000
  const extentCu = Math.min(nCu, nAcid / c.acidPerCu) // mol Cu phản ứng
  const acidLimited = nAcid / c.acidPerCu < nCu
  const nGas = extentCu * c.gasPerCu
  const T = c.seconds
  // Tiến độ định tính: nhanh lúc đầu rồi chậm dần, chốt đúng 1 tại T.
  const progress = (t: number) => { const x = clamp(t / T, 0, 1); return (1 - Math.exp(-3 * x)) / (1 - Math.exp(-3)) }
  const state: ReactionState & ReactionStateExt = {
    nZn: nCu, nHCl: nAcid, // tên cũ: số mol kim loại và acid ban đầu
    limiting: acidLimited ? 'HNO3' : 'Cu',
    excess: acidLimited ? { species: 'Cu', mol: nCu - extentCu } : { species: 'HNO3', mol: nAcid - extentCu * c.acidPerCu },
    nH2Max: nGas, // tên cũ: số mol khí chính của MỌI thí nghiệm
    rate: c.gas === 'NO2' ? 0.9 : 0.4, // định tính: đặc mãnh liệt hơn loãng
    solutionColor: BLUE_CU2, reacts: true,
    gas: { formula: c.gas, nMax: nGas, colorless: c.gas === 'NO', turnsBrownInAir: c.gas === 'NO' },
    equation: c.equation,
    limitedBy: acidLimited ? 'acid' : 'metal', duration: T, timeScale: 1,
    progressAt(t) {
      const p = progress(t)
      // NO2 nâu ngay từ đầu; NO chỉ hóa nâu sau khi gặp không khí ở miệng ống (trễ ~15% hoạt ảnh).
      const brownFrac = c.gas === 'NO2' ? (p > 0 ? 1 : 0) : clamp((t / T - 0.15) / 0.15, 0, 1) * (p > 0 ? 1 : 0)
      const out: ReturnType<ReactionState['progressAt']> & ProgressExt = {
        nH2: nGas * p, znRemainingFrac: (nCu - extentCu * p) / nCu, solidRemainingFrac: (nCu - extentCu * p) / nCu,
        solutionColor: mix(COLORLESS_SOLUTION, BLUE_CU2, p), brownFrac,
        phenomena: p <= 0 ? [] : [...c.phenomenaVi.slice(0, 2), ...(c.gas === 'NO' && brownFrac > 0 ? [c.phenomenaVi[2]] : []), ...(p > 0.3 ? [c.phenomenaVi[c.phenomenaVi.length - 1]] : [])],
      }
      return out
    },
  }
  return state
}
