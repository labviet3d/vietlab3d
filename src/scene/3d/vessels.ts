import { Vector2 } from 'three'
import { glassProfile } from '../index'

const beakerProfile = [[0, 0.06], [0.45, 0.07], [0.54, 0.14], [0.56, 0.24], [0.56, 1.5], [0.61, 1.56], [0.52, 1.56], [0.5, 1.5], [0.5, 0.26], [0.43, 0.17], [0, 0.13]].map(([r, y]) => new Vector2(r, y))
/** Hình học từng kiểu bình: đáy trong, chiều cao trong, bán kính trong, bán kính khối kết tủa. */
export const SPEC = {
  tube: { profile: glassProfile, B: 0.15, IN: 2.47, R: 0.31, PR: 0.27 },
  beaker: { profile: beakerProfile, B: 0.15, IN: 1.35, R: 0.5, PR: 0.46 },
}
