// Chuyển từ legacy simulation.js: trạng thái ống nghiệm và động học (thuần dữ liệu). Tốc độ là ĐỊNH TÍNH.
import { acids, fmt, getReaction, hPlus, metals, stoich, tempFactor, VM } from './reactions'

export const MAX_VOLUME_ML = 25 // sức chứa vẽ của ống nghiệm

export type TubeStatus = 'empty' | 'loaded' | 'ready' | 'running' | 'paused' | 'done'
export type TubeEnd = 'metal' | 'acid' | 'both' | 'stalled' | 'no-reaction'
export interface Tube {
  id: string; metalId: string | null; massG: number; acidId: string | null; volMl: number; conc: number; tempC: number
  status: TubeStatus; ended: TubeEnd | null
  t: number; nMetal0: number; nMetal: number; nAcid0: number; nAcid: number; nH2: number; nSalt: number
  induction: number; rate: number; maxRate: number; heat: number
  flags: Partial<Record<'induction' | 'gas' | 'dissolve' | 'warm' | 'green' | 'white' | 'stalled', boolean>>
  tGas: number | null
  rateScale: number // hệ số bề mặt/dạng mẫu nhân vào tốc độ (mặc định 1; ngoài mô hình legacy)
}
export type TubeParam = 'massG' | 'volMl' | 'conc' | 'tempC'

export function createTube(id: string): Tube {
  return {
    id, metalId: null, massG: 0.5, acidId: null, volMl: 10, conc: 1.0, tempC: 25, status: 'empty', ended: null,
    t: 0, nMetal0: 0, nMetal: 0, nAcid0: 0, nAcid: 0, nH2: 0, nSalt: 0, induction: 0, rate: 0, maxRate: 0, heat: 0, flags: {}, tGas: null, rateScale: 1,
  }
}

function refreshStatus(t: Tube) {
  if (t.status === 'running' || t.status === 'done' || t.status === 'paused') return
  t.status = t.metalId && t.acidId ? 'ready' : t.metalId || t.acidId ? 'loaded' : 'empty'
}
export const canEdit = (t: Tube) => t.status === 'empty' || t.status === 'loaded' || t.status === 'ready'

export function setMetal(t: Tube, metalId: string): boolean { if (!canEdit(t)) return false; t.metalId = metalId; refreshStatus(t); return true }
export function setAcid(t: Tube, acidId: string): boolean { if (!canEdit(t)) return false; t.acidId = acidId; refreshStatus(t); return true }
export function setParam(t: Tube, key: TubeParam, val: number): boolean { if (!canEdit(t)) return false; t[key] = val; return true }

export function clear(t: Tube) { Object.assign(t, createTube(t.id)) }

/** Về trạng thái "sẵn sàng": giữ hóa chất và thông số, xóa tiến trình. */
export function reset(t: Tube) {
  if (!t.metalId && !t.acidId) return clear(t)
  const { metalId, acidId, massG, volMl, conc, tempC, rateScale } = t
  clear(t)
  Object.assign(t, { metalId, acidId, massG, volMl, conc, tempC, rateScale })
  refreshStatus(t)
}

export function start(t: Tube): boolean {
  if (t.status !== 'ready') return false
  const metal = metals[t.metalId!], rx = getReaction(t.metalId!, t.acidId!)
  t.nMetal0 = t.nMetal = t.massG / metal.M
  t.nAcid0 = t.nAcid = (t.conc * t.volMl) / 1000
  Object.assign(t, { nH2: 0, nSalt: 0, t: 0, rate: 0, maxRate: 0, heat: 0, ended: null, flags: {}, tGas: null })
  t.induction = rx.occurs && rx.kin?.ind ? rx.kin.ind : 0
  if (t.induction) t.flags.induction = true
  t.status = 'running'
  return true
}
export function pause(t: Tube) { if (t.status === 'running') t.status = 'paused' }
export function resume(t: Tube) { if (t.status === 'paused') t.status = 'running' }

function finish(t: Tube, why: TubeEnd) { t.status = 'done'; t.ended = why; t.rate = 0 }

