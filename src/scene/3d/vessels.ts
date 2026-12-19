import { Vector2 } from 'three'
import { glassProfile } from '../index'

const beakerProfile = [[0, 0.06], [0.45, 0.07], [0.54, 0.14], [0.56, 0.24], [0.56, 1.5], [0.61, 1.56], [0.52, 1.56], [0.5, 1.5], [0.5, 0.26], [0.43, 0.17], [0, 0.13]].map(([r, y]) => new Vector2(r, y))
// Lọ khí: trụ rộng, thành thẳng, đáy phẳng (3D-6 thêm hình; cảnh dùng lọ bật ở 3D-7). Bình tam giác: thân loe, cổ hẹp (bán kính TRONG ở mức chất lỏng thường gặp ≈0,52; xấp xỉ trụ).
const jarProfile = [[0, 0.06], [0.58, 0.07], [0.66, 0.14], [0.68, 0.24], [0.68, 2.0], [0.72, 2.06], [0.62, 2.06], [0.6, 2.0], [0.6, 0.26], [0.52, 0.17], [0, 0.13]].map(([r, y]) => new Vector2(r, y))
const flaskProfile = [[0, 0.06], [0.58, 0.07], [0.68, 0.14], [0.7, 0.24], [0.5, 1.1], [0.26, 1.6], [0.26, 2.0], [0.31, 2.05], [0.2, 2.05], [0.2, 1.98], [0.2, 1.6], [0.42, 1.1], [0.6, 0.26], [0.52, 0.17], [0, 0.13]].map(([r, y]) => new Vector2(r, y))
/** Hình học từng kiểu bình: đáy trong, chiều cao trong, bán kính trong, bán kính khối kết tủa. */
export const SPEC = {
  tube: { profile: glassProfile, B: 0.15, IN: 2.47, R: 0.31, PR: 0.27 },
  beaker: { profile: beakerProfile, B: 0.15, IN: 1.35, R: 0.5, PR: 0.46 },
  jar: { profile: jarProfile, B: 0.15, IN: 1.85, R: 0.6, PR: 0.56 },
  flask: { profile: flaskProfile, B: 0.15, IN: 1.85, R: 0.52, PR: 0.5 }, // shortcut: lỏng vẽ dạng trụ R=0,52, đủ đến mức 1/2 bình; vẽ chính xác theo chiều cao ở 3D-7
}

export type K3 = keyof typeof SPEC // tube | beaker | jar | flask
