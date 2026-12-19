import type { CSSProperties } from 'react'
import type { Scene } from '../../contract'
import { capLinesOf, phaseChipsOf, tagTexts } from '../labels'
import '../2d/scene2d.css'
import './scene3d.css'

/** Chú thích 3D: CÙNG dữ liệu và hàm tạo với 2D (labels.ts). Dải nhãn dưới bình (căn theo cột bình) + chip chú thích pha ở lề trái khi đủ chỗ; không đủ chỗ → hiện tượng chuyển vào dải nhãn như 2D. */
export function Labels3D({ adding, scene, progress, state, n, widthPx, heightPx, colPx, halfPx, simple }: { adding: boolean[]; scene: Scene; progress: number; state: unknown; n: number; widthPx: number; heightPx: number; colPx: number; halfPx: number; simple: boolean }) {
  const tags = tagTexts(scene, progress)
  const room = widthPx / 2 - halfPx - 14 // lề trái còn trống bên ngoài các bình
  const act = simple && room >= 110 ? phaseChipsOf(scene, progress) : []
  const solo = n === 1 && act.length === 0 ? tags.filter((t) => !/^(?:Ống|Cốc|Bình)\s*\d/.test(t)).slice(0, 1) : []
  const caps = capLinesOf(scene as Scene & { rl?: string[] }, progress, state, solo).map((l, i) => (adding[i] ? [l[0], 'đang thêm…', ...l.slice(1)] : l)) // 'đang thêm' chỉ là trạng thái thao tác, không phải kiến thức hóa học
  return (
    <>
      {act.map((x, j) => <p key={j} className="sc3chip" style={{ left: 6, width: room - 6, top: `${24 + j * 22}%`, opacity: x.o } as CSSProperties}>{x.text}</p>)}
      <section className="sc2cap sc3cap" style={{ ['--lc' as string]: '3', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, width: widthPx - 8 } as CSSProperties}>
        {caps.map((l, i) => <p key={i}>{l.join(' · ')}</p>)}
      </section>
      <span className="sc3sr" aria-live="polite">{tags.join('; ')}</span>
    </>
  )
}