/** Một bước dt giây mô phỏng. */
export function step(t: Tube, dt: number) {
  if (t.status !== 'running') return
  const rx = getReaction(t.metalId!, t.acidId!)
  t.t += dt
  if (!rx.occurs || !rx.kin || !rx.salt) { if (t.t >= 20) finish(t, 'no-reaction'); return }
  const metal = metals[t.metalId!], acid = acids[t.acidId!]
  const tf = tempFactor(t.tempC), vL = t.volMl / 1000
  const hp = hPlus(t.acidId!, t.nAcid / vL)

  if (t.induction > 0) { // lớp oxide (Al): acid hòa tan Al₂O₃ trước, chưa có khí
    t.induction -= dt * hp * tf
    t.rate = 0
    t.heat -= t.heat * Math.min(1, dt / 4)
    if (t.induction <= 0) { t.induction = 0; t.flags.induction = false }
    return
  }

  const kin = rx.kin
  const fReacted = (t.nMetal0 - t.nMetal) / t.nMetal0
  const coat = kin.coatLimit ? Math.max(0, 1 - fReacted / kin.coatLimit) : 1
  const surf = Math.pow(Math.max(t.nMetal * metal.M, 0.02), 2 / 3) // diện tích bề mặt tương đối ~ m^(2/3)
  const r = kin.kappa * surf * hp * tf * coat * t.rateScale // mol kim loại/s

  let dn = Math.min(r * dt, t.nMetal, (t.nAcid * acid.h) / metal.z)
  const dnPhys = dn // lượng theo động học, dùng cho tốc độ hiển thị
  // Acid gần hết: hoàn tất phần còn lại (không tính vào tốc độ hiển thị, tránh đỉnh giả).
  if (t.nAcid / t.nAcid0 < 0.03 && coat > 0.03) dn = Math.min(t.nMetal, (t.nAcid * acid.h) / metal.z)

  t.nMetal -= dn
  t.nAcid -= (dn * metal.z) / acid.h
  t.nH2 += (dn * metal.z) / 2
  t.nSalt += dn * rx.salt.perMetal
  t.rate = dt > 0 ? dnPhys / dt : 0
  if (t.rate > t.maxRate) t.maxRate = t.rate

  if (t.rate > 2e-6) { t.flags.gas = true; if (t.tGas === null) t.tGas = t.t }
  if ((t.nMetal0 - t.nMetal) / t.nMetal0 > 0.02) t.flags.dissolve = true
  t.heat += (Math.min(1, t.rate / 0.0015) - t.heat) * Math.min(1, dt / 3)
  if (t.heat > 0.12) t.flags.warm = true
  if (t.metalId === 'Fe' && t.nSalt / vL > 0.01) t.flags.green = true
  if (t.metalId === 'Ca' && t.acidId === 'H2SO4' && (t.nMetal0 - t.nMetal) / t.nMetal0 > 0.05) t.flags.white = true

  const metalGone = t.nMetal <= 1e-9 * Math.max(1, t.nMetal0) + 1e-12
  const acidGone = t.nAcid <= 1e-9 + 1e-6 * t.nAcid0
  if (metalGone && acidGone) { t.nMetal = 0; finish(t, 'both') }
  else if (metalGone) { t.nMetal = 0; finish(t, 'metal') }
  else if (acidGone) { t.nAcid = Math.max(0, t.nAcid); finish(t, 'acid') }
  else if (kin.coatLimit && coat < 0.03) { t.flags.stalled = true; finish(t, 'stalled') }
}

/** Chạy đến khi kết thúc (kiểm thử, chấm nhiệm vụ). */
export function runToEnd(t: Tube, maxSeconds = 100000): Tube {
  if (t.status === 'ready') start(t)
  let n = 0
  while (t.status === 'running' && t.t < maxSeconds && n++ < 2000000) step(t, 0.1)
  return t
}

export const gasMl = (t: Tube) => t.nH2 * VM.dkc * 1000
export const progress = (t: Tube) => (t.nMetal0 ? Math.max(0, Math.min(1, (t.nMetal0 - t.nMetal) / t.nMetal0)) : 0)

