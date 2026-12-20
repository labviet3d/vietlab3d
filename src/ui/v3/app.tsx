import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { LibraryItem } from '../../contract'
import type { IconName } from '../icons'
import { Icon } from '../icons'
import { ChatPanel } from '../chat'
import { getLibraryItems } from '../library-data'
import { ProgressTab } from '../progress-tab'
import { CalcTab, PracticeTab } from '../quiz'
import { Steps } from '../steps'
import { TeacherTab } from '../teacher-tab'
import { Bench, BenchGate, BenchGuard, BENCH_ITEMS } from './bench-gate'
import type { Open } from './bench-gate'
import { Button, Sheet } from './index'
import { LibraryV3 } from './library'
import { PathTab } from './path-tab'
import { ripple } from './press'
import { ThemeToggle } from './theme-toggle'
import { FxAdvice, FxProvider, FxToggle } from './fx'
import '../tokens.css'
import '../shell.css'
import '../kit/kit.css'
import './tailwind.css'

const ApparatusTab = lazy(() => import('../apparatus-tab').then((m) => ({ default: m.ApparatusTab })))

const TABS = [
  { id: 'lotrinh', label: 'Lộ trình', icon: 'lotrinh', main: true },
  { id: 'thuvien', label: 'Thư viện', icon: 'thuvien', main: true },
  { id: 'luyentap', label: 'Luyện tập', icon: 'luyentap', main: true },
  { id: 'tiendo', label: 'Tiến độ', icon: 'tiendo', main: true },
  { id: 'dungcu', label: 'Dụng cụ', icon: 'dungcu', main: false },
  { id: 'baitinh', label: 'Bài tính', icon: 'baitinh', main: false },
  { id: 'giaovien', label: 'Giáo viên', icon: 'giaovien', main: false },
] as const satisfies readonly { id: string; label: string; icon: IconName; main: boolean }[]
type TabId = typeof TABS[number]['id']

const NAV_ITEM = 'v3-press flex bg-transparent min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 text-ink-2 outline-none focus-visible:outline-3 focus-visible:outline-focus aria-selected:border-accent aria-selected:bg-sel aria-selected:font-semibold aria-selected:text-ink'

