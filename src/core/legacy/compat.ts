// Lớp tương thích: hình dạng CL.data / CL.reactions / CL.sim của legacy cho các module chuyển nguyên văn.
import legacyData from '../../data/legacy-data.json'
import { getReaction, stoich } from '../reactions'
import { gasMl } from '../simulation'
export { U } from './util'

export const D: any = legacyData

const coefHtml = (c: number) => (c === 1 ? '' : String(c))

/** getReaction của legacy: thêm các trường HTML (eqHtml, ionicHtml, salt.formulaHtml…) lên bản TS. */
const reactionLegacy = (metalId: string, acidId: string): any => {
  const rx: any = getReaction(metalId, acidId)
  const metal = D.metals[metalId], acid = D.acids[acidId]
  if (!rx.occurs) return { ...rx, eqHtml: `${metal.symbol} + ${acid.formulaHtml} → không xảy ra` }
  const c = rx.coef, salt = { ...D.salts[metalId][acidId], ...rx.salt }
  const k = c.metal / 1 // hệ số nhân so với tỉ lệ trên 1 mol kim loại
  return {
    ...rx, salt,
    eqHtml: `${coefHtml(c.metal)}${metal.symbol} + ${coefHtml(c.acid)}${acid.formulaHtml} → ${coefHtml(c.salt)}${salt.formulaHtml} + ${coefHtml(c.h2)}H<sub>2</sub>↑`,
    ionicHtml: `${coefHtml(c.metal)}${metal.symbol} + ${coefHtml(metal.z * k)}H<sup>+</sup> → ${coefHtml(c.metal)}${metal.symbol}<sup>${metal.z > 1 ? metal.z : ''}+</sup> + ${coefHtml(c.h2)}H<sub>2</sub>↑`,
  }
}
export const R: any = { getReaction: reactionLegacy, stoich: (p: any) => { const s: any = stoich(p); return { ...s, reaction: reactionLegacy(p.metalId, p.acidId) } } }
export const S: any = { gasMl }