/** Hiện tượng quan sát (Unicode) từ cờ trạng thái. */
export function observe(t: Tube): string[] {
  const out: string[] = []
  if (!t.metalId || !t.acidId || t.status === 'ready') return out
  const rx = getReaction(t.metalId, t.acidId), f = t.flags
  if (!rx.occurs) return ['Không có bọt khí thoát ra.', 'Mẫu Cu không tan, vẫn giữ màu đỏ nâu.', 'Dung dịch vẫn trong suốt, không màu.']
  if (f.induction) out.push('Chưa thấy bọt khí: lớp Al₂O₃ bảo vệ bề mặt đang bị acid hòa tan trước.')
  if (f.gas) out.push(`Có bọt khí không màu (H₂) ${t.maxRate > 4e-4 ? 'rất nhiều, thoát mạnh' : t.maxRate > 1e-4 ? 'thoát đều' : 'nhỏ, thoát chậm'}.`)
  if (f.dissolve) out.push('Kim loại tan dần.')
  if (f.warm) out.push('Ống nghiệm nóng lên (phản ứng tỏa nhiệt).')
  if (f.green) out.push('Dung dịch chuyển dần sang màu lục nhạt (ion Fe²⁺).')
  if (f.white) out.push('Xuất hiện chất rắn màu trắng (CaSO₄ ít tan) bám quanh mẫu Ca, dung dịch hơi đục.')
  if (f.stalled) out.push('Phản ứng chậm dần rồi dừng sớm dù Ca chưa tan hết: lớp CaSO₄ ngăn acid tiếp xúc với kim loại.')
  if (t.status === 'done') {
    if (t.ended === 'acid') out.push('Bọt khí ngừng vì acid đã hết, kim loại còn dư.')
    else if (t.ended === 'metal') out.push('Kim loại tan hết, bọt khí ngừng; còn acid dư trong dung dịch.')
    else if (t.ended === 'both') out.push('Kim loại tan hết và acid cũng vừa hết; bọt khí ngừng.')
  }
  return out
}

/** Nhận xét sau khi kết thúc. */
export function conclusion(t: Tube): string[] {
  if (!t.metalId || !t.acidId) return []
  const rx = getReaction(t.metalId, t.acidId), metal = metals[t.metalId], acid = acids[t.acidId]
  if (!rx.occurs) return [`Kết luận: ${metal.formula} không phản ứng với ${acid.formula} loãng (${metal.formula} đứng sau H).`, 'Muốn điều chế H₂ từ acid loãng cần dùng kim loại đứng trước H.']
  const st = stoich({ metalId: t.metalId, massG: t.massG, acidId: t.acidId, volMl: t.volMl, conc: t.conc })
  if (t.ended === 'stalled') {
    return [`Kết luận: phản ứng bị cản trở bởi lớp CaSO₄ ít tan nên chỉ khoảng ${fmt(100 * (1 - t.nMetal / t.nMetal0), 0)}% lượng Ca đã tan trong thời gian mô phỏng; “khả năng phản ứng” khác với “tốc độ phản ứng”.`,
      'Nếu coi phản ứng xảy ra hoàn toàn (bài toán lí thuyết), kim loại dư/acid dư được tính theo PTHH ở trên.']
  }
  const lines: string[] = []
  if (st.limiting === 'metal') lines.push(`Kim loại hết, acid còn dư ${fmt(st.acidLeft, 4)} mol.`)
  else if (st.limiting === 'acid') lines.push(`Acid hết, kim loại còn dư ${fmt(st.metalLeft, 4)} mol (${fmt(st.metalLeft * metal.M, 3)} g).`)
  else lines.push('Kim loại và acid phản ứng vừa đủ (theo sai số cho phép).')
  lines.push(`Số mol H₂ = ${fmt(t.nH2, 4)} mol → V = ${fmt(t.nH2 * VM.dkc * 1000, 1)} mL (25 °C, 1 bar).`)
  return lines
}
