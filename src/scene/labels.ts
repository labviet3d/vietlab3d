// Nhãn dùng chung 2D và 3D: một nguồn dữ liệu (scene.tags + trạng thái) và một hàm tạo, để hai chế độ xem hiện CÙNG thông tin (dải nhãn dưới bình, chip chú thích pha).
import type { Scene } from '../contract'
import { isColourlessGas } from './2d/contents'
import { isPale, num } from './2d/palette'
import type { Phase } from './2d/palette'
import { phaseAt } from './phase'
import { tagsAt, vesselCount, vesselKind, vesselLabel } from './scene2d'

const VES = /^(?:Ống|Cốc|Bình)\s*(\d+)\s*:\s*(.+)$/

/** Giai đoạn rời rạc gần nhất với tiến trình. */
export const stageOf = (scene: Scene, progress: number) => Math.min(scene.ph.length - 1, Math.round(progress * (scene.ph.length - 1)))

/** Chữ các nhãn pha đang hiệu lực. */
export const tagTexts = (scene: Scene, progress: number) => tagsAt(scene, stageOf(scene, progress)).map((t) => t.text)

/** Nhãn riêng của bình i ('Ống 2: …') lấy từ dữ liệu. */
export const perVesselOf = (tags: string[], i: number) => tags.flatMap((t) => { const m = t.match(VES); return m && Number(m[1]) === i + 1 ? [m[2]] : [] })

/** Các dòng của dải nhãn dưới mỗi bình (tên bình + pH + khí không màu + chú giải reactor + trong/đục + nhãn riêng); `solo` = hiện tượng của cảnh một bình khi không có chỗ cho chip. */
export function capLinesOf(scene: Scene & { rl?: string[] }, progress: number, state: unknown, solo: string[] = []): string[][] {
  const n = vesselCount(scene), tags = tagTexts(scene, progress), notes = (state as { phenomena?: string[] } | undefined)?.phenomena
  const phOf = (i: number) => (n > 1 && notes && notes.length === n ? notes[i].match(/pH\s*≈\s*([\d.,]+)/)?.[1] : undefined)
  const turbid = (i: number) => {
    const cur = phaseAt(scene, progress, i, state as never), ta = num(cur, 'ta'), pa = num(cur, 'pa')
    const peak = scene.ph.some((p) => [p].flat().some((q) => q && (q as Phase).ta !== undefined && Number((q as Phase).ta) > 0.15))
    return ta > 0.15 ? ['đục'] : peak && ta < 0.05 && pa < 0.05 && isPale(typeof cur.lq === 'string' ? cur.lq : undefined) ? ['trong'] : []
  }
  const legend = (i: number) => (vesselKind(scene, i) === 'reactor' ? (scene.rl ?? []).flatMap((l, j) => (l ? [`●${j} ${l}`] : [])) : [])
  return Array.from({ length: n }, (_, i) => [vesselLabel(scene, i), ...(phOf(i) && !perVesselOf(tags, i).some((t) => /pH/.test(t)) ? [`pH ≈ ${phOf(i)}`] : []), ...(isColourlessGas(phaseAt(scene, progress, i, state as never)) ? ['khí không màu'] : []), ...legend(i), ...turbid(i).filter((w) => !tags.some((t) => t.toLowerCase().includes(w))), ...perVesselOf(tags, i).slice(0, 3), ...(i === 0 ? solo : [])].map(String))
}

/** Chip chú thích pha (không phải nhãn riêng từng bình): chữ + độ đậm mờ vào/ra theo tiến trình + vị trí gợi ý; tối đa 2, đậm nhất trước. Cùng công thức với 2D. */
export function phaseChipsOf(scene: Scene, progress: number): { text: string; o: number; pos: string }[] {
  const q = progress * (scene.ph.length - 1)
  return scene.tags.map(([t, a, b, pos]) => ({ text: String(t), pos: String(pos), o: 1 - Math.min(1, Math.max(0, ((q < a ? a - q : q > b ? q - b : 0) - 0.1) / 0.08)) })).filter((x) => x.o > 0.05 && !/^(?:Ống|Cốc|Bình)\s*\d/.test(x.text)).sort((x, y) => y.o - x.o).slice(0, 2)
}
