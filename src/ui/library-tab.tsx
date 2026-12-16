import { useEffect, useMemo, useState } from 'react'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { filter, LEVELS, tree as buildTree } from '../core/library'
import type { LibraryFilter } from '../core/library'
import { GROUPS, GROUP_ORDER, groupOf } from './groups'
import type { GroupId } from './groups'
import { Icon } from './icons'
import { listRecords } from './progress'

const KIND_VI = { hazard: 'Hồ sơ nguy hiểm', teach: 'Dạy học' } as const

const items = raw as LibraryItem[]

type Status = 'chuaxem' | 'daxem' | 'hoanthanh'
const STATUS = { chuaxem: 'Chưa khám phá', daxem: 'Đã xem', hoanthanh: 'Hoàn thành' } as const

/** Trạng thái từng thẻ từ tiến độ cục bộ: có dự đoán/luyện tập → hoàn thành; chỉ có lượt xem → đã xem. */
function useStatus(): Record<string, Status> {
  const [m, setM] = useState<Record<string, Status>>({})
  useEffect(() => {
    listRecords().then((rs) => {
      const out: Record<string, Status> = {}
      for (const r of rs) out[r.code] = r.type === 'view' ? out[r.code] ?? 'daxem' : 'hoanthanh'
      setM(out)
    }).catch(() => {})
  }, [])
  return m
}

const NARR_KEY = 'cq-narration-off'
const readOff = () => { try { return localStorage.getItem(NARR_KEY) === '1' } catch { return false } }
function Narration() {
  const [off, setOff] = useState(readOff)
  const toggle = () => { const v = !off; setOff(v); try { localStorage.setItem(NARR_KEY, v ? '1' : '0') } catch { /* không lưu được thì chỉ đổi tạm */ } }
  return (
    <div className="narr">
      {!off && <p>Chọn một điểm đến trên Hải đồ để bắt đầu chuyến khám phá của bạn.</p>}
      <button type="button" className="link" onClick={toggle} aria-pressed={off}>{off ? 'Bật lời dẫn' : 'Tắt lời dẫn'}</button>
    </div>
  )
}

function Card({ i, status, onOpen }: { i: LibraryItem; status: Status; onOpen: (item: LibraryItem) => void }) {
  const g = GROUPS[groupOf(i)], danger = i.level >= 3
  return (
    <li className="card" style={{ '--gc': g.color } as React.CSSProperties}>
      <button type="button" onClick={() => onOpen(i)}>
        <span className="chip group"><Icon name={g.icon} size={16} />{g.label}</span>
        <strong>{i.name}</strong>
        <span className="meta">{i.code} · Lớp {i.grade} · {KIND_VI[i.kind]}</span>
        <span className="foot">
          <span className={`badge lv${i.level}`} title={LEVELS[i.level].code}>{danger && <Icon name="nguyhiem" size={16} />}Mức {i.level} · {LEVELS[i.level].label}</span>
          <span className={`chip st ${status}`}><Icon name={status} size={16} />{STATUS[status]}</span>
        </span>
      </button>
    </li>
  )
}

