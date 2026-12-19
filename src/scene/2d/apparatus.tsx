// Hình dụng cụ riêng lẻ cho tab "Dụng cụ" (cùng nét/màu với cảnh 2D). Dùng: <ApparatusDrawing kind="beaker" size={160} />. Kiểu: tube, beaker, flask, jar, cell, burner, lamp, tripod, rack, thermometer.
import { AlcoholLamp, Rack, Thermometer, Tripod } from './effects'
import { geoOf } from './geometry'
import './scene2d.css'

export type ApparatusKind = 'tube' | 'beaker' | 'flask' | 'jar' | 'cell' | 'burner' | 'lamp' | 'tripod' | 'rack' | 'thermometer'

export function ApparatusDrawing({ kind, size = 120, label }: { kind: ApparatusKind; size?: number; label?: string }) {
  const g = geoOf(kind === 'lamp' || kind === 'tripod' || kind === 'rack' || kind === 'thermometer' ? 'beaker' : kind)
  const body = kind === 'lamp' ? <AlcoholLamp lit={0} size={1.8} /> : kind === 'tripod' ? <Tripod g={g} /> : kind === 'rack' ? <Rack w={g.w} /> : kind === 'thermometer' ? <Thermometer g={g} tp={25} /> : (
    <>
      <path d={g.outer} fill="var(--sc-glass)" className="sc-stroke" strokeWidth={5} />
      <path d={`M${-g.hw * 0.7} ${g.it + 18} V${g.ib - 40}`} stroke="#ffffff" strokeOpacity={0.75} strokeWidth={6} strokeLinecap="round" fill="none" />
    </>
  )
  return (
    <svg className="sc2" viewBox={`${-g.w / 2 - 40} ${g.it - 60} ${g.w + 80} ${g.h + 100}`} width={size} height={size} role="img" aria-label={label ?? kind}>
      <rect x={-g.w / 2 - 40} y={g.it - 60} width={g.w + 80} height={g.h + 100} rx={14} fill="var(--sc-bg)" />
      {body}
    </svg>
  )
}
