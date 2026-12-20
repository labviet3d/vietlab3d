import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { LibraryItem } from '../../contract'
import type { SceneComponent, SceneState } from '../../scene/contract'
import { warnTextFor } from '../../scene/3d/csq'
import { canTry3D, logCapability, entryOf, load2D, load3D, loadNotes } from '../../scene/registry'
import { Icon } from '../icons'
import { Button } from './button'
import { SafetyBlock } from './safety'
import { useFx } from './fx'
import { EquationChip } from './equation-chip'

const Scene2D = lazy<SceneComponent>(load2D)
const Scene3D = lazy<SceneComponent>(load3D)
const SECONDS = 12 // thời gian chạy hết một lượt (hoạt ảnh, không phải thời gian thật)
const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
type Notes = { stage: number; stageName: string; tags: string[] } | null
export interface HudItem { label: string; value: string }
/** Nhãn HUD rút gọn (bỏ phần trong ngoặc, giữ ít từ nhất mà vẫn khác nhau) để vừa một hàng; nhãn đầy đủ nằm trong title và thẻ Lượng chất. */
function shortHud(hud: HudItem[]): HudItem[] {
  const base = hud.map((h) => h.label.replace(/\s*\(.*?\)/g, '').replace(/\bdung dịch\s+/gi, '').trim().split(/\s+/))
  for (let n = 2; n <= 6; n++) {
    const cut = base.map((w) => w.slice(0, n).join(' '))
    if (new Set(cut).size === cut.length) return hud.map((h, i) => ({ ...h, label: cut[i] }))
  }
  return hud
}

/** Dải trên khung 3D: 12 px lề + dải cảnh báo (nếu có) + 8 px + chip phương trình (nếu có) + 4 px; 0 nếu không có gì. */
const strip3 = (chipH: number, warnH: number) => (chipH || warnH ? 12 + warnH + (chipH && warnH ? 8 : 0) + chipH + 4 : 0)
const KEY3D = 'cq-3d'
const pref3d = () => { try { return typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY3D) } catch { return null } }
const save3d = (m: '2d' | '3d') => { try { localStorage.setItem(KEY3D, m) } catch { /* bỏ qua: không lưu được thì lần sau mở lại 2D */ } }

/** SÂN KHẤU thí nghiệm: dải an toàn (trên cùng, một nơi duy nhất), khung cảnh bo 24 px có HUD số liệu (kính nhẹ) và cụm nút pill ở đáy,
 *  thanh thời gian một hàng bên dưới. `children` là cột thẻ bên phải (≥1024 px) / các thẻ cuộn bên dưới (điện thoại: sân khấu dính phía trên).
 *  Bộ vẽ trong khung (2D/3D) thuộc src/scene; ở đây chỉ cấp khung và kích thước đo thật. */
