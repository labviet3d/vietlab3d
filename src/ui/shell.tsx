import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import type { LibraryItem, ReactionInput } from '../contract'
const ApparatusTab = lazy(() => import('./apparatus-tab').then((m) => ({ default: m.ApparatusTab })))
const KitV3 = lazy(() => import('./v3/kit-page'))
export const Bench = lazy(() => import('./bench').then((m) => ({ default: m.Bench })))
import { ChatPanel } from './chat'
import { LibraryTab } from './library-tab'
import { ProgressTab } from './progress-tab'
import { CalcTab, PracticeTab } from './quiz'
import { getLibraryItems } from './library-data'
import { canUse3D } from '../scene/registry'
import { Steps } from './steps'
import { TeacherTab } from './teacher-tab'
import { ThemeSwitch } from './kit/theme-switch'
const KitShowcase = lazy(() => import('./kit/showcase').then((m) => ({ default: m.KitShowcase })))
import './tokens.css'
import './shell.css'
import './kit/kit.css'

export const TABS = ['Thư viện', 'Dụng cụ', 'Luyện tập', 'Bài tính', 'Tiến độ', 'Giáo viên'] as const

export type Open = { kind: 'steps'; item: LibraryItem } | { kind: 'bench'; initial?: Partial<ReactionInput> } | null

// Mục thư viện có mô phỏng 3D riêng (engine Cu + HNO₃). Còn lại dùng khung 5 bước.
export const BENCH_ITEMS: Record<string, Partial<ReactionInput>> = {
  'HH11-NS-008': { experiment: 'cu-hno3-conc', metal: 'Cu', vHCl: 10, mZn: 1 },
  'HH11-NS-009': { experiment: 'cu-hno3-dilute', metal: 'Cu', vHCl: 10, mZn: 1 },
}

/** Cùng quy tắc với Stage: máy yếu không tự tải 3D nặng; em tự bấm 'Thử bật 3D' (?3d=1 vẫn ép bật). */
export function BenchGate({ children }: { children: ReactNode }) {
  const [force, setForce] = useState(false)
  if (canUse3D() || force) return <>{children}</>
  return <div role="status"><p>Máy này được coi là máy yếu nên bàn thí nghiệm 3D đang tắt cho nhẹ. Em có thể xem thí nghiệm ở khung 5 bước (2D).</p>
    <button type="button" onClick={() => setForce(true)}>Thử bật 3D</button></div>
}

/** Bàn thí nghiệm 3D cũ ném lỗi khi máy không tạo được WebGL: không để cả ứng dụng trắng trang. */
export class BenchGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p role="alert">Máy này không dựng được cảnh 3D (thiếu WebGL). Em xem thí nghiệm ở khung 5 bước (2D) nhé.</p>
      : this.props.children
  }
}

export function Shell() {
  const showKit3 = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('kit3')
  const showKit = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('kit')
  const [tab, setTab] = useState(0)
  // ?open=<mã thí nghiệm> mở thẳng khung 5 bước (liên kết nhanh cho giáo viên và để chụp ảnh kiểm); mã lạ bị bỏ qua.
  const [open, setOpen] = useState<Open>(() => {
    const code = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('open')
    const item = code ? getLibraryItems().find((i) => i.code === code) : undefined
    return item ? { kind: 'steps', item } : null
  })
  const [present, setPresent] = useState(false)
  const openItem = (i: LibraryItem) => { setTab(0); setOpen({ kind: 'steps', item: i }) }
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  function onKey(e: KeyboardEvent, i: number) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (i + d + TABS.length) % TABS.length
    setTab(n); refs.current[n]?.focus()
  }

  useEffect(() => {
    if (!present) return
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setPresent(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [present])

  if (showKit3) return <Suspense fallback={<p role="status">Đang mở bộ thành phần v3…</p>}><KitV3 /></Suspense>
  if (showKit) return <Suspense fallback={<p role="status">Đang mở bộ linh kiện…</p>}><KitShowcase /></Suspense>

  const experimentScreen = tab === 0 && open?.kind === 'steps'
  return (
    <div className={`${present ? 'shell present' : 'shell'} ${tab === 0 && !open ? 'library-shell' : ''} ${experimentScreen ? 'experiment-shell' : ''}`}>
      <header className="shell__header">
        <div className="shell__brand"><h1>ChemQuest 3D</h1><p>Phòng thí nghiệm Hóa học · lớp 10–12</p></div>
        <div className="shell__header-actions"><button type="button" aria-label={present ? 'Thoát trình chiếu' : 'Chế độ trình chiếu'} aria-pressed={present} onClick={() => setPresent(!present)}>
          <span className="shell__present-full">{present ? 'Thoát trình chiếu (Esc)' : 'Chế độ trình chiếu'}</span>
          <span className="shell__present-short">{present ? 'Thoát' : 'Trình chiếu'}</span></button><ThemeSwitch /></div>
      </header>
      <nav role="tablist" aria-label="Khu vực học tập" className="tabs shell__nav">
        {TABS.map((t, i) => (
          <button key={t} role="tab" id={`tab-${i}`} aria-selected={tab === i} aria-controls="panel" tabIndex={tab === i ? 0 : -1}
            ref={(el) => { refs.current[i] = el }} onClick={() => setTab(i)} onKeyDown={(e) => onKey(e, i)}>{t}</button>
        ))}
      </nav>
      <main id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="shell__main">
        {tab === 1 ? <Suspense fallback={<p role="status">Đang tải…</p>}><ApparatusTab /></Suspense>
          : tab === 2 ? <PracticeTab />
          : tab === 3 ? <CalcTab />
          : tab === 4 ? <ProgressTab />
          : tab === 5 ? <TeacherTab onPresent={() => setPresent(true)} />
          : tab !== 0 ? <p className="soon" role="status">“{TABS[tab]}” đang chuyển từ bản phát thảo.</p>
          : open ? (
            <>
              <button type="button" className="back" onClick={() => setOpen(null)}>← Về thư viện</button>
              {open.kind === 'bench' ? <BenchGate><BenchGuard><Suspense fallback={<p role="status">Đang tải 3D…</p>}><Bench initial={open.initial} /></Suspense></BenchGuard></BenchGate> : <Steps key={open.item.code} item={open.item} onClose={() => setOpen(null)}
                  onBench={BENCH_ITEMS[open.item.code] ? () => setOpen({ kind: 'bench', initial: BENCH_ITEMS[open.item.code] }) : undefined} />}
            </>
          ) : <LibraryTab onOpen={openItem} onOpenBench={() => setOpen({ kind: 'bench' })} />}
      </main>
      <ChatPanel onOpenItem={openItem} onOpenLibrary={() => { setTab(0); setOpen(null) }} />
    </div>
  )
}