export function LibraryTab({ onOpen, onOpenBench }: { onOpen: (item: LibraryItem) => void; onOpenBench: () => void }) {
  const [f, setF] = useState<LibraryFilter>({ q: '' })
  const [group, setGroup] = useState<GroupId | null>(null)
  const status = useStatus()
  const set = (patch: Partial<LibraryFilter>) => setF((p) => ({ ...p, ...patch }))
  const shown = useMemo(() => filter(items, f).filter((i) => !group || groupOf(i) === group), [f, group])
  const byGroup = useMemo(() => GROUP_ORDER.map((id) => ({ id, list: shown.filter((i) => groupOf(i) === id) })).filter((x) => x.list.length), [shown])
  // cây theo bộ lọc không tính chương/bài để người dùng đổi được chương
  const tree = useMemo(() => buildTree(filter(items, { ...f, chapter: undefined, lesson: undefined })), [f])
  const num = (v: string) => (v ? Number(v) : undefined)

  return (
    <div className="lib">
      <Narration />
      <div className="filters" role="search">
        <label>Tìm kiếm<input type="search" value={f.q} onChange={(e) => set({ q: e.currentTarget.value })} placeholder="Tên, mã, phương trình…" /></label>
        <label>Lớp<select value={f.grade ?? ''} onChange={(e) => set({ grade: num(e.currentTarget.value), chapter: undefined, lesson: undefined })}>
          <option value="">Tất cả</option>{[10, 11, 12].map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
        <label>Mức<select value={f.level ?? ''} onChange={(e) => set({ level: num(e.currentTarget.value) })}>
          <option value="">Tất cả</option>{Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <label>Loại<select value={f.kind ?? ''} onChange={(e) => set({ kind: (e.currentTarget.value || undefined) as LibraryFilter['kind'] })}>
          <option value="">Tất cả</option>{Object.entries(KIND_VI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button type="button" onClick={() => { setF({ q: '' }); setGroup(null) }}>Xóa bộ lọc</button>
      </div>
      <div className="groups" role="group" aria-label="Vùng đất (nhóm chất)">
        <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>Tất cả vùng</button>
        {GROUP_ORDER.map((id) => (
          <button key={id} type="button" aria-pressed={group === id} style={{ '--gc': GROUPS[id].color } as React.CSSProperties}
            onClick={() => setGroup(group === id ? null : id)}><Icon name={GROUPS[id].icon} size={16} />{GROUPS[id].label}</button>
        ))}
      </div>
      <div className="lib-body">
        <nav className="tree" aria-label="Lớp, chương, bài">
          {Object.entries(tree).map(([g, chapters]) => { const grade = Number(g); return (
            <details key={grade} open={f.grade === grade}>
              <summary>Lớp {grade}</summary>
              {Object.entries(chapters).map(([chapter, lessons]) => (
                <details key={chapter} open={f.chapter === chapter}>
                  <summary><button type="button" aria-pressed={f.chapter === chapter && !f.lesson}
                    onClick={() => set({ grade, chapter, lesson: undefined })}>{chapter}</button></summary>
                  <ul>{Object.entries(lessons).map(([lesson, list]) => (
                    <li key={lesson}><button type="button" aria-pressed={f.lesson === lesson}
                      onClick={() => set({ grade, chapter, lesson })}>{lesson} ({list.length})</button></li>
                  ))}</ul>
                </details>
              ))}
            </details>
          )})}
        </nav>
        <div>
          <p role="status">{shown.length} / {items.length} thí nghiệm</p>
          <ul className="cards">
            <li className="card pinned"><button type="button" onClick={onOpenBench}>
              <strong>Bàn thí nghiệm 3D</strong><span className="meta">Kim loại + HCl, Cu + HNO₃ (bản hiện có)</span></button></li>
          </ul>
          {shown.length === 0 && (
            <div className="empty" role="status">
              <p><strong>Không có thí nghiệm nào khớp bộ lọc.</strong></p>
              <p>Thử bỏ bớt bộ lọc, đổi từ khóa hoặc chọn “Tất cả vùng”.</p>
              <button type="button" onClick={() => { setF({ q: '' }); setGroup(null) }}>Xóa bộ lọc</button>
            </div>
          )}
          {(group ? [{ id: group, list: shown }] : byGroup).filter((x) => x.list.length).map(({ id, list }) => (
            <section key={id} className="region" aria-labelledby={`region-${id}`} style={{ '--gc': GROUPS[id].color } as React.CSSProperties}>
              <h3 id={`region-${id}`}><Icon name={GROUPS[id].icon} size={22} />{GROUPS[id].label} <span className="count">{list.length}</span></h3>
              <ul className="cards">{list.map((i) => <Card key={i.code} i={i} status={status[i.code] ?? 'chuaxem'} onOpen={onOpen} />)}</ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
