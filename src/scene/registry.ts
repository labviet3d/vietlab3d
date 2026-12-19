// Sổ đăng ký cảnh: mã thí nghiệm → bộ vẽ nào có. Nhẹ (không import three, không import dữ liệu cảnh) để nằm trong gói đầu.
import type { SceneComponent, SceneEntry } from './contract'
import { SCENES_3D } from './scene3d-list'

/** has2D = true với mọi thẻ có cảnh (110/110 theo scenes.json; test kiểm). has3D = mã nằm trong danh sách 3D. */
export function entryOf(itemId: string): SceneEntry {
  return { has2D: true, has3D: SCENES_3D.has(itemId) }
}

/** Nạp trễ bộ máy 3D (three nằm trong chunk riêng). Dùng: `const Scene3D = lazy(load3D)`. */
export const load3D = (): Promise<{ default: SceneComponent }> => import('./3d')

/** Nạp trễ bộ vẽ 2D (SVG + dữ liệu cảnh): `lazy(load2D)`. */
export const load2D = (): Promise<{ default: SceneComponent }> => import('./2d')
/** Nạp trễ ghi chú pha (`notesAt(itemId, progress)`): tên giai đoạn và nhãn của cảnh. */
export const loadNotes = () => import('./2d/notes')

/** Máy có dùng được 3D không (máy yếu → 2D; `?3d=1` ép bật). */
export { canUse3D, canTry3D, slowHint, logCapability } from './capability'
