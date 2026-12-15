import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { LibraryItem } from '../contract'
import { Bench } from './bench'
import { LibraryTab } from './library-tab'
import { SAMPLE, Steps } from './steps'
import './shell.css'

export const TABS = ['Thư viện', 'Dụng cụ', 'Luyện tập', 'Bài tính', 'Tiến độ', 'Dành cho giáo viên'] as const

type Open = { kind: 'steps'; title: string } | { kind: 'bench' } | null

export function Shell() {
  const [tab, setTab] = useState(0)
  const [open, setOpen] = useState<Open>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  function onKey(e: KeyboardEvent, i: number) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (i + d + TABS.length) % TABS.length
    setTab(n); refs.current[n]?.focus()
  }

  return (
    <div className="shell">
      <header><h1>ChemQuest 3D</h1><p>Phòng thí nghiệm Hóa học ảo · lớp 10–12</p></header>
      <div role="tablist" aria-label="Chức năng" className="tabs">
        {TABS.map((t, i) => (
          <button key={t} role="tab" id={`tab-${i}`} aria-selected={tab === i} aria-controls="panel" tabIndex={tab === i ? 0 : -1}
            ref={(el) => { refs.current[i] = el }} onClick={() => setTab(i)} onKeyDown={(e) => onKey(e, i)}>{t}</button>
        ))}
      </div>
      <main id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab !== 0 ? <p className="soon" role="status">“{TABS[tab]}” đang chuyển từ bản phát thảo.</p>
          : open ? (
            <>
              <button type="button" className="back" onClick={() => setOpen(null)}>← Về thư viện</button>
              {open.kind === 'bench' ? <Bench /> : <Steps title={open.title} sample={open.title === SAMPLE.title} />}
            </>
          ) : <LibraryTab onOpen={(i: LibraryItem) => setOpen({ kind: 'steps', title: i.name })} onOpenBench={() => setOpen({ kind: 'bench' })} />}
      </main>
    </div>
  )
}
