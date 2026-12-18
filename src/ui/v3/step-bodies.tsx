import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { LibraryItem } from '../../contract'
import { docOf } from '../../data/docs'
import { gradeLib, LEVELS, phenChoices, questions } from '../../core/library'
import type { LibQuestion } from '../../core/library'
import { withSubscripts } from '../formula'
import { Icon } from '../icons'
import { addRecord } from '../progress'
import { Button } from './button'

const CARD = 'v3-native grid gap-3 rounded-3xl bg-s1 p-4 text-ink'
const OPT = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-s2 px-3 py-2 has-[:checked]:border-accent has-[:checked]:bg-sel has-[:disabled]:cursor-default'
const RADIO = 'size-5 shrink-0 accent-accent'
const FIELD = 'min-h-11 w-40 rounded-xl border border-line-strong bg-s2 px-3 text-ink outline-none focus-visible:outline-3 focus-visible:outline-focus'

/** BƯỚC 1 · Dự đoán: đáp án nhiễu gần chủ đề (phenChoices), không chọn sẵn; MỘT nút chính 'Khóa dự đoán'. */
export function PredictBody({ item, options, choice, locked, onChoice, onLock }: {
  item: LibraryItem; options: ReturnType<typeof phenChoices>; choice: number | null; locked: boolean; onChoice: (i: number) => void; onLock: () => void
}) {
  return <form className={CARD} onSubmit={(e) => { e.preventDefault(); if (choice !== null) onLock() }}>
    <fieldset disabled={locked} className="grid gap-2 border-0 p-0">
      <legend className="mb-2 text-lg font-bold">Em dự đoán hiện tượng nào xảy ra trong “{item.name}”?</legend>
      {options.map((o, i) => <label key={o.text} className={OPT}><input type="radio" name="predict" className={RADIO} checked={choice === i} onChange={() => onChoice(i)} /><span>{o.text}</span></label>)}
    </fieldset>
    {locked
      ? <p role="status" className="flex items-center gap-2 font-semibold text-lv1"><Icon name="hoanthanh" size={20} />Đã khóa dự đoán. Chuyển sang bước Quan sát.</p>
      : <div className="flex flex-wrap items-center gap-3"><Button type="submit" variant="primary" isDisabled={choice === null}>Khóa dự đoán</Button>
        <p className="text-[0.875rem] text-ink-2">Chọn một đáp án, bấm “Khóa dự đoán”, rồi em sẽ xem thí nghiệm để so sánh.</p></div>}
  </form>
}

const Field = ({ label, text }: { label: string; text: string }) => text ? <section className={CARD} aria-label={label}><h3 className="text-[0.9375rem] font-bold text-ink-2">{label}</h3><p className="text-[1.0625rem] leading-relaxed">{text}</p></section> : null

/** BƯỚC 3 · Giải thích. */
export function ExplainBody({ item }: { item: LibraryItem }) {
  const d = docOf(item)
  return <div className="mx-auto grid max-w-3xl gap-3">
    {item.eqs.length > 0 && <section className={CARD} aria-label="Phương trình"><h3 className="text-[0.9375rem] font-bold text-ink-2">Phương trình</h3>
      <p className="rounded-2xl bg-sel px-3 py-2 text-[1.0625rem] font-semibold">{withSubscripts(item.eqs.join(' ; '))}</p></section>}
    <Field label="Vĩ mô" text={d.macro} /><Field label="Vi mô (mô hình hạt)" text={d.micro} />
    <Field label="Biểu diễn bằng ký hiệu" text={d.symbol} /><Field label="Oxi hóa – khử" text={d.redox} />
  </div>
}

/** BƯỚC 4 · Kết nối. */
export function ConnectBody({ item }: { item: LibraryItem }) {
  const d = docOf(item)
  return <div className="mx-auto grid max-w-3xl gap-3">
    <Field label="Ứng dụng và liên hệ" text={d.use} />
    <section className={CARD} aria-label="An toàn"><h3 className="text-[0.9375rem] font-bold text-ink-2">An toàn ({LEVELS[item.level].name})</h3><p className="text-[1.0625rem] leading-relaxed">{LEVELS[item.level].vi}</p>
      {d.risk.length > 0 && <ul className="grid list-disc gap-1 pl-5">{d.risk.map((r) => <li key={r}>{r}</li>)}</ul>}
      <p className="text-[0.875rem] text-ink-2">{item.ghs.replace('SDS', 'phiếu an toàn hóa chất (SDS)')}</p></section>
  </div>
}

