// S2.1: VisualState + progressAt trong lõi. Lõi chạy ở thời gian mô phỏng thật; nén thời gian hoạt ảnh là tham số hiển thị (timeScale).
import { metals } from './reactions'
import { createTube, observe, setAcid, setMetal, start, step, type Tube } from './simulation'

export interface CoreInput {
  metalId: string; acidId: string
  massG: number; volMl: number; conc: number; tempC: number
  rateScale?: number // dạng mẫu (khối/hạt/bột) so với chuẩn, định tính; mặc định 1
}

export interface VisualState {
  tSim: number                 // giây mô phỏng (đã nhân timeScale)
  finished: boolean
  occurs: boolean
  solidRemainingFrac: number   // 0–1, phần kim loại còn lại
  nSolid: number; nAcid: number; nH2: number; nSalt: number // mol
  gasMl: number                // mL H₂ (25 °C, 1 bar)
  rate: number                 // mol kim loại/s, ĐỊNH TÍNH
  heat: number                 // 0–1
  solutionColor: string
  flags: Tube['flags']
  phenomena: string[]
}

export interface CoreReaction {
  input: CoreInput
  occurs: boolean
  maxRate: number                   // tốc độ lớn nhất (mol kim loại/s)
  duration: number                  // giây mô phỏng đến khi kết thúc (hoặc đến giới hạn nếu chưa xong)
  displayDuration: number           // duration / timeScale
  timeScale: number
  limitedBy: 'metal' | 'acid' | 'both' | 'none' | 'coating' // chất hết trước; 'coating' = lớp muối ít tan chặn
  ended: Tube['ended']
  progressAt(tDisplaySec: number): VisualState
}

const BASE = '#e8f4f8', GREEN = '#dcefe0', CLOUDY = '#f1f1ea'
const colorOf = (f: Tube['flags']) => (f.green ? GREEN : f.white ? CLOUDY : BASE)

/** Hệ số nén để hoạt ảnh dài `targetSec` giây; không phóng chậm lại (≥ 1). */
export const timeScaleFor = (durationSim: number, targetSec: number) => Math.max(1, durationSim / targetSec)

export function createReaction(input: CoreInput, opts: { timeScale?: number; targetSec?: number; maxSeconds?: number } = {}): CoreReaction {
  const t = createTube('core')
  setMetal(t, input.metalId); setAcid(t, input.acidId)
  Object.assign(t, { massG: input.massG, volMl: input.volMl, conc: input.conc, tempC: input.tempC, rateScale: input.rateScale ?? 1 })
  const occurs = metals[input.metalId].reactive
  // Chạy một lần, ghi mẫu mỗi bước 0,1 s (đúng bước của legacy nên số liệu khớp).
  const T: number[] = [0], NM: number[] = [], NA: number[] = [], NH: number[] = [], NS: number[] = [], RT: number[] = [], HT: number[] = []
  const flagsAt: Tube['flags'][] = []
  const push = () => { NM.push(t.nMetal); NA.push(t.nAcid); NH.push(t.nH2); NS.push(t.nSalt); RT.push(t.rate); HT.push(t.heat); flagsAt.push({ ...t.flags }) }
  const maxSeconds = opts.maxSeconds ?? 20000
  if (!start(t)) throw new Error('Đầu vào không hợp lệ (thiếu kim loại hoặc acid)')
  push()
  while (t.status === 'running' && t.t < maxSeconds) { step(t, 0.1); T.push(t.t); push() }
  const duration = t.t
  const timeScale = opts.timeScale ?? (opts.targetSec ? timeScaleFor(duration, opts.targetSec) : 1)
  const finished = t.status === 'done'
  const limitedBy: CoreReaction['limitedBy'] = !occurs ? 'none' : t.ended === 'stalled' ? 'coating' : t.ended === 'metal' || t.ended === 'acid' || t.ended === 'both' ? t.ended : 'none'
  const n0 = t.nMetal0

  const progressAt = (tDisp: number): VisualState => {
    const ts = Math.min(Math.max(tDisp, 0) * timeScale, duration)
    const i = Math.min(T.length - 1, Math.round(ts / 0.1)) // lưới 0,1 s
    const done = finished && ts >= duration
    const view: Tube = { ...t, nMetal: NM[i], nAcid: NA[i], nH2: NH[i], nSalt: NS[i], rate: RT[i], heat: HT[i], flags: flagsAt[i], status: done ? 'done' : 'running' }
    return {
      tSim: ts, finished: done, occurs,
      solidRemainingFrac: occurs ? (n0 ? NM[i] / n0 : 1) : 1,
      nSolid: NM[i], nAcid: NA[i], nH2: NH[i], nSalt: NS[i],
      gasMl: NH[i] * 24.79 * 1000, rate: RT[i], heat: HT[i],
      solutionColor: colorOf(flagsAt[i]), flags: flagsAt[i], phenomena: observe(view),
    }
  }
  return { input, occurs, maxRate: t.maxRate, duration, displayDuration: duration / timeScale, timeScale, limitedBy, ended: t.ended, progressAt }
}
