// Bộ vẽ 2D (SVG) theo hợp đồng SceneComponent: tham số hóa theo dữ liệu cảnh (scenes.json) + trạng thái lõi, màu/nét theo token, không dùng mã vẽ kế thừa từ bản HTML cũ.
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Scene } from '../../contract'
import scenes from '../../data/scenes.json'
import type { SceneProps } from '../contract'
import { phaseAt } from '../phase'
import { tagsAt, vesselCount, vesselKind, vesselLabel } from '../scene2d'
import { Contents, GASP, isColourlessGas } from './contents'
import gasMap from './gas-map.json'
import { GasTube, planOf } from './motion'
import type { Fx } from './contents'
import { AlcoholLamp, ClampStand, overlays, Rack, Tripod } from './effects'
import { geoOf } from './geometry'
import { clamp, isPale, liquidFill, lum, num, str } from './palette'
import type { Phase } from './palette'
import { Burner, CellParts, HoodFrame, Pin, Reactor } from './special'
import './scene2d.css'

const SCENES = scenes as unknown as Record<string, Scene & { rc?: string[]; rl?: string[]; pin?: boolean }>
const VW_MAX = 760, BENCH = 380
const dotBg = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) && lum(c) > 0.2 ? '#080b10' : '#ffffff') // chấm chú giải đặt trên nền tương phản ≥3:1 với màu chấm
const dynStyle = (o: Record<string, string>) => o as unknown as React.CSSProperties

/** Báo văn bản chú thích pha hiện tại cho sân khấu (vùng đọc 'Đang xảy ra', aria-live ở coder-1). */
function PhaseText({ text, cb }: { text: string; cb?: (t: string) => void }) {
  useEffect(() => { if (text) cb?.(text) }, [text, cb])
  return null
}