/** Khung ứng dụng v3: thanh trên + (màn rộng) thanh bên đủ 7 mục; (điện thoại) thanh dưới 4 mục chính + "Thêm". */
export function AppV3() {
  const [tab, setTab] = useState<TabId>('lotrinh')
  const [from, setFrom] = useState<TabId>('lotrinh')
  const [more, setMore] = useState(false)
  const [present, setPresent] = useState(false)
  const [open, setOpen] = useState<Open>(() => {
    const code = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('open') // liên kết nhanh cho giáo viên và ảnh kiểm
    const item = code ? getLibraryItems().find((i) => i.code === code) : undefined
    return item ? { kind: 'steps', item } : null
  })
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const go = (id: TabId) => { setTab(id); setOpen(null); setMore(false) }
  const openItem = (i: LibraryItem) => { setFrom(tab === 'lotrinh' ? 'lotrinh' : 'thuvien'); setTab(tab === 'lotrinh' ? 'lotrinh' : 'thuvien'); setOpen({ kind: 'steps', item: i }) }

  useEffect(() => {
    if (!present) return
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setPresent(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [present])

  function onKey(e: KeyboardEvent, i: number) {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + TABS.length) % TABS.length
    go(TABS[n].id); refs.current[n]?.focus()
  }

  const backBtn = <Button variant="ghost" onPress={() => setOpen(null)}>← {from === 'lotrinh' ? 'Về lộ trình' : 'Về thư viện'}</Button>
  const content = open
    ? <div>{open.kind === 'bench'
        ? <><div>{backBtn}</div><BenchGate><BenchGuard><Suspense fallback={<p role="status">Đang tải 3D…</p>}><Bench initial={open.initial} /></Suspense></BenchGuard></BenchGate></>
        : <Steps key={open.item.code} item={open.item} onClose={() => setOpen(null)} back={backBtn}
            onBench={BENCH_ITEMS[open.item.code] ? () => setOpen({ kind: 'bench', initial: BENCH_ITEMS[open.item.code] }) : undefined} />}</div>
    : tab === 'lotrinh' ? <PathTab onOpen={openItem} onLibrary={() => go('thuvien')} />
    : tab === 'thuvien' ? <LibraryV3 onOpen={openItem} onOpenBench={() => setOpen({ kind: 'bench' })} />
    : tab === 'dungcu' ? <Suspense fallback={<p role="status">Đang tải…</p>}><ApparatusTab /></Suspense>
    : tab === 'luyentap' ? <PracticeTab /> : tab === 'baitinh' ? <CalcTab /> : tab === 'tiendo' ? <ProgressTab /> : <TeacherTab onPresent={() => setPresent(true)} />

  return <FxProvider><div className={`v3 min-h-dvh bg-s0 text-ink${present ? ' present' : ''}`}>
    <a href="#panel" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:border-2 focus:border-accent focus:bg-s2 focus:px-4 focus:py-3 focus:font-bold focus:text-ink">Bỏ qua tới nội dung chính</a>
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-s1 px-4 py-2">
      <div className="min-w-0"><h1 className="truncate text-xl leading-tight font-bold">ChemQuest 3D</h1><p className="hidden text-[0.8125rem] text-ink-2 min-[900px]:block">Phòng thí nghiệm Hóa học · lớp 10–12</p></div>
      <div className="flex items-center gap-2">
        <span className="hidden min-[900px]:inline"><Button onPress={() => setPresent(!present)}>{present ? 'Thoát trình chiếu (Esc)' : 'Chế độ trình chiếu'}</Button></span>
        <FxAdvice />
        <span className="hidden min-[900px]:inline"><FxToggle /></span>
        <ThemeToggle />
      </div>
    </header>
    <div className="min-[900px]:grid min-[900px]:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Khu vực học tập" className="hidden border-r border-line bg-s1 p-3 min-[900px]:block min-[900px]:sticky min-[900px]:top-[57px] min-[900px]:h-[calc(100dvh-57px)]">
        <div role="tablist" aria-orientation="vertical" className="grid gap-1">
          {TABS.map((t, i) => <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1} aria-controls="panel"
            ref={(el) => { refs.current[i] = el }} onClick={() => go(t.id)} onKeyDown={(e) => onKey(e, i)} onPointerDown={ripple} className={NAV_ITEM}><Icon name={t.icon} size={20} />{t.label}</button>)}
        </div>
      </nav>
      <main id="panel" tabIndex={-1} role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0 p-4 pb-28 min-[900px]:px-6 min-[900px]:pt-3 min-[900px]:pb-6">{content}</main>
    </div>
    <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-s1 min-[900px]:hidden">
      {TABS.filter((t) => t.main).map((t) => <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)} onPointerDown={ripple}
        className="v3-press flex min-h-14 bg-transparent cursor-pointer flex-col items-center justify-center gap-0.5 text-[0.75rem] text-ink-2 outline-none aria-[current=page]:font-bold aria-[current=page]:text-accent focus-visible:outline-3 focus-visible:outline-focus"><Icon name={t.icon} size={22} />{t.label}</button>)}
      <button type="button" onClick={() => setMore(true)} onPointerDown={ripple} aria-haspopup="dialog" className="v3-press flex min-h-14 bg-transparent cursor-pointer flex-col items-center justify-center gap-0.5 text-[0.75rem] text-ink-2 outline-none focus-visible:outline-3 focus-visible:outline-focus"><Icon name="them" size={22} />Thêm</button>
    </nav>
    <Sheet isOpen={more} onOpenChange={setMore} title="Thêm" theme={typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}>
      <div className="grid gap-2">{TABS.filter((t) => !t.main).map((t) => <Button key={t.id} icon={t.icon} onPress={() => go(t.id)}>{t.label}</Button>)}
        <span className="min-[900px]:hidden"><Button onPress={() => { setMore(false); window.dispatchEvent(new Event('cq:open-chat')) }}>Hỏi đáp</Button></span>
        <span className="min-[900px]:hidden"><Button onPress={() => { setMore(false); setPresent(!present) }}>Chế độ trình chiếu</Button></span>
        <span className="min-[900px]:hidden"><FxToggle /></span></div>
    </Sheet>
    <ChatPanel onOpenItem={openItem} onOpenLibrary={() => go('thuvien')} />
  </div></FxProvider>
}