function LibQ({ q, v, score, onChange }: { q: LibQuestion; v: string; score: 0 | 1 | null; onChange: (v: string) => void }) {
  return <div className={`${CARD} q`}>
    {q.html ? <p className="font-semibold" dangerouslySetInnerHTML={{ __html: q.prompt }} /> : <p className="font-semibold">{q.prompt}</p>}
    {q.type === 'mcq'
      ? <div className="grid gap-2">{q.options!.map((o) => <label key={o.id} className={OPT}><input type="radio" name={q.id} className={RADIO} disabled={score !== null} checked={v === o.id} onChange={() => onChange(o.id)} /><span>{o.text}</span></label>)}</div>
      : <input type="text" inputMode="numeric" aria-label="Đáp số" className={FIELD} disabled={score !== null} value={v} onChange={(e) => onChange(e.currentTarget.value)} />}
    {score !== null && <div className="grid gap-1 rounded-2xl bg-s2 p-3" role="status">
      <p className={`flex items-center gap-2 font-bold ${score ? 'text-lv1' : 'text-danger'}`}><Icon name={score ? 'hoanthanh' : 'nguyhiem'} size={20} />{score ? 'Đúng' : 'Chưa đúng'}</p>
      {!score && <p><strong>Đáp án đúng:</strong> {q.type === 'mcq' ? q.options!.find((o) => o.id === String(q.answer))?.text : String(q.answer)}</p>}<p className="text-ink-2">{q.explain}</p></div>}
  </div>
}

/** BƯỚC 5 · Vận dụng: chấm từng nhóm câu đã chọn; MỘT nút chính (Kiểm tra / Hoàn thành). */
export function ApplyBody({ item, lib, onClose }: { item: LibraryItem; lib: LibraryItem[]; onClose?: () => void }) {
  const qs = useMemo(() => questions(item, lib).map((q) => {
    if (!q.id.endsWith('-q2')) return q
    const po = phenChoices(item, lib)
    return { ...q, options: po.map((o, i) => ({ id: `o${i}`, text: o.text })), answer: `o${po.findIndex((o) => o.ok)}` }
  }), [item, lib])
  const [vals, setVals] = useState<Record<string, string>>({})
  const [scores, setScores] = useState<Record<string, 0 | 1>>({})
  const done = Object.keys(scores).length === qs.length
  const right = Object.values(scores).filter((x) => x === 1).length
  const pending = qs.filter((q) => scores[q.id] === undefined && (vals[q.id] ?? '') !== '')
  const checkAll = () => setScores((o) => ({ ...o, ...Object.fromEntries(pending.map((q) => [q.id, gradeLib(q, vals[q.id])])) }))
  const chosen = Object.values(vals).filter(Boolean).length
  const summary: ReactNode = done
    ? <p><strong>Em làm đúng {right}/{qs.length} câu.</strong></p>
    : <p>Chọn đáp án cho từng câu rồi bấm “Kiểm tra”. Đã chọn {chosen}/{qs.length}; đã kiểm tra {Object.keys(scores).length}/{qs.length}.</p>
  return <div className="mx-auto grid max-w-3xl gap-3">
    {qs.map((q) => <LibQ key={q.id} q={q} v={vals[q.id] ?? ''} score={scores[q.id] ?? null} onChange={(v) => setVals((o) => ({ ...o, [q.id]: v }))} />)}
    <div className={`${CARD} exp__summary`} role="status">{summary}
      <div className="no-print flex flex-wrap items-center gap-3">
        <Button onPress={onClose}>Về thư viện</Button>
        {done
          ? <Button variant="primary" onPress={() => { void addRecord({ type: 'practice', code: item.code, name: item.name, score: right, total: qs.length, ts: Date.now() }); onClose?.() }}>Hoàn thành</Button>
          : <Button variant="primary" isDisabled={pending.length === 0} onPress={checkAll}>{pending.length === 0 ? 'Kiểm tra (chọn đáp án trước)' : `Kiểm tra ${pending.length > 1 ? `${pending.length} câu đã chọn` : 'câu đã chọn'}`}</Button>}
      </div>
    </div>
  </div>
}
