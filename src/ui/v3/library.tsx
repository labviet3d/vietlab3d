import { useMemo, useState } from 'react'
import type { GroupName, LibraryItem } from '../../contract'
import { filter, LEVELS, tree as buildTree } from '../../core/library'
import type { LibraryFilter } from '../../core/library'
import { GROUPS, GROUP_ORDER, groupOf } from '../groups'
import type { GroupId } from '../groups'
import { Icon } from '../icons'
import { getLibraryItems } from '../library-data'
import { Button, Chip, LevelTag, StatusTag } from './index'
import { ripple } from './press'
import { useExplored } from './use-explored'

const KIND_VI = { hazard: 'Hồ sơ nguy hiểm', teach: 'Dạy học' } as const
const items = getLibraryItems()
// lớp tiện ích phải viết nguyên văn để Tailwind quét được
const GROUP_TEXT: Record<GroupId, string> = { axit: 'text-acid', baso: 'text-base', kimloai: 'text-metal', khi: 'text-gas', muoi: 'text-salt', huuco: 'text-organic', khac: 'text-ink-2' }
const FIELD = 'min-h-11 rounded-xl border border-line-strong bg-s2 px-3 text-ink outline-none focus-visible:outline-3 focus-visible:outline-focus'

function Card({ item, status, onOpen }: { item: LibraryItem; status: ReturnType<typeof useExplored>[string] | undefined; onOpen: (i: LibraryItem) => void }) {
  const main = groupOf(item), also = (item.groups ?? []).filter((g) => g !== GROUPS[main].label)
  return <li>
    <button type="button" onClick={() => onOpen(item)} onPointerDown={ripple}
      className="v3-press grid h-full min-h-11 w-full cursor-pointer content-start gap-2 rounded-2xl border border-line bg-s2 p-3 text-left text-ink outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
      <span className="font-semibold">{item.name}</span>
      <span className="text-[0.8125rem] text-ink-2">{item.code} · Lớp {item.grade} · {KIND_VI[item.kind]}</span>
      <span className="flex flex-wrap items-center gap-2"><LevelTag level={item.level} /><StatusTag status={status ?? 'moi'} /></span>
      <span className={`inline-flex flex-wrap items-center gap-2 text-[0.875rem] font-semibold ${GROUP_TEXT[main]}`}><Icon name={GROUPS[main].icon} size={18} />{GROUPS[main].label}
        {also.length > 0 && <span className="font-normal text-ink-2">· Cũng thuộc: {also.join(', ')}</span>}
        {item.groupReviewed === false && <span className="font-normal text-ink-2" title="Nhóm chờ giáo viên duyệt" aria-label="nhóm chờ giáo viên duyệt">†</span>}</span>
    </button>
  </li>
}

