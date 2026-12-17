import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import type { GroupName, LibraryItem } from '../contract'
import { filter, LEVELS, tree as buildTree } from '../core/library'
import type { LibraryFilter } from '../core/library'
import { KitButton, KitCard, SafetyBanner, SubstanceGroup } from './kit'
import { GROUPS, GROUP_ORDER, groupOf } from './groups'
import type { GroupId } from './groups'
import { Icon } from './icons'
import { listRecords } from './progress'
import { getLibraryItems } from './library-data'
import './library.css'

const KIND_VI = { hazard: 'Hồ sơ nguy hiểm', teach: 'Dạy học' } as const
const items = getLibraryItems()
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
  const toggle = () => { const v = !off; setOff(v); try { localStorage.setItem(NARR_KEY, v ? '1' : '0') } catch { /* chỉ đổi tạm trong phiên */ } }
  return <div className="narr">
    {!off && <p>Tìm theo tên, hoặc chọn nhóm chất.</p>}
    <KitButton className="narr__toggle" aria-pressed={off} onPress={toggle}>{off ? 'Bật lời dẫn' : 'Tắt lời dẫn'}</KitButton>
  </div>
}

function ItemCard({ item, status, onOpen }: { item: LibraryItem; status: Status; onOpen: (item: LibraryItem) => void }) {
  const mainGroup = groupOf(item), groupStyle = { '--gc': GROUPS[mainGroup].color } as CSSProperties
  return <li className="experiment-card" style={groupStyle}>
    <KitCard title={item.name} description={`${item.code} · Lớp ${item.grade} · ${KIND_VI[item.kind]}`}>
      {item.level >= 2 && <SafetyBanner level={item.level} title={item.level >= 3 ? 'Chỉ xem mô phỏng' : 'Cần giám sát'}>
        {item.level >= 3 ? 'Không tự tiến hành thí nghiệm này.' : 'Cần giáo viên giám sát.'}
      </SafetyBanner>}
      <div className="experiment-card__labels">
        <SubstanceGroup group={mainGroup} />
        {(item.groups?.length ?? 0) > 1 && <span className="group-also">Cũng thuộc: {item.groups!.filter((g) => g !== GROUPS[mainGroup].label).join(', ')}</span>}
        {item.groupReviewed === false && <span className="group-review">chờ giáo viên duyệt</span>}
      </div>
      <div className="experiment-card__meta">
        {item.level === 1 && <span className={`badge lv${item.level}`}>Mức {item.level} · {LEVELS[item.level].label}</span>}
        <span className={`chip st ${status}`}><Icon name={status} size={16} />{STATUS[status]}</span>
      </div>
      <KitButton variant="primary" className="experiment-card__open" onPress={() => onOpen(item)}>Làm thí nghiệm</KitButton>
    </KitCard>
  </li>
}

