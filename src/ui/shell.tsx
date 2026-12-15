import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { LibraryItem } from '../contract'
import { Bench } from './bench'
import { LibraryTab } from './library-tab'
import { ProgressTab } from './progress-tab'
import { Steps } from './steps'
import { TeacherTab } from './teacher-tab'
import './shell.css'

export const TABS = ['Thư viện', 'Dụng cụ', 'Luyện tập', 'Bài tính', 'Tiến độ', 'Dành cho giáo viên'] as const

type Open = { kind: 'steps'; item: LibraryItem } | { kind: 'bench' } | null

export function Shell() {
  const [tab, setTab] = useState(0)
  const [open, setOpen] = useState<Open>(null)
  const [present, setPresent] = useState(false)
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

  return (
    <div className={present ? 'shell present' : 'shell'}>
      <header><h1>ChemQuest 3D</h1><p>Phòng thí nghiệm Hóa học ảo · lớp 10–12</p>
        <button type="button" aria-pressed={present} onClick={() => setPresent(!present)}>
          {present ? 'Thoát trình chiếu (Esc)' : 'Chế độ trình chiếu'}</button></header>
      <div role="tablist" aria-label="Chức năng" className="tabs">
        {TABS.map((t, i) => (
          <button key={t} role="tab" id={`tab-${i}`} aria-selected={tab === i} aria-controls="panel" tabIndex={tab === i ? 0 : -1}
            ref={(el) => { refs.current[i] = el }} onClick={() => setTab(i)} onKeyDown={(e) => onKey(e, i)}>{t}</button>
        ))}
      </div>
      <main id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 4 ? <ProgressTab />
          : tab === 5 ? <TeacherTab onPresent={() => setPresent(true)} />
          : tab !== 0 ? <p className="soon" role="status">“{TABS[tab]}” đang chuyển từ bản phát thảo.</p>
          : open ? (
            <>
              <button type="button" className="back" onClick={() => setOpen(null)}>← Về thư viện</button>
              {open.kind === 'bench' ? <Bench /> : <Steps key={open.item.code} item={open.item} />}
            </>
          ) : <LibraryTab onOpen={(i: LibraryItem) => setOpen({ kind: 'steps', item: i })} onOpenBench={() => setOpen({ kind: 'bench' })} />}
      </main>
    </div>
  )
}
