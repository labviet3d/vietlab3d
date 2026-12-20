// Ghi chú pha của cảnh (tên giai đoạn + nhãn) cho ExperimentStage; tách khỏi bộ vẽ để bộ 3D đứng một mình vẫn dùng được. Đề xuất: coder-2 nhận lại nếu muốn đặt ở chỗ khác.
import type { Scene } from '../../contract'
import scenes from '../../data/scenes.json'
import { tagsAt, vesselCount, vesselLabel } from '../scene2d'

const SCENES = scenes as unknown as Record<string, Scene>
export const STAGE_NAMES = ['Trước phản ứng', 'Trong phản ứng', 'Sau phản ứng']

/** Ghi chú pha tại `progress` (0..1); null nếu không có cảnh. */
export function notesAt(itemId: string, progress: number): { stage: number; stageName: string; tags: string[]; labels: string[] } | null {
  const sc = SCENES[itemId]
  if (!sc) return null
  const last = sc.ph.length - 1, stage = Math.min(last, Math.round(Math.min(1, Math.max(0, progress)) * last))
  return { stage, stageName: STAGE_NAMES[stage] ?? `Giai đoạn ${stage + 1}`, tags: tagsAt(sc, stage).map((t) => t.text),
    labels: Array.from({ length: vesselCount(sc) }, (_, i) => vesselLabel(sc, i)) }
}
