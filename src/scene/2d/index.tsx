// Bộ vẽ 2D theo hợp đồng SceneComponent (src/scene/contract.ts). Vẽ canvas từ kịch bản cảnh + ghi đè của lõi (phaseAt); không tự tính hóa học.
// Đứng cạnh bộ 3D: cùng props. Giao diện (ExperimentStage) tải trễ qua registry.load2D.
import { useEffect, useRef } from 'react'
import type { Scene } from '../../contract'
import scenes from '../../data/scenes.json'
import type { SceneProps } from '../contract'
import { phaseAt } from '../3d/state'
import { drawSceneWith, H, W } from '../scene2d-draw'
import { tagsAt, vesselCount, vesselLabel } from '../scene2d'

const SCENES = scenes as unknown as Record<string, Scene>
export const STAGE_NAMES = ['Trước phản ứng', 'Trong phản ứng', 'Sau phản ứng']

/** Ghi chú pha tại `progress` (0..1): tên giai đoạn và các nhãn của cảnh; null nếu không có cảnh. */
export function notesAt(itemId: string, progress: number): { stage: number; stageName: string; tags: string[]; labels: string[] } | null {
  const sc = SCENES[itemId]
  if (!sc) return null
  const last = sc.ph.length - 1, stage = Math.min(last, Math.round(Math.min(1, Math.max(0, progress)) * last))
  return { stage, stageName: STAGE_NAMES[stage] ?? `Giai đoạn ${stage + 1}`, tags: tagsAt(sc, stage).map((t) => t.text),
    labels: Array.from({ length: vesselCount(sc) }, (_, i) => vesselLabel(sc, i)) }
}

export default function Scene2DCanvas({ itemId, state, progress, size, reducedMotion, onReady }: SceneProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const scene = SCENES[itemId]
  const info = notesAt(itemId, progress)
  useEffect(() => {
    if (!scene) return
    let raf = 0, started = performance.now(), first = true
    const draw = (now: number) => {
      const c = ref.current?.getContext('2d')
      if (c) drawSceneWith(c, scene, (i) => phaseAt(scene, progress, i, state), reducedMotion ? 0 : (now - started) / 1000)
      if (first) { first = false; onReady?.() }
      if (!reducedMotion) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [scene, progress, state, reducedMotion, onReady])
  if (!scene) return <p className="soon" role="status">Thí nghiệm này chưa có cảnh mô phỏng.</p>
  return <canvas ref={ref} width={W} height={H} className="scene2d-canvas" style={{ width: '100%', maxWidth: size.width || undefined, height: 'auto', aspectRatio: `${W} / ${H}` }}
    role="img" aria-label={`${info!.labels.join('; ')} — ${info!.stageName}`} />
}
