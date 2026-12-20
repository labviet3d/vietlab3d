import type { CSSProperties } from 'react'
import type { Scene } from '../../contract'
import { capLinesOf, phaseChipsOf, tagTexts } from '../labels'
import { lum } from '../2d/palette'
import '../2d/scene2d.css'
import './scene3d.css'

export type LabelModel = { caps: string[][]; act: { text: string; o: number }[]; lines: number }

/** Mô hình nhãn 3D: CÙNG dữ liệu và hàm tạo với 2D (labels.ts). Dải nhãn dưới bình (một cột mỗi bình) + chip chú thích pha ở lề trái khi đủ chỗ; không đủ chỗ → hiện tượng chuyển vào dải nhãn như 2D. 'đang thêm…' bị bỏ trước khi phải cắt chữ. `lines` = số dòng ước lượng của cột dài nhất (để camera chừa chỗ, KHÔNG cắt chữ). */
export function buildLabels(scene: Scene, progress: number, state: unknown, n: number, adding: boolean[], widthPx: number, room: number, simple: boolean): LabelModel {
  const tags = tagTexts(scene, progress)
  const act = simple && room >= 110 ? phaseChipsOf(scene, progress) : []
  const solo = n === 1 && act.length === 0 ? tags.filter((t) => !/^(?:Ống|Cốc|Bình)\s*\d/.test(t)).slice(0, 1) : []
  const base = capLinesOf(scene as Scene & { rl?: string[] }, progress, state, solo), cpl = Math.max(8, Math.floor(((widthPx - 8) / n - 24) / 8.8)) // ~8,8 px/ký tự đậm ở 14 px, trừ đệm 2×10 + khe
  const estimate = (caps: string[][]) => Math.max(...caps.map((l) => Math.ceil(l.join(' · ').length / cpl)))
  let caps = base.map((l, i) => (adding[i] ? [l[0], 'đang thêm…', ...l.slice(1)] : l))
  if (estimate(caps) > 3 || (n >= 3 && estimate(caps) > estimate(base))) caps = base // hết chỗ: bỏ 'đang thêm…' thay vì cắt chữ
  return { caps, act: act.map((x) => ({ text: x.text, o: x.o })), lines: Math.min(5, estimate(caps)) }
}

export function Labels3D({ model, scene, progress, widthPx, room }: { model: LabelModel; scene: Scene; progress: number; widthPx: number; room: number }) {
  const tags = tagTexts(scene, progress)
  const rcols: string[] = (scene.rc as string[] | undefined) ?? ['#5b7fd6', '#9aa4ad', '#2e9d62'] // như 2D: màu chấm chú giải = màu hạt
  return (
    <>
      {model.act.map((x, j) => <p key={j} className="sc3chip" style={{ left: 6, width: Math.max(room - 6, 142), top: `${24 + j * 22}%`, opacity: x.o >= 0.4 ? 1 : 0 } as CSSProperties}>{x.text}</p>)}
      <section className="sc2cap sc3cap" style={{ gridTemplateColumns: `repeat(${model.caps.length}, minmax(0, 1fr))`, width: widthPx - 8 } as CSSProperties}>
        {model.caps.map((l, i) => <p key={i}>{l.map((t, j) => { const m = t.match(/^●(\d) (.*)$/), c = m ? rcols[Number(m[1])] : undefined; return <span key={j}>{j > 0 && ' · '}{m ? <><b style={{ color: c, background: c && /^#[0-9a-f]{6}$/i.test(c) && lum(c) > 0.2 ? '#080b10' : '#ffffff', borderRadius: 999, padding: '0 3px' }}>●</b> {m[2]}</> : t}</span> })}</p>)}
      </section>
      <span className="sc3sr" aria-live="polite">{tags.join('; ')}</span>
    </>
  )
}
