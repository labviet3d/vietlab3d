import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import { drawScene, H, W } from './scene2d-draw'
import { sceneMotionTime, tagsAt, vesselCount, vesselLabel } from './scene2d'
import { canUse3D } from './capability'
import { SCENES_3D } from './scene3d-list'
import { SafetyBand } from './safety'

// three + scene3d chỉ tải khi bấm "Xem 3D" (giữ gói JS đầu nhỏ)
const Scene3D = lazy(() => import('./scene3d').then((m) => ({ default: m.Scene3D })))

const SCENES = scenes as unknown as Record<string, Scene>
export const STAGES = ['Trước phản ứng', 'Trong phản ứng', 'Sau phản ứng']
const SECONDS = 12 // thời gian chạy hết 3 giai đoạn (hoạt ảnh, không phải thời gian thật)

export const hasScene = (code: string) => code in SCENES

/** Cảnh 2D của một thí nghiệm: nhiều bình thì vẽ cạnh nhau; thanh thời gian kéo được bằng chuột và bàn phím. */
export function Scene2D({ code, autoplay = false }: { code: string; autoplay?: boolean }) {
  const scene = SCENES[code]
  const [p, setP] = useState(0)
  const [playing, setPlaying] = useState(autoplay)
  const [mode3d, setMode3d] = useState(false)
  const has3d = SCENES_3D.has(code)
  const can3d = useMemo(() => has3d && canUse3D(), [code])
  const pRef = useRef(0)
  pRef.current = p
  const canvas = useRef<HTMLCanvasElement>(null)
  const clock = useRef(performance.now())
  const last = scene ? scene.ph.length - 1 : 0

  useEffect(() => { // vẽ lại mỗi khi p đổi; khi đang chạy, hoạt ảnh bọt/khói dùng đồng hồ riêng
    if (!scene) return
    let raf = 0
    const draw = (now: number) => {
      const sec = sceneMotionTime((now - clock.current) / 1000, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      const c = canvas.current?.getContext('2d')
      if (c) drawScene(c, scene, p, sec)
      if (playing) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [scene, p, playing])

  useEffect(() => { // tiến trình p chạy từ vị trí hiện tại tới cuối
    if (!playing || !scene) return
    let raf = 0, prev = performance.now()
    const tick = (now: number) => {
      const dt = (now - prev) / 1000; prev = now
      setP((v) => {
        const n = Math.min(last, v + (dt * last) / SECONDS)
        if (n >= last) setPlaying(false)
        return n
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, scene, last])

  if (!scene) return <p className="soon" role="status">Thí nghiệm này chưa có cảnh mô phỏng.</p>
  const stage = Math.min(last, Math.round(p))
  const n = vesselCount(scene)
  return (
    <div className="scene2d">
      {SCENES_3D.has(code) && <SafetyBand code={code} />}
      <div className="vessels">
        {mode3d ? <Suspense fallback={<p role="status">Đang tải 3D…</p>}><Scene3D scene={scene} pRef={pRef} /></Suspense> : <canvas ref={canvas} width={W} height={H} role="img"
          aria-label={`${Array.from({ length: n }, (_, i) => vesselLabel(scene, i)).join('; ')} — ${STAGES[stage]}`} />}
      </div>
      <label className="timeline">Thời gian: <strong>{STAGES[stage]}</strong>
        <input type="range" min={0} max={last} step={0.01} value={p} onChange={(e) => { setPlaying(false); setP(e.currentTarget.valueAsNumber) }}
          aria-valuetext={STAGES[stage]} />
      </label>
      <div className="row">
        <button type="button" onClick={() => { if (p >= last) setP(0); setPlaying(true) }} disabled={playing}>{p > 0 && p < last ? 'Tiếp tục' : 'Bắt đầu'}</button>
        <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>Tạm dừng</button>
        <button type="button" onClick={() => { setP(0); setPlaying(true) }}>Làm lại</button>
        {has3d && <button type="button" disabled={!can3d} aria-describedby={can3d ? undefined : 'no3d-' + code} onClick={() => setMode3d((v) => !v)}>{mode3d ? 'Xem 2D' : 'Xem 3D (thử nghiệm)'}</button>}
      </div>
      {has3d && !can3d && <p id={'no3d-' + code} className="muted">Máy hoặc trình duyệt này không hỗ trợ 3D (hoặc được coi là máy yếu); thêm ?3d=1 vào địa chỉ để thử.</p>}
      <ul className="tags">{tagsAt(scene, stage).map((t) => <li key={t.text}>{t.text}</li>)}</ul>
    </div>
  )
}
