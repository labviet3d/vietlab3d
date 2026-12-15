// Chuyển từ legacy reactions.js: kim loại + acid loãng. Văn bản dùng Unicode (không HTML).
import raw from '../data/chemistry.json'
import { buildSubstancesFromRecords, MetalAcid, type MetalAcidResult, type Substance } from './substance'

export const VM = raw.VM as { dkc: number; dktc: number }
export const KINETICS = raw.kinetics as Record<string, Record<string, { kappa: number; ind?: number; coatLimit?: number }>>
const OBS = raw.obsShort as Record<string, string>
const WHY = raw.why as Record<string, string>
const WHY_SPECIAL = raw.whySpecial as Record<string, string>

const sub = buildSubstancesFromRecords(raw) // thêm kim loại/acid = thêm bản ghi vào chemistry.json
export const metals = sub.metals
export const acids = sub.acids
export const metalOrder = raw.metalOrder as string[]
export const acidOrder = raw.acidOrder as string[]

export interface Reaction extends MetalAcidResult { kin?: { kappa: number; ind?: number; coatLimit?: number }; why: string }

const cache = new Map<string, Reaction>()
export function getReaction(metalId: string, acidId: string): Reaction {
  const key = `${metalId}|${acidId}`
  let rx = cache.get(key)
  if (!rx) {
    const metal = metals[metalId], acid = acids[acidId]
    const r = MetalAcid.compute({ a: metal as Substance, b: acid as Substance })
    rx = r.occurs
      ? { ...r, kin: KINETICS[acidId][metalId], why: WHY[metalId] + (WHY_SPECIAL[key] ? ' ' + WHY_SPECIAL[key] : '') }
      : { ...r, why: WHY[metalId] }
    cache.set(key, rx)
  }
  return rx
}

export interface StoichInput { metalId: string; massG: number; acidId: string; volMl: number; conc: number; gas?: 'dkc' | 'dktc' }
export interface Stoich {
  occurs: boolean; nMetal: number; nAcid: number; vm: number; reaction: Reaction
  limiting: 'none' | 'both' | 'metal' | 'acid' // 'metal' = kim loại hết, acid dư
  xi?: number; nH2: number; vH2L: number; nSalt: number; mSalt: number; metalLeft: number; acidLeft: number; mH2?: number
}
export function stoich(p: StoichInput): Stoich {
  const metal = metals[p.metalId], acid = acids[p.acidId], rx = getReaction(p.metalId, p.acidId)
  const vm = VM[p.gas || 'dkc']
  const nM = p.massG / metal.M, nA = (p.conc * p.volMl) / 1000
  if (!rx.occurs || !rx.salt) return { occurs: false, nMetal: nM, nAcid: nA, vm, reaction: rx, nH2: 0, vH2L: 0, nSalt: 0, mSalt: 0, metalLeft: nM, acidLeft: nA, limiting: 'none' }
  const xiMetal = nM, xiAcid = (nA * acid.h) / metal.z, xi = Math.min(xiMetal, xiAcid)
  const rel = Math.abs(xiMetal - xiAcid) / Math.max(xiMetal, xiAcid, 1e-12)
  const nH2 = (xi * metal.z) / 2, nSalt = xi * rx.salt.perMetal
  return {
    occurs: true, nMetal: nM, nAcid: nA, vm, reaction: rx,
    limiting: rel < 0.02 ? 'both' : xiMetal < xiAcid ? 'metal' : 'acid',
    xi, nH2, vH2L: nH2 * vm, nSalt, mSalt: nSalt * rx.salt.M,
    metalLeft: nM - xi, acidLeft: nA - (xi * metal.z) / acid.h, mH2: 2 * nH2,
  }
}

/** [H⁺] hiệu dụng (mol/L). Acid mạnh một nấc: = C. Acid có ka2: nấc 1 hoàn toàn, nấc 2 giải bậc hai. */
export function hPlus(acidId: string, cAcid: number): number {
  if (cAcid <= 0) return 0
  const ka = acids[acidId].ka2
  if (ka === undefined) return cAcid
  const x = (-(cAcid + ka) + Math.sqrt((cAcid + ka) * (cAcid + ka) + 4 * ka * cAcid)) / 2
  return cAcid + x
}

/** Tốc độ gấp đôi khi tăng 10 °C (quy tắc gần đúng, định tính). */
export const tempFactor = (tempC: number) => Math.pow(2, (tempC - 25) / 10)

/** Số Việt: dấu phẩy thập phân, bỏ số 0 thừa. */
export function fmt(x: number, d = 2): string {
  if (!isFinite(x)) return '—'
  const p = Math.pow(10, d)
  let s = (Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p).toFixed(d)
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  if (s === '-0') s = '0'
  return s.replace('.', ',')
}

export { OBS as obsShort }
