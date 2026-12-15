import { useMemo, useState } from 'react'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { buildTree, filterLibrary, KIND_VI, LEVEL_VI } from './library-filter'
import type { LibraryFilter } from './library-filter'

const items = raw as LibraryItem[]

export function LibraryTab({ onOpen, onOpenBench }: { onOpen: (item: LibraryItem) => void; onOpenBench: () => void }) {
  const [f, setF] = useState<LibraryFilter>({ q: '' })
  const set = (patch: Partial<LibraryFilter>) => setF((p) => ({ ...p, ...patch }))
  const shown = useMemo(() => filterLibrary(items, f), [f])
  // cây theo bộ lọc không tính chương/bài để người dùng đổi được chương
  const tree = useMemo(() => buildTree(filterLibrary(items, { ...f, chapter: undefined, lesson: undefined })), [f])
  const num = (v: string) => (v ? Number(v) : undefined)

  return (
    <div className="lib">
      <div className="filters" role="search">
        <label>Tìm kiếm<input type="search" value={f.q} onChange={(e) => set({ q: e.currentTarget.value })} placeholder="Tên, mã, phương trình…" /></label>
        <label>Lớp<select value={f.grade ?? ''} onChange={(e) => set({ grade: num(e.currentTarget.value), chapter: undefined, lesson: undefined })}>
          <option value="">Tất cả</option>{[10, 11, 12].map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
        <label>Mức<select value={f.level ?? ''} onChange={(e) => set({ level: num(e.currentTarget.value) })}>
          <option value="">Tất cả</option>{Object.entries(LEVEL_VI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Loại<select value={f.kind ?? ''} onChange={(e) => set({ kind: e.currentTarget.value || undefined })}>
          <option value="">Tất cả</option>{Object.entries(KIND_VI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button type="button" onClick={() => setF({ q: '' })}>Xóa bộ lọc</button>
      </div>
      <div className="lib-body">
        <nav className="tree" aria-label="Lớp, chương, bài">
          {[...tree].sort(([a], [b]) => a - b).map(([grade, chapters]) => (
            <details key={grade} open={f.grade === grade}>
              <summary>Lớp {grade}</summary>
              {[...chapters].map(([chapter, lessons]) => (
                <details key={chapter} open={f.chapter === chapter}>
                  <summary><button type="button" aria-pressed={f.chapter === chapter && !f.lesson}
                    onClick={() => set({ grade, chapter, lesson: undefined })}>{chapter}</button></summary>
                  <ul>{[...lessons].map(([lesson, n]) => (
                    <li key={lesson}><button type="button" aria-pressed={f.lesson === lesson}
                      onClick={() => set({ grade, chapter, lesson })}>{lesson} ({n})</button></li>
                  ))}</ul>
                </details>
              ))}
            </details>
          ))}
        </nav>
        <div>
          <p role="status">{shown.length} / {items.length} thí nghiệm</p>
          <ul className="cards">
            <li className="card pinned"><button type="button" onClick={onOpenBench}>
              <strong>Bàn thí nghiệm 3D</strong><span>Kim loại + HCl, Cu + HNO₃ (bản hiện có)</span></button></li>
            {shown.map((i) => (
              <li key={i.code} className="card"><button type="button" onClick={() => onOpen(i)}>
                <strong>{i.name}</strong>
                <span>{i.code} · Lớp {i.grade} · {KIND_VI[i.kind]}</span>
                <span className={`badge lv${i.level}`}>{i.label} · {LEVEL_VI[i.level]}</span>
              </button></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
