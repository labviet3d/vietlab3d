import { useState } from 'react'
import type { LibraryItem } from '../../contract'
import { sort, tree } from '../../core/library'
import { getLibraryItems } from '../library-data'
import { Button, LevelTag, MetricBar, SegmentedTabs, StatusTag } from './index'
import { ripple } from './press'
import { useExplored } from './use-explored'

const KEY = 'cq-grade'
const readGrade = () => { try { const g = localStorage.getItem(KEY); return g === '11' || g === '12' ? g : '10' } catch { return '10' } }

/** LỘ TRÌNH: các thí nghiệm có sẵn theo lớp → chương → bài (đúng thứ tự chương trình trong dữ liệu). KHÔNG khóa thẻ nào: học sinh/giáo viên mở tự do. */
export function PathTab({ onOpen, onLibrary }: { onOpen: (item: LibraryItem) => void; onLibrary: () => void }) {
  const [grade, setGrade] = useState(readGrade)
  const status = useExplored()
  const items = sort(getLibraryItems().filter((i) => String(i.grade) === grade))
  const done = items.filter((i) => status[i.code]).length
  const todo = items.filter((i) => !status[i.code])
  const next = todo.find((i) => i.level === 1) ?? todo[0] // ưu tiên thẻ mức 1 (an toàn minh họa) chưa làm; hết thì thẻ chưa làm đầu tiên theo thứ tự
  const chapters = Object.entries(tree(items)[grade] ?? {})
  const pick = (g: string) => { setGrade(g); try { localStorage.setItem(KEY, g) } catch { /* chỉ giữ trong phiên */ } }
  return <section aria-labelledby="path-title" className="v3-native mx-auto grid max-w-3xl gap-5">
    <header className="grid gap-3">
      <h2 id="path-title" className="text-2xl font-bold">Lộ trình học</h2>
      <SegmentedTabs label="Chọn lớp" value={grade} onChange={pick} items={['10', '11', '12'].map((g) => ({ id: g, label: `Lớp ${g}` }))} />
      <MetricBar label={`Lớp ${grade}: đã khám phá`} value={done} max={Math.max(1, items.length)} valueText={`${done} trên ${items.length}`} tone={done === items.length && items.length > 0 ? 'ok' : 'accent'} />
      <div className="flex flex-wrap gap-2">
        {next ? <><Button variant="primary" onPress={() => onOpen(next)}>{done > 0 ? 'Tiếp tục' : 'Bắt đầu'}: {next.name}</Button>{next.level >= 2 && <LevelTag level={next.level} />}</>
          : <p className="font-semibold text-lv1">Em đã khám phá hết thí nghiệm của lớp {grade}.</p>}
        <Button onPress={onLibrary}>Chọn thí nghiệm</Button>
      </div>
      <p className="text-[0.875rem] text-ink-2">Em được mở bất kì thí nghiệm nào, không bị khóa. Thứ tự dưới đây theo chương trình.</p>
    </header>
    {chapters.map(([chapter, lessons]) => <section key={chapter} className="grid gap-2" aria-label={chapter}>
      <h3 className="text-lg font-bold">{chapter}</h3>
      {Object.entries(lessons).map(([lesson, list]) => <div key={lesson} className="grid gap-2">
        <h4 className="text-[0.95rem] font-semibold text-ink-2">{lesson}</h4>
        <ul className="grid gap-2">{list.map((it) => <li key={it.code}>
          <button type="button" onClick={() => onOpen(it)} onPointerDown={ripple}
            className="v3-press grid min-h-11 w-full cursor-pointer gap-2 rounded-2xl border border-line bg-s2 p-3 pr-16 text-left min-[900px]:pr-3 text-ink outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <span className="font-semibold">{it.name}</span>
            <span className="flex flex-wrap items-center gap-2"><LevelTag level={it.level} /><StatusTag status={status[it.code] ?? 'moi'} /></span>
          </button></li>)}
        </ul>
      </div>)}
    </section>)}
  </section>
}