export function LibraryTab({ onOpen, onOpenBench }: { onOpen: (item: LibraryItem) => void; onOpenBench: () => void }) {
  const [f, setF] = useState<LibraryFilter>({ q: '' })
  const [group, setGroup] = useState<GroupId | null>(null)
  const status = useStatus()
  const set = (patch: Partial<LibraryFilter>) => setF((p) => ({ ...p, ...patch }))
  const shown = useMemo(() => filter(items, f).filter((i) => !group || (i.groups ?? []).includes(GROUPS[group].label as GroupName)), [f, group])
  const byGroup = useMemo(() => GROUP_ORDER.map((id) => ({ id, list: shown.filter((i) => groupOf(i) === id) })).filter((x) => x.list.length), [shown])
  const tree = useMemo(() => buildTree(filter(items, { ...f, chapter: undefined, lesson: undefined })), [f])
  const num = (v: string) => (v ? Number(v) : undefined)
  const reset = () => { setF({ q: '' }); setGroup(null) }
  const hasFilters = Boolean(f.q || f.grade || f.level || f.kind || f.chapter || f.lesson || group)

  return <div className="library-page">
    <header className="library-heading">
      <div><p className="library-kicker">Hóa học lớp 10–12</p><h2>Thư viện thí nghiệm</h2></div>
      <KitButton className="library-bench" aria-label="Bàn thí nghiệm" onPress={onOpenBench}><Icon name="baso" size={18} /><span className="library-bench__label">Bàn thí nghiệm</span></KitButton>
    </header>
    <Narration />

    <section className="library-filters" aria-label="Lọc thí nghiệm">
      <label className="library-search">Tìm thí nghiệm
        <input type="search" value={f.q} onChange={(e) => set({ q: e.currentTarget.value })} placeholder="Tên, mã hoặc phương trình" />
      </label>
      <details className="library-advanced">
        <summary>{f.grade || f.level || f.kind ? 'Bộ lọc thêm đang áp dụng' : 'Lọc thêm theo lớp, mức an toàn hoặc loại'}</summary>
        <div className="library-advanced__fields">
          <label>Lớp<select value={f.grade ?? ''} onChange={(e) => set({ grade: num(e.currentTarget.value), chapter: undefined, lesson: undefined })}>
            <option value="">Tất cả lớp</option>{[10, 11, 12].map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
          <label>Mức an toàn<select value={f.level ?? ''} onChange={(e) => set({ level: num(e.currentTarget.value) })}>
            <option value="">Tất cả mức</option>{Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>Mức {k} · {v.label}</option>)}</select></label>
          <label>Loại<select value={f.kind ?? ''} onChange={(e) => set({ kind: (e.currentTarget.value || undefined) as LibraryFilter['kind'] })}>
            <option value="">Tất cả loại</option>{Object.entries(KIND_VI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
      </details>
      <KitButton className="library-safe-filter" aria-pressed={f.level === 1}
        aria-label="Lọc thí nghiệm mức 1, An toàn minh họa"
        onPress={() => set({ level: f.level === 1 ? undefined : 1 })}>Mức 1 · An toàn minh họa</KitButton>
      {hasFilters && <KitButton className="library-reset" onPress={reset}>Xóa bộ lọc</KitButton>}
    </section>

    <section className="library-groups" aria-labelledby="library-groups-title">
      <div className="library-section-heading"><div><p className="library-kicker">Lọc theo loại chất</p><h3 id="library-groups-title">Nhóm chất</h3></div>
        <p>Một thí nghiệm có thể thuộc nhiều nhóm.</p></div>
      <div className="groups" role="group" aria-label="Lọc theo nhóm chất">
        <KitButton aria-pressed={group === null} onPress={() => setGroup(null)}>Tất cả nhóm</KitButton>
        {GROUP_ORDER.map((id) => <KitButton key={id} aria-pressed={group === id} style={{ '--gc': GROUPS[id].color } as CSSProperties}
          onPress={() => setGroup(group === id ? null : id)}><Icon name={GROUPS[id].icon} size={18} />{GROUPS[id].label}</KitButton>)}
      </div>
    </section>

    <details className="curriculum-filter">
      <summary>Lọc theo lớp, chương và bài</summary>
      <nav className="tree" aria-label="Lớp, chương, bài">
        {Object.entries(tree).map(([g, chapters]) => { const grade = Number(g); return <details key={grade} open={f.grade === grade}>
          <summary>Lớp {grade}</summary>
          {Object.entries(chapters).map(([chapter, lessons]) => <details key={chapter} open={f.chapter === chapter}>
            <summary><KitButton aria-pressed={f.chapter === chapter && !f.lesson} onPress={() => set({ grade, chapter, lesson: undefined })}>{chapter}</KitButton></summary>
            <ul>{Object.entries(lessons).map(([lesson, list]) => <li key={lesson}>
              <KitButton aria-pressed={f.lesson === lesson} onPress={() => set({ grade, chapter, lesson })}>{lesson} ({list.length})</KitButton>
            </li>)}</ul>
          </details>)}
        </details>})}
      </nav>
    </details>

    <div className="library-results">
      <p className="library-count" role="status" aria-live="polite">{shown.length} / {items.length} thí nghiệm</p>
      {shown.length === 0 ? <div className="empty" role="status">
        <h3>Không có thí nghiệm khớp bộ lọc</h3><p>Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><KitButton onPress={reset}>Xóa bộ lọc</KitButton>
      </div> : (group ? [{ id: group, list: shown }] : byGroup).map(({ id, list }) => <section key={id} className="region" aria-labelledby={`region-${id}`} style={{ '--gc': GROUPS[id].color } as CSSProperties}>
        <header className="region-heading"><h3 id={`region-${id}`}><SubstanceGroup group={id} /></h3><span className="count">{list.length} thí nghiệm</span></header>
        <ul className="cards">{list.map((item) => <ItemCard key={`${id}-${item.code}`} item={item} status={status[item.code] ?? 'chuaxem'} onOpen={onOpen} />)}</ul>
      </section>)}
    </div>
  </div>
}
