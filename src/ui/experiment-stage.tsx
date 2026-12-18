// ExperimentStage: MỘT nơi duy nhất cho dải cảnh báo an toàn, nút 2D/3D (theo sổ đăng ký), thanh thời gian và ghi chú pha.
// Bộ vẽ (src/scene) nhận trạng thái từ lõi qua props, không tự tính hóa học và không được che dải cảnh báo. Xem src/scene/contract.ts.
import { Icon } from './icons'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LibraryItem } from '../contract'
import { LEVELS } from '../core/library'
import type { SceneComponent, SceneState } from '../scene/contract'
import { canUse3D, entryOf, load2D, load3D, loadNotes } from '../scene/registry'
import { SafetyBanner } from './kit/safety-banner'
import './experiment-stage.css'

const Scene2D = lazy<SceneComponent>(load2D)
const Scene3D = lazy<SceneComponent>(load3D)
const SECONDS = 12 // thời gian chạy hết một lượt (hoạt ảnh, không phải thời gian thật)
const RATIO = 340 / 760 // khung cảnh 2D hiện tại (W×H)

/** Khối an toàn dùng cho MỌI bước: mức >=2 là dải cảnh báo đúng mức; mức 1 là nhãn xanh dịu (không phải cảnh báo). */
export function SafetyBlock({ level }: { level: 1 | 2 | 3 | 4 }) {
  if (level >= 2) return <SafetyBanner level={level} title={`Cảnh báo an toàn · ${LEVELS[level].name}`}>{safetyLine(level)}</SafetyBanner>
  return <div className="xstage__safe"><strong><Icon name="hoanthanh" size={18} /> Mức 1 · An toàn minh họa.</strong> Chỉ làm thật ở trường khi có giáo viên hướng dẫn.
    <details className="xstage__why3d"><summary>Vì sao?</summary>Mức này do tác giả đề xuất, chờ giáo viên duyệt.</details></div>
}

export const safetyLine = (level: number) =>
  level >= 3 ? 'CHỈ MÔ PHỎNG: không thử ngoài đời.' : 'Chỉ xem qua mô phỏng, không thử ngoài đời; làm thật chỉ khi có giáo viên giám sát.'

const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

type Notes = { stage: number; stageName: string; tags: string[] } | null

export function ExperimentStage({ item, state, children }: { item: LibraryItem; state?: SceneState; children?: React.ReactNode }) {
  const entry = useMemo(() => entryOf(item.code), [item.code])
  const can3d = useMemo(() => entry.has3D && canUse3D(), [entry.has3D])
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error3d, setError3d] = useState(false)
  const [notes, setNotes] = useState<Notes>(null)
  const [width, setWidth] = useState(0)
  const reduced = useMemo(prefersReduced, [])
  const box = useRef<HTMLDivElement>(null)
  const notesFn = useRef<((id: string, p: number) => Notes) | null>(null)

  useEffect(() => { setMode('2d'); setProgress(0); setPlaying(false); setLoading(true); setError3d(false) }, [item.code])
  const amountKey = state ? JSON.stringify('initial' in state ? state.initial ?? null : null) + state.solutionColor : ''
  useEffect(() => { setProgress(0); setPlaying(false) }, [amountKey]) // đổi lượng chất → về pha đầu, dừng, hiện trạng thái ban đầu mới
  useEffect(() => { let on = true; loadNotes().then((m) => { notesFn.current = m.notesAt; if (on) setNotes(m.notesAt(item.code, progress)) }); return () => { on = false } }, [item.code]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (notesFn.current) setNotes(notesFn.current(item.code, progress)) }, [item.code, progress])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const update = () => setWidth(Math.round(el.clientWidth))
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { // tiến trình chạy từ vị trí hiện tại tới cuối
    if (!playing) return
    let raf = 0, prev = performance.now()
    const tick = (now: number) => {
      const dt = (now - prev) / 1000; prev = now
      setProgress((v) => { const n = Math.min(1, v + dt / SECONDS); if (n >= 1) setPlaying(false); return n })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const onReady = useCallback(() => setLoading(false), [])
  const onError = useCallback(() => { setError3d(true); setMode('2d'); setLoading(true) }, [])
  const size = { width: width || 700, height: Math.round((width || 700) * RATIO) }
  const Scene = mode === '3d' ? Scene3D : Scene2D
  const tip3d = !entry.has3D ? 'Thí nghiệm này chưa có cảnh 3D.' : !can3d ? '3D đang tắt để máy chạy nhẹ.' : ''

  return (
    <section className="xstage" aria-label={`Cảnh thí nghiệm: ${item.name}`}>
      <SafetyBlock level={item.level} />
      <div className="xstage__modes" role="group" aria-label="Kiểu xem cảnh">
        <button type="button" aria-pressed={mode === '2d'} onClick={() => { setMode('2d'); setLoading(true) }}>Xem 2D</button>
        <button type="button" aria-pressed={mode === '3d'} disabled={!entry.has3D || !can3d} aria-describedby={tip3d ? 'xstage-no3d' : undefined}
          onClick={() => { setError3d(false); setMode('3d'); setLoading(true) }}>Xem 3D</button>
      </div>
      {tip3d && <p id="xstage-no3d" className="xstage__tip">{tip3d}{' '}
        {entry.has3D && !can3d && <details className="xstage__why3d"><summary>Vì sao?</summary>Giáo viên: thêm <code>?3d=1</code> vào địa chỉ trang để thử 3D trên máy này.</details>}</p>}
      {error3d && <p role="alert" className="xstage__tip">Không dựng được 3D trên máy này; đã chuyển về 2D.</p>}
      <div className="xstage__view" ref={box} style={{ minHeight: size.height }}>
        <Suspense fallback={<p role="status" className="xstage__loading">Đang tải cảnh…</p>}>
          <Scene key={`${item.code}-${mode}`} itemId={item.code} state={state} progress={progress} size={size} reducedMotion={reduced} onReady={onReady} onError={onError} />
        </Suspense>
        {loading && <p role="status" className="xstage__loading">{mode === '3d' ? 'Đang tải 3D…' : 'Đang dựng cảnh…'}</p>}
      </div>
      <div className="xstage__timeline">
        {progress === 0 && !playing && <p className="xstage__hint">Bấm “Bắt đầu” để xem phản ứng.</p>}
        <div className="xstage__buttons">
          <button type="button" onClick={() => { if (playing) { setPlaying(false); return } if (progress >= 1) setProgress(0); setPlaying(true) }}>{playing ? 'Tạm dừng' : progress > 0 && progress < 1 ? 'Tiếp tục' : 'Bắt đầu'}</button>
          <button type="button" onClick={() => { setProgress(0); setPlaying(true) }}>Làm lại</button>
        </div>
        <label><span>Thời gian: <strong>{notes?.stageName ?? '…'}</strong> · {new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(progress * SECONDS)} giây</span>
          <input type="range" min={0} max={1} step={0.01} value={progress} aria-valuetext={notes?.stageName}
            onChange={(e) => { setPlaying(false); setProgress(e.currentTarget.valueAsNumber) }} /></label>
        <div className="xstage__marks" aria-hidden="true">{['Trước', 'Trong', 'Sau'].map((m, i) => <span key={m} data-on={notes?.stage === i}>{m}</span>)}</div>
      </div>
      {children}
    </section>
  )
}