export function ExperimentStage({ item, state, hud = [], children }: { item: LibraryItem; state?: SceneState; hud?: HudItem[]; children?: ReactNode }) {
  const entry = useMemo(() => entryOf(item.code), [item.code])
  const can3d = useMemo(() => entry.has3D && canTry3D(), [entry.has3D]) // chỉ khóa khi không có WebGL (hoặc thẻ chưa có 3D); máy yếu vẫn tự bấm được
  useEffect(logCapability, [])
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error3d, setError3d] = useState(false)
  const [why, setWhy] = useState(false)
  const warn = useMemo(() => (entry.has3D ? warnTextFor(item.level >= 3 ? 'csq' : undefined) : undefined), [entry.has3D, item.code]) // dải cảnh báo thẻ mức ≥3: ngoài canvas, cùng khu với chip phương trình
  const [vr, setVr] = useState(0) // tăng 1 → camera 3D về góc ban đầu (SceneProps.viewReset)
  const resetView = <Button className="w-full" onPress={() => setVr((v) => v + 1)}>Đặt lại góc nhìn</Button>
  const [notes, setNotes] = useState<Notes>(null)
  const [dim, setDim] = useState({ width: 0, height: 0 })
  const [strip, setStrip] = useState({ top: 0, bot: 0 }) // 3D: dải chừa cho chip phương trình (trên) và hàng chip số liệu (dưới) để KHÔNG đè vật
  const { fx, reduced: fxReduced } = useFx()
  const reduced = useMemo(prefersReduced, []) || fxReduced
  const [phase, setPhase] = useState('')
  const phaseTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const onPhaseText = useCallback((t: string) => { clearTimeout(phaseTimer.current); phaseTimer.current = setTimeout(() => setPhase(t), 700) }, []) // debounce: kéo thanh trượt không gây ồn
  useEffect(() => { setPhase(''); return () => clearTimeout(phaseTimer.current) }, [item.code, mode])
  const box = useRef<HTMLDivElement>(null)
  const notesFn = useRef<((id: string, p: number) => Notes) | null>(null)

  useEffect(() => { setMode(can3d && pref3d() === '3d' ? '3d' : '2d'); setProgress(0); setPlaying(false); setError3d(false); setWhy(false) }, [item.code, can3d])
  const amountKey = state ? JSON.stringify('initial' in state ? state.initial ?? null : null) + state.solutionColor : ''
  useEffect(() => { setProgress(0); setPlaying(false) }, [amountKey]) // đổi lượng chất → về pha đầu, dừng, hiện trạng thái ban đầu mới
  useEffect(() => { let on = true; loadNotes().then((m) => { notesFn.current = m.notesAt; if (on) setNotes(m.notesAt(item.code, progress)) }); return () => { on = false } }, [item.code]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (notesFn.current) setNotes(notesFn.current(item.code, progress)) }, [item.code, progress])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const update = () => setDim({ width: Math.round(el.clientWidth) - (typeof matchMedia === 'function' && matchMedia('(min-width: 1200px)').matches ? 168 : 0), height: Math.round(el.clientHeight) }) // vùng nhìn thấy = hộp trừ cột nút (10,5 rem) ở ≥1200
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

  useEffect(() => { // đường chân bàn thật của svg (px trong hộp) → nền bàn của sân khấu chạy hết bề rộng đúng độ cao đó
    const el = box.current
    if (!el) return
    const measure = () => {
      const frame = el.parentElement
      if (mode === '3d' && frame) { // 3D: chip/HUD nằm ngoài vùng canvas: canvas co lại đúng bằng chiều cao của chúng (đo thật)
        const hgt = (q: string) => { const n = frame.querySelector<HTMLElement>(q); return n && n.offsetHeight ? n.offsetHeight : 0 }
        const wide = matchMedia('(min-width: 1200px)').matches, chipH = wide ? 0 : hgt('[data-eq-chip]:not(.block)'), warnH = hgt('[data-warn]'), top = strip3(chipH, warnH), rowH = hgt('[data-r3row]'), bot = wide && rowH ? rowH + 12 + hgt('#xstage-no3d') : 0 // <1200: chip số liệu nằm trong luồng dưới hàng nút, không chiếm canvas
        frame.style.setProperty('--r3-top', `${top}px`); frame.style.setProperty('--r3-warn', `${warnH ? warnH + 8 : 0}px`); frame.style.setProperty('--r3-bot', `${bot}px`); frame.style.setProperty('--r3-hint', `${hgt('#xstage-no3d')}px`)
        setStrip((p) => (p.top === top && p.bot === bot ? p : { top, bot }))
        return
      }
      const reserve = Boolean(frame && can3d && matchMedia('(max-width: 1199px)').matches) // 2D, <1200 px: giữ chỗ dải chip phương trình như ở 3D để bấm 2D↔3D không làm nội dung bên dưới nhảy
      if (frame && reserve) {
        const c = frame.querySelector<HTMLElement>('[data-eq-chip]:not(.block)'), w = frame.querySelector<HTMLElement>('[data-warn]'), warnH = w ? w.offsetHeight : 0, top = strip3(c ? c.offsetHeight : 0, warnH)
        frame.style.setProperty('--r3-top', `${top}px`); frame.style.setProperty('--r3-warn', `${warnH ? warnH + 8 : 0}px`); setStrip((p) => (p.top === top && p.bot === 0 ? p : { top, bot: 0 })); frame.style.removeProperty('--r3-bot'); frame.style.removeProperty('--r3-hint')
      } else { frame?.style.removeProperty('--r3-top'); frame?.style.removeProperty('--r3-warn'); frame?.style.removeProperty('--r3-bot'); frame?.style.removeProperty('--r3-hint'); setStrip((p) => (p.top || p.bot ? { top: 0, bot: 0 } : p)) }
      // Cảnh CẬN CẢNH (không có bàn): nền hộp là gradient --cb1/--cb2 của chính cảnh (CSS thuần, đổi theo giao diện sáng/tối); ở đây chỉ đặt vị trí HUD
      const svg = el.querySelector('svg')
      if (svg && (svg.hasAttribute('data-closeup') || getComputedStyle(svg).getPropertyValue('--cb1').trim())) {
        const box0 = el.getBoundingClientRect(), cap = el.querySelector('.sc2cap')?.getBoundingClientRect()
        el.parentElement?.style.setProperty('--bench-y', `${Math.max(0, Math.round(cap ? cap.top - box0.top : box0.height - 10))}px`)
        el.parentElement?.style.setProperty('--hud-up', '-100%'); el.parentElement?.style.setProperty('--hud-gap', '-6px') // chip mọc LÊN từ trên dải nhãn: nhiều hàng cũng không đè nhãn
        return
      }
      el.parentElement?.style.removeProperty('--hud-up'); el.parentElement?.style.removeProperty('--hud-gap')
      const r = el.querySelector<SVGRectElement>('svg rect[fill="var(--sc-bench)"]')
      if (!r) { el.parentElement?.style.removeProperty('--bench-y'); return }
      el.parentElement?.style.setProperty('--bench-y', `${Math.round(r.getBoundingClientRect().top - el.getBoundingClientRect().top)}px`)
    }
    measure()
    const t = setInterval(measure, 250), stop = setTimeout(() => clearInterval(t), 4000) // cảnh tải trễ (lazy) và đổi cỡ: đo lại tới khi ổn định
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    ro?.observe(el)
    return () => { clearInterval(t); clearTimeout(stop); ro?.disconnect() }
  }, [item.code, mode, dim.width, dim.height, hud.length])
  const onReady = useCallback(() => undefined, []) // không giữ cờ 'đang dựng cảnh': Suspense lo phần tải chunk
  const onError = useCallback(() => { setError3d(true); setMode('2d'); save3d('2d') }, [])
  const size = { width: dim.width || 700, height: Math.max(120, (dim.height || 480) - (mode === '3d' ? strip.top + strip.bot : 0)) }
  const Scene = mode === '3d' ? Scene3D : Scene2D
  const reason3d = !entry.has3D ? 'Thí nghiệm này chưa có cảnh 3D.' : !can3d ? 'Máy này không có WebGL nên chưa xem được 3D. Em vẫn xem được cảnh 2D.' : mode === '3d' ? 'Có thể chậm trên máy yếu.' : ''
  const sec = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(progress * SECONDS)
  const MODE = 'v3-press bg-transparent inline-flex min-h-11 min-w-14 cursor-pointer items-center justify-center gap-1 rounded-full px-3 text-ink-2 outline-none focus-visible:outline-3 focus-visible:outline-focus aria-pressed:bg-sel aria-pressed:font-bold aria-pressed:text-ink aria-disabled:cursor-not-allowed aria-disabled:border aria-disabled:border-dashed aria-disabled:border-ink-2'

  return (
    <section data-fx={fx} className="xobserve v3-native grid min-w-0 gap-3 min-[1024px]:grid-cols-[minmax(0,1fr)_22rem] min-[1024px]:gap-x-5 min-[1024px]:[grid-template-rows:auto_auto_auto_1fr] min-[1200px]:[grid-template-rows:auto_auto_auto_auto_1fr] min-[1200px]:[&>.xs-right>*]:col-start-2 min-[1200px]:[&>.xs-right>*:nth-child(2)]:order-2" aria-label={`Cảnh thí nghiệm: ${item.name}`}>
      <div className="min-w-0 min-[1024px]:col-span-2 min-[1200px]:-order-1"><SafetyBlock level={item.level} /></div>
      <div className="sticky top-[57px] z-20 min-w-0 min-[1024px]:static min-[1024px]:col-start-1 min-[1200px]:sticky min-[1200px]:top-[69px] min-[1200px]:row-span-4 min-[1200px]:row-start-2 min-[1200px]:self-start">
        <div className="mb-1.5 min-[640px]:hidden"><EquationChip item={item} inline /></div>
        <div className="relative grid grid-rows-[minmax(0,1fr)_auto_auto] overflow-hidden rounded-3xl bg-s1 min-[1024px]:h-[calc(clamp(300px,calc(100dvh-410px),560px)+var(--r3-top,0px))] min-[1200px]:h-[calc(clamp(320px,calc(100dvh-380px),640px)+var(--r3-top,0px)+var(--r3-bot,0px)-var(--r3-warn,0px))]"> {/* 3D: khung cao thêm đúng bằng dải chip, canvas giữ nguyên chiều cao như hộp 2D */}
          <div ref={box} className="relative grid h-[calc(clamp(190px,27dvh,320px)+var(--r3-top,0px))] min-h-0 place-items-center overflow-hidden p-2 min-[1024px]:h-auto [&_.sc2box]:absolute [&_.sc3box]:absolute [&_.sc3box]:inset-0 [&_.sc3box]:top-[var(--r3-top,0px)]! [&_.sc3box]:bottom-[var(--r3-bot,0px)]! [&_.sc3box>div]:h-full! [&_.sc3box>div]:w-full! min-[1200px]:[&_.sc3box>div]:w-[calc(100%-10.5rem)]! min-[1200px]:[&_.sc2box>svg]:w-[calc(100%-10.5rem)]! min-[1200px]:[&_.sc2box>svg]:[mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent)] min-[1200px]:[&_.sc2box]:bg-[image:linear-gradient(to_bottom,var(--sc-bg)_var(--bench-y,78%),var(--sc-bench)_var(--bench-y,78%))]! min-[1200px]:[&_.sc2box:has(>svg[data-closeup])]:bg-[image:linear-gradient(to_bottom,var(--cb1),var(--cb2))]! [&_.sc2box]:inset-0 max-[1199px]:[&_.sc2box]:top-[var(--r3-top,0px)]! [&_.sc2box]:flex! [&_.sc2box]:flex-col [&_.sc2box>svg]:h-0! [&_.sc2box>svg]:min-h-0 [&_.sc2box>svg]:flex-1 [&_canvas]:max-h-full">
            <Suspense fallback={<span role="status" aria-label="Đang tải cảnh" className="block size-7 animate-spin rounded-full border-[3px] border-line-strong border-t-ink-2 motion-reduce:animate-none" />}>
              <Scene key={`${item.code}-${mode}`} itemId={item.code} state={state} progress={progress} size={size} reducedMotion={reduced} onPhaseText={onPhaseText} viewReset={vr} warnOutside={Boolean(warn)} onReady={onReady} onError={onError} />
            </Suspense>
          </div>
          {warn && <p data-warn role="note" className={`absolute top-3 left-3 z-10 m-0 max-w-[calc(100%-1.5rem)] rounded-xl bg-[#fff1c2] px-3 py-1 text-[0.875rem] leading-snug font-semibold text-[#4a2800] min-[1200px]:max-w-[calc(100%-12rem)]${mode === '3d' ? '' : ' invisible'}`}>{warn}</p>}
          <div {...(mode === '3d' ? { 'data-r3row': '' } : {})} className={mode === '3d' ? 'contents min-[1200px]:absolute min-[1200px]:bottom-[calc(var(--r3-hint,0px)+0.5rem)] min-[1200px]:left-3 min-[1200px]:z-10 min-[1200px]:flex min-[1200px]:max-w-[calc(100%-1.5rem)] min-[1200px]:flex-wrap min-[1200px]:items-center min-[1200px]:gap-1.5' : 'contents'}>
          <EquationChip item={item} row={mode === '3d'} />
          {hud.length > 0 && <dl data-hud className={mode === '3d' ? 'static flex flex-wrap gap-1.5 px-3 pb-1 text-[0.875rem] min-[1200px]:contents' : "absolute top-12 left-3 z-10 grid max-w-[60%] gap-0.5 min-[1200px]:top-[calc(var(--bench-y,78%)+var(--hud-gap,6px))] min-[1200px]:[transform:translateY(var(--hud-up,0%))] min-[1200px]:flex min-[1200px]:max-w-[calc(100%-12rem)] min-[1200px]:flex-wrap min-[1200px]:gap-1.5 min-[1200px]:rounded-none min-[1200px]:border-0 min-[1200px]:bg-transparent min-[1200px]:p-0 rounded-2xl border border-line bg-s2 px-3 py-2 text-[0.875rem] max-[639px]:static max-[639px]:flex max-[639px]:max-w-none max-[639px]:flex-wrap max-[639px]:gap-1.5 max-[639px]:rounded-none max-[639px]:border-0 max-[639px]:bg-transparent max-[639px]:px-3 max-[639px]:py-1"} aria-label="Số liệu hiện tại">
            {shortHud(hud).map((h) => <div key={h.label} className={mode === '3d' ? 'flex shrink-0 gap-1.5 whitespace-nowrap rounded-full border border-line bg-s2 px-2.5 py-0.5' : "flex justify-between gap-3 whitespace-nowrap min-[1200px]:shrink-0 min-[1200px]:gap-1.5 min-[1200px]:rounded-full min-[1200px]:border min-[1200px]:border-line min-[1200px]:bg-s2 min-[1200px]:px-2.5 min-[1200px]:py-0.5 min-[1200px]:text-[0.875rem] max-[639px]:gap-1.5 max-[639px]:rounded-full max-[639px]:border max-[639px]:border-line max-[639px]:bg-s2 max-[639px]:px-2.5 max-[639px]:py-0.5"}><dt className="text-ink-2" title={h.label}>{h.label}</dt><dd className="font-semibold tabular-nums text-ink">{h.value}</dd></div>)}
          </dl>}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 px-3 pb-3 min-[1200px]:absolute min-[1200px]:top-3 min-[1200px]:right-3 min-[1200px]:z-10 min-[1200px]:flex-col min-[1200px]:items-stretch min-[1200px]:rounded-3xl min-[1200px]:bg-s2/70 min-[1200px]:p-1.5 min-[1200px]:backdrop-blur-sm">
            <Button variant="primary" onPress={() => { if (playing) { setPlaying(false); return } if (progress >= 1) setProgress(0); setPlaying(true) }}>
              {playing ? 'Tạm dừng' : progress > 0 && progress < 1 ? 'Tiếp tục' : 'Bắt đầu'}</Button>
            <Button onPress={() => { setProgress(0); setPlaying(true) }}>Làm lại</Button>
            <div role="group" aria-label="Kiểu xem cảnh" className="inline-flex rounded-full border border-line bg-s2 p-0.5">
              <button type="button" aria-label="Xem 2D" aria-pressed={mode === '2d'} className={MODE} onClick={() => { setMode('2d'); save3d('2d') }}>2D</button>
              <button type="button" aria-label="Xem 3D" aria-pressed={mode === '3d'} aria-disabled={!can3d || undefined} aria-describedby={reason3d ? 'xstage-no3d' : undefined} className={MODE}
                onClick={() => { if (!can3d) { setWhy((w) => !w); return } setError3d(false); setMode('3d'); save3d('3d') }}>
                {!can3d && <Icon name="khoa" size={16} />}3D</button>
            </div>
            {mode === '3d' && !error3d && <div className="hidden w-0 min-w-full min-[1200px]:block">{resetView}</div>}
            {mode === '3d' && !error3d && <p className="m-0 hidden w-0 min-w-full px-1 text-[0.875rem] text-ink-2 min-[1200px]:block">{reason3d}</p>}
          </div>
          {(why || error3d || mode === '3d') && <div className="flex min-h-11 items-center justify-between gap-2 pr-3 min-[1200px]:contents"><p id="xstage-no3d" role={error3d ? 'alert' : 'status'} className={`px-4 pb-3 text-[0.875rem] text-ink-2${mode === '3d' && !error3d && !why ? ' min-[1200px]:hidden' : ''}`}>{error3d ? 'Không dựng được 3D trên máy này; đã chuyển về 2D.' : reason3d}</p>{mode === '3d' && !error3d && <span className="min-[1200px]:hidden">{resetView}</span>}</div>}
          {mode === '2d' && can3d && <div aria-hidden className="h-11 min-[1200px]:hidden" />}
          {!why && !error3d && mode !== '3d' && reason3d && <p id="xstage-no3d" className="sr-only">{reason3d}</p>}
        </div>
      </div>
      <div className="grid min-w-0 gap-1 min-[1024px]:col-start-1 min-[1200px]:order-1 min-[1200px]:col-start-2 min-[1200px]:rounded-3xl min-[1200px]:bg-s1 min-[1200px]:p-4">
        <label className="flex flex-wrap items-baseline justify-between gap-x-3 text-[0.875rem] text-ink-2">
          <span>Thời gian: <strong className="text-ink">{notes?.stageName ?? '…'}</strong> · {sec} giây</span>
          {progress === 0 && !playing && <span>Bấm “Bắt đầu” để xem phản ứng.</span>}
          <input type="range" min={0} max={1} step={0.01} value={progress} aria-valuetext={notes?.stageName} aria-label="Thanh thời gian"
            onChange={(e) => { setPlaying(false); setProgress(e.currentTarget.valueAsNumber) }} className="mt-1 h-11 w-full min-h-11 accent-accent" />
        </label>
        <div className="flex justify-between text-[0.8125rem] text-ink-2" aria-hidden="true">{['Trước', 'Trong', 'Sau'].map((m, i) => <span key={m} className={notes?.stage === i ? 'font-bold text-ink' : ''}>{m}</span>)}</div>
      </div>
      <div className="xs-right grid min-w-0 content-start gap-3 min-[1200px]:contents min-[1024px]:col-start-2 min-[1024px]:row-start-2 min-[1024px]:row-span-3">{children}
        {phase && <p aria-live="polite" className="v3-native m-0 rounded-3xl bg-s1 px-4 py-3 text-ink"><strong>Đang xảy ra: </strong>{phase}</p>}
      </div>
    </section>
  )
}