/** THƯ VIỆN v3: tìm kiếm, chip nhóm Acid/Base/…, mỗi thẻ một lần (nhóm chính + 'Cũng thuộc'), thẻ là một nút bấm 44 px+, điện thoại 1 cột. */
export function LibraryV3({ onOpen, onOpenBench }: { onOpen: (item: LibraryItem) => void; onOpenBench: () => void }) {
  const [f, setF] = useState<LibraryFilter>({ q: '' })
  const [group, setGroup] = useState<GroupId | null>(null)
  const status = useExplored()
  const set = (patch: Partial<LibraryFilter>) => setF((p) => ({ ...p, ...patch }))
  const shown = useMemo(() => filter(items, f).filter((i) => !group || (i.groups ?? []).includes(GROUPS[group].label as GroupName)), [f, group])
  const byGroup = useMemo(() => GROUP_ORDER.map((id) => ({ id, list: shown.filter((i) => groupOf(i) === id) })).filter((x) => x.list.length), [shown])
  const curriculum = useMemo(() => buildTree(filter(items, { ...f, chapter: undefined, lesson: undefined })), [f])
  const num = (v: string) => (v ? Number(v) : undefined)
  const reset = () => { setF({ q: '' }); setGroup(null) }
  const hasFilters = Boolean(f.q || f.grade || f.level || f.kind || f.chapter || f.lesson || group)

  return <div className="v3-native mx-auto grid max-w-6xl gap-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl font-bold">Chọn thí nghiệm</h2>
      <Button icon="baso" onPress={onOpenBench}>Bàn thí nghiệm</Button>
    </header>
    <section aria-label="Lọc thí nghiệm" className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" aria-label="Tìm thí nghiệm" value={f.q} onChange={(e) => set({ q: e.currentTarget.value })} placeholder="Tìm: tên, mã hoặc phương trình" className={`${FIELD} min-w-0 flex-1 basis-60`} />
        <Chip isSelected={f.level === 1} onChange={() => set({ level: f.level === 1 ? undefined : 1 })}>Mức 1 · An toàn minh họa</Chip>
        {hasFilters && <Button variant="ghost" onPress={reset}>Xóa bộ lọc</Button>}
      </div>
      <div role="group" aria-label="Lọc theo nhóm chất" className="flex flex-wrap gap-2">
        <Chip isSelected={group === null} onChange={() => setGroup(null)}>Tất cả nhóm</Chip>
        {GROUP_ORDER.map((id) => <Chip key={id} isSelected={group === id} icon={GROUPS[id].icon} onChange={() => setGroup(group === id ? null : id)}>{GROUPS[id].label}</Chip>)}
      </div>
      <details className="rounded-2xl border border-line bg-s1 p-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{f.grade || f.level || f.kind || f.chapter ? 'Bộ lọc thêm đang áp dụng' : 'Lọc thêm: lớp, mức an toàn, loại, chương, bài'}</summary>
        <div className="mt-2 grid gap-3 min-[900px]:grid-cols-3">
          <label className="grid gap-1">Lớp<select className={FIELD} value={f.grade ?? ''} onChange={(e) => set({ grade: num(e.currentTarget.value), chapter: undefined, lesson: undefined })}>
            <option value="">Tất cả lớp</option>{[10, 11, 12].map((g) => <option key={g} value={g}>Lớp {g}</option>)}</select></label>
          <label className="grid gap-1">Mức an toàn<select className={FIELD} value={f.level ?? ''} onChange={(e) => set({ level: num(e.currentTarget.value) })}>
            <option value="">Tất cả mức</option>{Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>Mức {k} · {v.label}</option>)}</select></label>
          <label className="grid gap-1">Loại<select className={FIELD} value={f.kind ?? ''} onChange={(e) => set({ kind: (e.currentTarget.value || undefined) as LibraryFilter['kind'] })}>
            <option value="">Tất cả loại</option>{Object.entries(KIND_VI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        <div className="mt-3 grid gap-2">{Object.entries(curriculum).map(([g, chapters]) => <details key={g} open={f.grade === Number(g)}>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Lớp {g}</summary>
          <div className="grid gap-2 pl-3">{Object.entries(chapters).map(([chapter, lessons]) => <div key={chapter} className="grid gap-1">
            <div><Chip isSelected={f.chapter === chapter && !f.lesson} onChange={() => set({ grade: Number(g), chapter, lesson: undefined })}>{chapter}</Chip></div>
            <div className="flex flex-wrap gap-2 pl-3">{Object.entries(lessons).map(([lesson, list]) =>
              <Chip key={lesson} isSelected={f.lesson === lesson} onChange={() => set({ grade: Number(g), chapter, lesson })}>{lesson} ({list.length})</Chip>)}</div>
          </div>)}</div>
        </details>)}</div>
      </details>
    </section>
    <p role="status" aria-live="polite" className="text-ink-2">{shown.length} / {items.length} thí nghiệm</p>
    <p className="text-[0.8125rem] text-ink-2">† Nhóm chất (Acid, Base, …) là đề xuất của nhóm tác giả, đang chờ giáo viên duyệt. Mức an toàn cũng chờ duyệt.</p>
    {shown.length === 0
      ? <div role="status" className="grid gap-2 rounded-2xl border border-line bg-s1 p-4"><h3 className="font-bold">Không có thí nghiệm khớp bộ lọc</h3><p className="text-ink-2">Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><div><Button onPress={reset}>Xóa bộ lọc</Button></div></div>
      : (group ? [{ id: group, list: shown }] : byGroup).map(({ id, list }) => <section key={id} aria-labelledby={`g-${id}`} className="grid gap-2">
        <h3 id={`g-${id}`} className={`flex items-center gap-2 text-lg font-bold ${GROUP_TEXT[id]}`}><Icon name={GROUPS[id].icon} size={20} />{GROUPS[id].label}<span className="text-[0.875rem] font-normal text-ink-2">{list.length} thí nghiệm</span></h3>
        <ul className="grid gap-2 min-[900px]:grid-cols-2 min-[1200px]:grid-cols-3">{list.map((it) => <Card key={`${id}-${it.code}`} item={it} status={status[it.code]} onOpen={onOpen} />)}</ul>
      </section>)}
  </div>
}