/** Cảnh 2D của một thí nghiệm. Không có cảnh cho itemId → null (giao diện tự xử lý). */
export default function Scene2D({ itemId, state, progress, size, reducedMotion, onReady, onPhaseText }: SceneProps) {
  const scene = SCENES[itemId]
  const uid = useId().replace(/:/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [w, setW] = useState(0), [hh, setHh] = useState(0)
  const [open, setOpen] = useState(false)
  const [fxLv, setFxLv] = useState(1) // mức đồ họa của sân khấu (data-fx = 0|1|2); 0 → giảm số hạt/bọt
  useEffect(() => {
    const host = ref.current?.closest('[data-fx]') ?? document.documentElement
    const read = () => setFxLv(Number(host.getAttribute('data-fx') ?? document.documentElement.getAttribute('data-fx') ?? 1))
    read()
    const mo = new MutationObserver(read)
    mo.observe(host, { attributes: true, attributeFilter: ['data-fx'] })
    return () => mo.disconnect()
  }, [scene])
  useEffect(() => { onReady?.() }, [onReady])
  useEffect(() => { // đo bề rộng thật để chữ luôn ≥ ~16 px trên màn hình
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const read = () => { const r = el.getBoundingClientRect(); setW(r.width); setHh(r.height) }
    const ro = new ResizeObserver(read)
    ro.observe(el); read()
    return () => ro.disconnect()
  }, [scene])
  if (!scene) return null
  const n = vesselCount(scene)
  const wide = Boolean(scene.pin) || Array.from({ length: n }, (_, i) => vesselKind(scene, i)).some((k) => k === 'reactor' || k === 'cell')
  const lampy = JSON.stringify(scene.ph).includes('"lamp"')
  const hoodTop = Math.max(-(BENCH - 16), -((lampy ? 250 : 268) + 56 + (lampy ? 60 : 0))) // tủ hút thu gọn sát bình+đèn
  const Y0 = scene.hood ? BENCH + hoodTop - 52 : lampy || JSON.stringify(scene.ph).includes('"el"') || scene.pin ? -34 : -8 // (chừa ~40 đơn vị phía trên cho chip phương trình của sân khấu) // cắt khoảng trời thừa phía trên để vật chiếm ~70% chiều cao
  const VH = BENCH + 56 - Y0 // chữ nhãn nằm NGOÀI hình (dải chú thích HTML bên dưới), hình chỉ có mặt bàn
  const minVW = wide ? 560 : n === 1 ? 380 : n === 2 ? 520 : 600 // khung hẹp/cao: cảnh co lại theo bề rộng thay vì bị letterbox
  const aspect = w > 0 && hh > 20 ? w / hh : size.width > 0 && size.height > 0 ? size.width / size.height : 1 // khung rộng → mở rộng cảnh theo ngang, không để dải trống hai bên
  const VW = Math.round(clamp(VH * aspect, minVW, scene.hood ? 900 : Math.max(minVW, 1500)))
  const k = (w > 0 ? w : size.width > 0 ? size.width : 700) / VW
  const font = clamp(17 / k, 22, 84)
  const cell = n === 1 ? VW : VW / n
  const conduct = JSON.stringify(scene.ph).includes('"el"')
  const heated = scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object)))
  const xs = Array.from({ length: n }, (_, i) => (n === 1 ? VW / 2 : cell * (i + 0.5)))
  const notes = (state as { phenomena?: string[] } | undefined)?.phenomena // thẻ so sánh pH: lõi trả mỗi ống một dòng 'nhãn: pH ≈ x'
  const phOf = (i: number) => (n > 1 && notes && notes.length === n ? notes[i].match(/pH\s*≈\s*([\d.,]+)/)?.[1] : undefined)
  const turbid = (i: number) => { // trạng thái đục/trong lấy từ khóa ta của dữ liệu (không chỉ dựa vào vân)
    const ta = num(phaseAt(scene, progress, i, state), 'ta'), peak = scene.ph.some((p) => [p].flat().some((q) => q && (q as Phase).ta !== undefined && Number((q as Phase).ta) > 0.15))
    const cur = phaseAt(scene, progress, i, state), pa = num(cur, 'pa')
    return ta > 0.15 ? ['đục'] : peak && ta < 0.05 && pa < 0.05 && isPale(typeof cur.lq === 'string' ? cur.lq : undefined) ? ['trong'] : []
  }
  const stage = Math.min(scene.ph.length - 1, Math.round(progress * (scene.ph.length - 1)))
  const ptxt = JSON.stringify([scene.lab, scene.tags.map((t) => t[0])]) // chọn kiểu kết tủa theo tên chất trong dữ liệu (không có → bông)
  const tags = tagsAt(scene, stage).map((t) => t.text)
  const perVessel = (i: number) => tags.flatMap((t) => { const m = t.match(/^(?:Ống|Cốc|Bình)\s*(\d+)\s*:\s*(.+)$/); return m && Number(m[1]) === i + 1 ? [m[2]] : [] }) // nhãn riêng từng bình lấy từ dữ liệu
  let chipOn = false // N5: chú thích theo pha dạng chip ngoài vật (thay dòng chữ trong dải nhãn khi có đủ chỗ trống)
  const rcols = scene.rc ?? ['#5b7fd6', '#9aa4ad', '#2e9d62']
  const legend = (i: number) => (vesselKind(scene, i) === 'reactor' ? (scene.rl ?? []).flatMap((l, j) => (l ? [`●${j} ${l}`] : [])) : [])
  const chips: ReactNode[] = [] // nhãn dụng cụ dạng chip có đường dẫn (tối đa 3 mỗi cảnh)
  const rackLayer: ReactNode[] = [] // giá ống vẽ TRƯỚC mọi ống (thanh đi sau thân kính, không cắt ống bên cạnh)
  const nodes: ReactNode[] = Array.from({ length: n }, (_, i) => {
    const kind = vesselKind(scene, i), g = geoOf(kind)
    let s = phaseAt(scene, progress, i, state)
    const plan = planOf(scene, i, String(vesselLabel(scene, i)), itemId, kind)
    const fx: Fx = { q: fxLv }
    let lampX = 0
    if (plan?.solid) { // thả chất rắn từ trên xuống (rơi tự do → chạm mặt → gợn sóng → bọt bắt đầu sau khi chạm)
      const { w0, len, k } = plan.solid, tgt = phaseAt(scene, Math.min(1, k / Math.max(1, scene.ph.length - 1)), i, state)
      s = { ...s, sk: s.sk ?? tgt.sk, sc: s.sc ?? tgt.sc, sp: s.sp ?? tgt.sp, sa: progress < w0 ? 0 : progress < k / Math.max(1, scene.ph.length - 1) ? Math.max(num(s, 'sa'), num(tgt, 'sa')) : s.sa }
      fx.holder = k === 0
      const lastPh = scene.ph.length - 1, ph = (j: number) => phaseAt(scene, j / Math.max(1, lastPh), i, state), saMax = Math.max(...Array.from({ length: lastPh + 1 }, (_, j) => num(ph(j), 'sa')))
      fx.dis = lastPh > k && num(ph(lastPh), 'sa') < 0.35 * saMax // chất rắn tan hết ở pha cuối → hạt nhỏ dần/mờ dần khi chìm
      fx.fizz = Array.from({ length: lastPh + 1 }, (_, j) => j).some((j) => j >= k && num(ph(j), 'bb') > 0.2)
      const span = g.ib - g.it, surf0 = g.ib - clamp(num(s, 'lv'), 0, 1) * span, H = span + 8, yr = str(s, 'sp') === 'mid' ? (surf0 + g.ib) / 2 : g.ib - 20
      fx.fall = clamp((progress - w0) / len, 0, 1)
      if (plan.solid.pw) { fx.spr = fx.fall; fx.fall = undefined; s = { ...s, sa: num(s, 'sa') * clamp((fx.spr - 0.3) / 0.7, 0, 1) } } // bột: rắc từ trên xuống, lớp bột dày dần
      if (!plan.solid.pw) fx.tc = Math.sqrt(clamp(1 - (yr - surf0) / H, 0, 1))
      const tHit = w0 + (plan.solid.pw ? 0.1 : 0.45) * len
      if (progress > tHit) fx.rip = clamp((progress - tHit) / 0.2, 0, 1)
      if (typeof s.bb === 'number') s = { ...s, bb: s.bb * clamp((progress - (w0 + (plan.solid.pw ? 0.2 : 0.45) * len)) / 0.12, 0, 1) }
    }
    if (plan?.pour) fx.pour = progress
    { const pa1 = num(phaseAt(scene, clamp(progress + 0.04, 0, 1), i, state), 'pa'), pa0 = num(phaseAt(scene, clamp(progress - 0.04, 0, 1), i, state), 'pa'); fx.rate = Math.abs(pa1 - pa0) * 6 // hạt lắng chỉ khi kết tủa đang thay đổi
      fx.pk = /Ag(Cl|Br|I)|AgNO/i.test(ptxt) ? 'curd' : /BaSO|BaCl|Ba²|CaCO|BaCO|PbSO|SO₄²|nước vôi/i.test(ptxt) ? 'fine' : 'floc' }
    if (plan?.gas) fx.gas = progress
    fx.gp = GASP[(gasMap as Record<string, string>)[itemId]] // khí không xác định → bọt mặc định
    if (plan?.drip) {
      fx.drip = progress
    }
    if (plan?.lamp) lampX = -(1 - clamp(num(s, 'lamp') / 0.5, 0, 1)) * 105 // đèn đặt xa ống lúc đầu, trượt vào khi bắt đầu đun
    const lsize = kind === 'tube' ? 0.7 : 0.85, liftFull = heated ? 62 * lsize + 34 : 0 // đáy bình nằm trên chân ngọn lửa ~40 đơn vị (lửa vừa chạm đáy)
    const lift = heated ? (kind === 'tube' ? liftFull * clamp(num(s, 'lamp') + 0.35, 0.35, 1) : liftFull) : 0 // ống lên dần trên giá; cốc/bình đặt sẵn trên kiềng
    const res = Math.max(plan?.gas ? 90 : plan?.solid ? (plan.solid.pw ? 80 : 60) : plan?.drip ? 114 : plan?.pour ? 100 : 0, liftFull, conduct ? 20 : 0)
    const room = scene.hood ? (heated ? 310 : kind === 'jar' ? 268 : 286) : conduct ? 205 : scene.pin ? 240 : heated ? (kind === 'tube' ? 372 : 340) : 352 // tủ hút chiếm dải trên cùng
    const titr = /chuẩn độ/i.test(String(vesselLabel(scene, 0))) && kind === 'flask' // có burette phía trên bình
    const scale = Math.min(kind === 'burner' ? 1.15 : kind === 'reactor' || kind === 'cell' ? 2.7 : 2.4, room / (g.h + (kind === 'cell' ? 100 : titr ? 150 : res)), (cell * 0.8) / (kind === 'reactor' ? g.w + 90 : g.w))
    const cid = `${uid}c${i}`
    if (i === 0 && chips.length === 0) {
      const chip = (key: string, text: string, tx: number, ty: number, cx: number, cy: number, left: boolean) => { // (tx,ty) điểm đầu đường dẫn trên dụng cụ; chip nằm lệch trái/phải
        const fs = font * 0.85, w = text.length * fs * 0.56 + 22, x = Math.max(6, left ? cx - w : cx)
        chips.push(<g key={key} pointerEvents="none"><path d={`M${tx} ${ty} L${left ? cx : cx} ${cy}`} stroke="var(--sc-edge)" strokeWidth={1.6} fill="none" /><circle cx={tx} cy={ty} r={3.2} fill="var(--sc-edge)" /><rect x={x} y={cy - fs * 0.95} width={w} height={fs * 1.9} rx={fs} fill="var(--sc-glass)" stroke="var(--sc-edge)" strokeWidth={1.4} /><text x={x + w / 2} y={cy + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={600}>{text}</text></g>)
      }
      if (heated && (kind === 'tube' || kind === 'beaker' || kind === 'flask')) {
        chip('c1', 'Đèn cồn', xs[0] + (lampX - 22) * scale, BENCH - 22 * scale, xs[0] + (lampX - 58) * scale, BENCH - 22 * scale, true)
        if (kind === 'tube') chip('c2', 'Giá đỡ', xs[0] + 66 * scale, BENCH - 200 * scale, xs[0] + 86 * scale, BENCH - 200 * scale, false)
      }
      if (titr) chip('c3', 'Burette', xs[0] + 9 * scale, BENCH - 300 * scale, xs[0] + 40 * scale, BENCH - 300 * scale, false)
      if (n === 1 && !heated && !titr && !scene.hood && !scene.pin && !conduct && chips.length === 0 && ['tube', 'beaker', 'flask', 'jar'].includes(kind)) { // N5: chip theo cửa sổ pha, nằm NGOÀI bình ở lề trái (tối đa 2, mờ vào/ra theo progress)
        const wall = xs[0] - (g.w / 2) * scale - 30, room = wall - 8, fs = font * 0.85, cpl = Math.floor(room / (fs * 0.56)), q = progress * (scene.ph.length - 1)
        const act = scene.tags.map(([t, a, b, pos]) => ({ t: String(t), pos: String(pos), o: 1 - clamp(((q < a ? a - q : q > b ? q - b : 0) - 0.1) / 0.08, 0, 1) })).filter((x) => x.o > 0.05 && !/^(?:Ống|Cốc|Bình)\s*\d/.test(x.t)).sort((x, y) => y.o - x.o).slice(0, 2)
        if (cpl >= 9 && act.length) {
          chipOn = true
          let prev = Y0 + 62 // chừa dải chip phương trình ở đỉnh khung (~48 đơn vị)
          act.sort((x, y) => (x.pos === 'bottom' ? 1 : 0) - (y.pos === 'bottom' ? 1 : 0)).forEach((x, j) => {
            const words = x.t.split(' '), ls: string[] = []
            for (const w of words) { const last = ls[ls.length - 1]; if (last !== undefined && (last + ' ' + w).length <= cpl) ls[ls.length - 1] = last + ' ' + w; else ls.push(w) }
            const lines = ls.slice(0, 3), h = lines.length * fs * 1.25 + 10, x0 = 6, w = room - 6
            const cy = Math.max(BENCH - (x.pos === 'bottom' ? 50 : 150) * scale, prev + 8 + h / 2) // dưới chip phương trình, dưới chip trước
            if (cy + h / 2 > BENCH - 22) return // hết chỗ: bỏ chip (đã có bản chữ ở cột phải/dải nhãn)
            prev = cy + h / 2; const ty = cy - h / 2
            chips.push(<g key={`ph${j}`} data-chip="phase" pointerEvents="none" opacity={x.o}><path d={`M${x0 + w} ${cy} L${wall} ${cy}`} stroke="var(--sc-edge)" strokeWidth={1.4} /><circle cx={wall} cy={cy} r={3} fill="var(--sc-edge)" /><rect x={x0} y={ty} width={w} height={h} rx={10} fill="var(--sc-bg)" fillOpacity={0.9} stroke="var(--sc-edge)" strokeWidth={1} />{lines.map((l, m) => <text key={m} x={x0 + 8} y={ty + 6 + fs * (1.0 + 1.25 * m)} fontSize={fs} fontWeight={600} fill="var(--sc-ink)" stroke="none">{l}</text>)}</g>)
          })
        }
      }
    }
    if (kind === 'tube' && n > 1 && !heated) rackLayer.push(<g key={`rk${i}`} transform={`translate(${xs[i]} ${BENCH}) scale(${scale})`}><Rack w={g.w + 54} /></g>)
    const body = kind === 'reactor' ? (
      <Reactor s={s} g={g} colors={rcols} fs={Math.max(22, font / scale)} />
    ) : kind === 'burner' ? <Burner s={s} /> : null
    return (
      <g key={i} transform={`translate(${xs[i]} ${BENCH})`}>
        {kind !== 'burner' && <ellipse data-shadow="" cx={0} cy={6} rx={(kind === 'cell' || kind === 'reactor' ? g.w + 40 : g.w + 30) * scale * 0.5} ry={11} fill="#000" fillOpacity={0.3} />}
        {kind !== 'burner' && typeof s.lq === 'string' && num(s, 'lv') > 0.02 && <ellipse data-shadow="" cx={0} cy={22} rx={g.w * scale * 0.32} ry={9} fill={liquidFill(s.lq)} fillOpacity={0.22} />}
        <g transform={`scale(${scale})`}>
          <defs><clipPath id={cid}><path d={g.inner} /></clipPath></defs>
          {kind === 'tube' && (n === 1 || heated) && <ClampStand g={g} lift={lift} />}
          {titr && (
            <g className="sc-stroke" strokeWidth={2.6}>
              <path d="M-9 -355 V-246 M9 -355 V-246" fill="none" />
              <rect x={-7} y={-355 + 110 * (0.15 + 0.55 * progress)} width={14} height={110 * (0.85 - 0.55 * progress)} fill="var(--sc-water)" fillOpacity={0.6} stroke="none" />
              <path d="M-9 -246 L-9 -236 L-3 -222 H3 L9 -236 V-246" fill="var(--sc-glass)" />
              <path d="M-16 -238 H16" strokeWidth={5} />
              {progress > 0.02 && progress < 0.98 && [0, 0.5].map((off) => { const f = (progress * 14 + off) % 1, sf = g.ib - clamp(num(s, 'lv'), 0, 1) * (g.ib - g.it), y = -216 + f * (sf + 216 - 6); return <ellipse key={off} cx={0} cy={y} rx={4.8 + (f < 0.15 ? f * 10 : 0)} ry={6.8} fill="var(--sc-water)" stroke="var(--sc-ink)" strokeWidth={1.2} strokeOpacity={0.6} /> })}
            </g>
          )}
          {heated && (kind === 'beaker' || kind === 'flask') && <Tripod g={g} h={liftFull} />}
          {heated && <g transform={`translate(${lampX} 0)`}><AlcoholLamp lit={num(s, 'lamp')} size={lsize} /></g>}
          <g transform={`translate(0 ${-lift})`}>
            {kind === 'reactor' || kind === 'burner' ? (
              <>
                {kind === 'reactor' && <path d={g.outer} fill="var(--sc-glass)" stroke="var(--sc-ink)" strokeWidth={4} />}
                {body}
              </>
            ) : (
              <>
                <path d={g.outer} fill={`url(#${uid}gl)`} stroke="none" />
                <Contents s={s} g={g} id={cid} pat={uid} fx={fx} />
                {plan?.gas && <GasTube g={g} surf={g.ib - clamp(num(s, 'lv'), 0, 1) * (g.ib - g.it)} p={progress} />}
                {kind === 'cell' && <CellParts s={s} g={g} u={Math.max(18, font / scale)} p={progress} />}
                    {kind !== 'cell' && <path d={g.inner} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={3.5} />}
                    <path d={g.outer} fill="none" stroke="var(--sc-edge)" strokeWidth={2} strokeLinejoin="round" />
                    {kind !== 'cell' && <ellipse cx={0} cy={-g.h + 1} rx={kind === 'flask' ? 27 : g.w / 2} ry={kind === 'flask' ? 6 : g.w / 11} fill="#fff" fillOpacity={0.14} stroke="var(--sc-edge)" strokeWidth={1.8} />}
                    {kind !== 'cell' && <ellipse cx={0} cy={-g.h + 1} rx={(kind === 'flask' ? 27 : g.w / 2) - 3} ry={(kind === 'flask' ? 6 : g.w / 11) - 2} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.6} />}
                    <path d={`M${-g.hw * 0.62} ${g.it + 26} V${g.ib - 60}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={13} strokeLinecap="round" fill="none" />
                    <path d={`M${-g.hw * 0.62} ${g.it + 26} V${g.ib - 60}`} stroke="#fff" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" fill="none" />
                    <path d={`M${g.hw * 0.72} ${g.it + 40} V${g.ib - 80}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={2.4} strokeLinecap="round" fill="none" />
                {kind === 'beaker' && [1, 2, 3, 4].map((m) => <path key={m} d={`M${g.hw - 3} ${g.it + m * 28} h${m % 2 ? 14 : 22}`} className="sc-stroke" strokeWidth={2.5} />)}
              </>
            )}
            {overlays(s, g, [], font / scale)}
          </g>
        </g>
      </g>
    )
  })
  const solo = n === 1 && !chipOn ? tags.filter((t) => !/^(?:Ống|Cốc|Bình)\s*\d/.test(t)).slice(0, 1) : [] // một bình: ghi hiện tượng đang diễn ra ngay trong khung
  const capLines = Array.from({ length: n }, (_, i) => [vesselLabel(scene, i), ...(phOf(i) && !perVessel(i).some((t) => /pH/.test(t)) ? [`pH ≈ ${phOf(i)}`] : []), ...(isColourlessGas(phaseAt(scene, progress, i, state)) ? ['khí không màu'] : []), ...legend(i), ...turbid(i).filter((w) => !tags.some((t) => t.toLowerCase().includes(w))), ...perVessel(i).slice(0, 3), ...(i === 0 ? solo : [])])
  const aria = scene.tags.map(([t]) => t).join('; ')
  const chars = Math.max(8, Math.floor((w > 0 ? w / n : 300) / 7.6))
  const longCap = capLines.some((l) => l.join(' · ').length > 2 * chars)
  return (
    <div className="sc2 sc2box">
      <PhaseText text={tags.join('; ')} cb={onPhaseText} />
    <svg ref={ref} data-closeup="" className={`sc2${reducedMotion ? ' static' : ''}`} viewBox={`0 ${Y0} ${VW} ${VH}`} role="img" aria-label={`${(Array.isArray(scene.lab) ? scene.lab : [scene.lab]).join('; ')}. ${aria}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${uid}gl`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0.5} /><stop offset="0.35" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.8" stopColor="#fff" stopOpacity={0.08} /><stop offset="1" stopColor="#fff" stopOpacity={0.4} /></linearGradient>
        <linearGradient id={`${uid}sky`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0.05} /></linearGradient>
        <linearGradient id={`${uid}bn`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.3} /><stop offset="0.45" stopColor="#fff" stopOpacity={0.05} /><stop offset="1" stopColor="#000" stopOpacity={0.2} /></linearGradient>
        <linearGradient id={`${uid}lv`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.16} /><stop offset="0.3" stopColor="#fff" stopOpacity={0.1} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.2} /></linearGradient>
        <linearGradient id={`${uid}ld`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0.36} /></linearGradient>
        <radialGradient id={`${uid}vg`} cx="0.5" cy="0.45" r="0.8"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.12} /></radialGradient>
        <linearGradient id={`${uid}cb`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--sc-cb1)" /><stop offset="1" stopColor="var(--sc-cb2)" /></linearGradient>
        <radialGradient id={`${uid}cr`} cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${uid}cf`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--sc-cb2)" stopOpacity={0} /><stop offset="0.35" stopColor="var(--sc-cb2)" stopOpacity={0.55} /><stop offset="1" stopColor="var(--sc-cb2)" stopOpacity={0.9} /></linearGradient>
        <radialGradient id={`${uid}bu`} cx="0.38" cy="0.34" r="0.7"><stop offset="0" stopColor="#fff" stopOpacity={0.95} /><stop offset="0.45" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0.08} /></radialGradient>
        <pattern id={`${uid}h`} width={14} height={14} patternUnits="userSpaceOnUse"><path d="M-2 16 L16 -2" stroke="var(--sc-ink)" strokeOpacity={0.22} strokeWidth={2} /></pattern>
        <pattern id={`${uid}d`} width={12} height={12} patternUnits="userSpaceOnUse"><circle cx={3} cy={3} r={1.6} fill="var(--sc-ink)" fillOpacity={0.55} /><circle cx={9} cy={9} r={1.6} fill="var(--sc-ink)" fillOpacity={0.55} /></pattern>
      </defs>
      <rect y={Y0} width={VW} height={VH} fill={`url(#${uid}cb)`} />
      <rect y={Y0} width={VW} height={VH} fill={`url(#${uid}cr)`} />
      <rect y={BENCH - 30} width={VW} height={VH - BENCH + 30} fill={`url(#${uid}cf)`} />
      <rect y={BENCH} width={VW} height={1} fill="var(--sc-bench)" opacity={0} />{/* mốc đo cho sân khấu (HUD); không vẽ */}
      {rackLayer}
      {scene.hood ? <><defs><clipPath id={`${uid}hood`}><rect x={0} y={Y0 + 50} width={VW} height={VH} /></clipPath></defs><g clipPath={`url(#${uid}hood)`}>{nodes}</g></> : nodes}
      {scene.pin && n > 1 && <g transform={`translate(0 ${BENCH})`}><Pin xs={xs} voltage={num(phaseAt(scene, progress, 0, state), 'vo')} u={Math.min(64, font)} p={progress} /></g>}
      {!scene.hood && /sơ đồ/i.test(String(vesselLabel(scene, 0))) && <g><rect x={10} y={BENCH + 14} width={Math.max(150, font * 5.4)} height={Math.max(34, font * 1.4)} rx={6} fill="var(--sc-bg)" stroke="var(--sc-ink)" strokeWidth={2} /><text x={10 + Math.max(150, font * 5.4) / 2} y={BENCH + 14 + Math.max(34, font * 1.4) * 0.72} textAnchor="middle" fontSize={Math.max(22, font)} fontWeight={700}>minh họa</text></g>}
      {chips}
      <rect y={Y0} width={VW} height={VH} fill={`url(#${uid}vg)`} pointerEvents="none" />
      {scene.hood && <g transform={`translate(${VW / 2} ${BENCH})`}><HoodFrame w={VW - 40} top={hoodTop} fs={Math.max(22, font)} /></g>}
    </svg>
    <div className="sc2cap" style={{ ...dynStyle({ '--lc': n >= 3 ? '4' : '3' }), gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, width: w > 0 && hh > 20 ? Math.min(w, Math.round((hh * VW) / VH)) : undefined, marginInline: 'auto' }}>
      {capLines.map((l, i) => <p key={i} className={open ? 'open' : undefined}>{l.map((t, j) => { const m = t.match(/^●(\d) (.*)$/); return <span key={j}>{j > 0 && ' · '}{m ? <><b style={{ color: rcols[Number(m[1])], background: dotBg(rcols[Number(m[1])]) }}>●</b> {m[2]}</> : t.replace(/\(([^)]{1,26})\)/g, (q) => q.replace(/ /g, '\u00a0'))}</span> })}</p>)}
      {longCap && <button type="button" className="sc2cap__more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Thu gọn' : 'Xem đủ'}</button>}
    </div>
    </div>
  )
}
