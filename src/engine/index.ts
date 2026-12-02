import type { ComputeReaction } from '../contract'
import { FORM_FACTOR, METALS } from '../data/metals'

const steps = 128

function clamp(value: number, min: number, max: number): number {
  return Number.isNaN(value) ? min : Math.min(max, Math.max(min, value))
}

export const computeReaction: ComputeReaction = (input) => {
  const cHCl = clamp(input.cHCl, 0.1, 3)
  const vHCl = clamp(input.vHCl, 10, 100)
  const mZn = clamp(input.mZn, 0.1, 5)
  const tempC = clamp(input.tempC, 20, 80)

  const metal = METALS[input.metal ?? 'Zn']
  const nZn = mZn / metal.M
  const volume = vHCl / 1000
  const nHCl = cHCl * vHCl / 1000

  if (!metal.reactive) {
    return {
      nZn, nHCl, nH2Max: 0, rate: 0, reacts: false, limiting: 'none',
      excess: { species: metal.symbol, mol: nZn },
      solutionColor: metal.saltColor,
      progressAt: () => ({ nH2: 0, znRemainingFrac: 1 }),
    }
  }

  const extentMax = Math.min(nZn, nHCl / metal.z)
  const nH2Max = extentMax * metal.z / 2
  const demand = metal.z * nZn
  const hclBalance = nHCl - demand
  const isEqual = Math.abs(hclBalance) <= Number.EPSILON * Math.max(nHCl, demand)
  const isBalanced = Math.abs(hclBalance) <= 0.02 * Math.max(nHCl, demand)
  const limiting = isBalanced || hclBalance > 0 ? metal.symbol : 'HCl'
  const excess = limiting === 'HCl'
    ? { species: metal.symbol, mol: nZn - extentMax }
    : { species: 'HCl', mol: isBalanced ? 0 : hclBalance }

  // shortcut: đồng hồ ĐỊNH TÍNH cho hoạt ảnh, hiệu chỉnh lại khi có mô hình đã kiểm chứng.
  const surfaceFactor = FORM_FACTOR[input.form ?? 'granule'] / FORM_FACTOR.granule
  const speed = metal.kappa * surfaceFactor * 2 ** ((tempC - 25) / 10)
  const initialSpeed = speed * mZn ** (2 / 3) * cHCl
  const rate = 0.1 + 0.9 * initialSpeed / (initialSpeed + 4)

  // Tích phân d t = d ξ / r theo điểm giữa. Giữ tốc độ ở đoạn cuối 2% để chốt đuôi tiệm cận.
  const extentStep = extentMax / steps
  const times = new Float64Array(steps + 1)
  for (let i = 0; i < steps; i++) {
    const extent = Math.min(i + 0.5, steps - 2.5) * extentStep
    const remainingMass = (nZn - extent) * metal.M
    const acid = (nHCl - metal.z * extent) / volume
    times[i + 1] = times[i] + extentStep / (speed * remainingMass ** (2 / 3) * acid)
  }
  const rawDuration = times[steps]
  const duration = 2 + 17 * (rawDuration / 0.071) ** 0.75

  return {
    nZn, nHCl, limiting, excess, nH2Max, rate, reacts: true,
    solutionColor: metal.saltColor,
    progressAt(tSec) {
      if (tSec >= duration) return { nH2: nH2Max, znRemainingFrac: isEqual ? 0 : (nZn - extentMax) / nZn }

      const rawTime = clamp(tSec / duration, 0, 1) * rawDuration
      let low = 0
      let high = steps
      while (high - low > 1) {
        const mid = (low + high) >> 1
        if (times[mid] <= rawTime) low = mid
        else high = mid
      }
      const fraction = (rawTime - times[low]) / (times[high] - times[low])
      const progress = (low + fraction) / steps
      return { nH2: nH2Max * progress, znRemainingFrac: isEqual ? 1 - progress : (nZn - extentMax * progress) / nZn }
    },
  }
}
