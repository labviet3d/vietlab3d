import { withSubscripts } from './formula'
import { Icon } from './icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LibraryItem } from '../contract'
import { adjustables, amountSupport, computeWith } from '../core/amounts'
import { docOf, loadDocs } from '../data/docs'
import { gradeLib, LEVELS, phenChoices, questions } from '../core/library'
import type { LibQuestion } from '../core/library'
import { ExperimentStage, SafetyBlock } from './experiment-stage'
import { getLibraryItems } from './library-data'
import { QuantityPanel } from './quantity-panel'
import { addRecord } from './progress'
import { Worksheet } from './worksheet'
import './steps.css'

const LIB = getLibraryItems()
export const STEPS = ['Dự đoán', 'Quan sát', 'Giải thích', 'Kết nối', 'Vận dụng'] as const

export function Steps({ item, onBench, onClose }: { item: LibraryItem; onBench?: () => void; onClose?: () => void }) {
  const [step, setStep] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
  const activeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => { activeRef.current?.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }, [step])
  const [docs, setDocs] = useState<'loading' | 'ready' | 'error'>('loading')
  const [amountValues, setAmountValues] = useState<Record<string, number>>({})
  const options = useMemo(() => phenChoices(item, LIB), [item])
  const support = useMemo(() => item.level === 1 && item.label === 'SAFE_DEMO'
    ? amountSupport(item)
    : { supported: false, reason: `Chỉ thí nghiệm mức 1 (An toàn minh họa) được đổi lượng chất; thẻ này là mức ${item.level}.` }, [item.code])
  const parameters = useMemo(() => support.supported ? adjustables(item) : null, [item.code, support.supported])
  const amountOutput = useMemo(() => support.supported ? computeWith(item, amountValues) : null, [item, support.supported, amountValues])
  useEffect(() => {
    let active = true
    loadDocs().then(() => { if (active) setDocs('ready') }).catch(() => { if (active) setDocs('error') })
    return () => { active = false }
  }, [item.code])
  useEffect(() => { void addRecord({ type: 'view', code: item.code, name: item.name, ts: Date.now() }) }, [item.code, item.name])
  const reachable = (i: number) => i === 0 || locked

  if (docs !== 'ready') return <section className="exp" aria-label={`Thí nghiệm: ${item.name}`}>
    <SafetyBlock level={item.level} />
    {docs === 'loading' ? <p role="status">Đang tải hồ sơ thí nghiệm…</p> : <p role="alert">Chưa tải được hồ sơ. <button type="button" onClick={() => {
      setDocs('loading'); loadDocs().then(() => setDocs('ready')).catch(() => setDocs('error'))
    }}>Thử lại</button></p>}
  </section>

  return (
    <section className="exp" aria-label={`Thí nghiệm: ${item.name}`}>
      <h2>{item.name}</h2>
      <Worksheet item={item} />
      <p className="muted">Lớp {item.grade} · {item.lesson}</p>
      {step !== 1 && <SafetyBlock level={item.level} />}
      <p className="exp__progress no-print" aria-live="polite">Bước {step + 1}/{STEPS.length}: <strong>{STEPS[step]}</strong></p>
      <div className="exp__dots no-print" aria-hidden="true">{STEPS.map((n, i) => <span key={n} data-done={i < step} data-now={i === step} />)}</div>
      <ol className="stepper no-print">
        {STEPS.map((name, i) => (
          <li key={name}><button type="button" ref={i === step ? activeRef : undefined} aria-current={i === step ? 'step' : undefined} disabled={!reachable(i)} onClick={() => setStep(i)}>{i + 1}. {name}</button></li>
        ))}
      </ol>
      {step === 0 && (
        <form onSubmit={(e) => {
          e.preventDefault()
          if (choice === null) return
          setLocked(true); setStep(1)
          void addRecord({ type: 'predict', code: item.code, name: item.name, choice: options[choice].text, correct: options[choice].ok, ts: Date.now() })
        }}>
          <fieldset disabled={locked}>
            <legend>Em dự đoán hiện tượng nào xảy ra trong “{item.name}”?</legend>
            {options.map((o, i) => <label key={o.text} className="opt"><input type="radio" name="predict" checked={choice === i} onChange={() => setChoice(i)} /> {o.text}</label>)}
          </fieldset>
          {locked ? <p role="status">Đã khóa dự đoán. Chuyển sang bước Quan sát.</p> : <><button type="submit" className="btn-primary" disabled={choice === null}>Khóa dự đoán</button><p className="muted">Chọn một đáp án, bấm “Khóa dự đoán”, rồi em sẽ xem thí nghiệm để so sánh.</p></>}
        </form>
      )}
      {step === 1 && <Observe item={item} onBench={onBench} predicted={!locked || choice === null ? null : options[choice].ok} correctText={options.find((o) => o.ok)?.text ?? ''}
        supported={support.supported} reason={support.reason} parameters={parameters} output={amountOutput}
        onAmountChange={(id, value) => setAmountValues((old) => ({ ...old, [id]: value }))} onAmountReset={() => setAmountValues({})} />}
      {step === 2 && <Explain item={item} />}
      {step === 3 && <Connect item={item} />}
      {step === 4 && <Apply item={item} onClose={onClose} />}
      <nav className="exp__nav no-print" aria-label="Chuyển bước">
        <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>← Bước trước</button>
        {step < STEPS.length - 1 && <button type="button" className={step === 1 || !reachable(step + 1) ? 'btn-secondary' : 'btn-primary'} disabled={!reachable(step + 1)} onClick={() => setStep(step + 1)}>Tiếp: {STEPS[step + 1]}{reachable(step + 1) ? ' →' : ' (chưa mở)'}</button>}
      </nav>
      {step === STEPS.length - 1 && <p className="no-print exp__print"><button type="button" className="btn-secondary" onClick={() => window.print()}>In / Lưu PDF phiếu học tập</button></p>}
    </section>
  )
}

const WIDE = '(min-width: 900px)'
function useWide() {
  const [wide, setWide] = useState(() => typeof matchMedia === 'function' && matchMedia(WIDE).matches)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const m = matchMedia(WIDE), on = () => setWide(m.matches)
    on(); m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

export function Observe({ item, predicted, onBench, supported, reason, parameters, output, onAmountChange, onAmountReset }: {
  item: LibraryItem; predicted: boolean | null; correctText?: string; onBench?: () => void
  supported: boolean; reason: string; parameters: ReturnType<typeof adjustables>; output: ReturnType<typeof computeWith>
  onAmountChange: (id: string, value: number) => void; onAmountReset: () => void
}) {
  const wide = useWide()
  const [open, setOpen] = useState(false)
  return (
    <div className="experiment-observe">
      <div className="experiment-observe__scene">
        <ExperimentStage key={item.code} item={item} state={output?.visual} />
      </div>
      <details className="experiment-observe__amounts" open={wide || open} onToggle={(e) => { if (!wide) setOpen(e.currentTarget.open) }}>
        <summary><Icon name={supported ? 'mui' : 'khoa'} size={20} /> {supported ? 'Bấm để đổi lượng chất và xem kết quả' : item.level >= 2 ? 'Thí nghiệm này chỉ xem mô phỏng nên không đổi được lượng chất' : 'Thí nghiệm này chưa đổi được lượng chất'}</summary>
        <QuantityPanel supported={supported} reason={reason} parameters={parameters} output={output} onChange={onAmountChange} onReset={onAmountReset} />
      </details>
      <div className="experiment-observe__notes">
        {onBench && <p><button type="button" onClick={onBench}>Mở bàn thí nghiệm 3D của thí nghiệm này</button></p>}
        {predicted === null ? <p role="status">Em chưa dự đoán ở bước 1. Hãy dự đoán và bấm “Khóa dự đoán” rồi xem hiện tượng để so sánh.</p>
          : <><p><strong>Hiện tượng:</strong> {item.phen}</p><p role="status">{predicted ? 'Dự đoán của em khớp với hiện tượng.' : 'Dự đoán của em chưa khớp với hiện tượng ở trên. Em thử xem lại cảnh nhé.'}</p></>}
      </div>
    </div>
  )
}

const Field = ({ label, text }: { label: string; text: string }) => text ? <p><strong>{label}:</strong> {text}</p> : null

function Explain({ item }: { item: LibraryItem }) {
  const d = docOf(item)
  return (<div>
    {item.eqs.length > 0 && <p><strong>Phương trình:</strong> {withSubscripts(item.eqs.join(' ; '))}</p>}
    <Field label="Vĩ mô" text={d.macro} /><Field label="Vi mô (mô hình hạt)" text={d.micro} />
    <Field label="Biểu diễn bằng ký hiệu" text={d.symbol} /><Field label="Oxi hóa – khử" text={d.redox} />
  </div>)
}

function Connect({ item }: { item: LibraryItem }) {
  const d = docOf(item)
  return (<div>
    <Field label="Ứng dụng và liên hệ" text={d.use} />
    <p><strong>An toàn ({LEVELS[item.level].name}):</strong> {LEVELS[item.level].vi}</p>
    {d.risk.length > 0 && <ul>{d.risk.map((r) => <li key={r}>{r}</li>)}</ul>}
    <p className="muted">{item.ghs.replace('SDS', 'phiếu an toàn hóa chất (SDS)')}</p>
  </div>)
}

function Apply({ item, onClose }: { item: LibraryItem; onClose?: () => void }) {
  // Câu hiện tượng (q2) dùng cùng bộ đáp án nhiễu gần chủ đề với bước Dự đoán; các câu còn lại giữ nguyên (đều gắn với thẻ).
  const qs = useMemo(() => questions(item, LIB).map((q) => {
    if (!q.id.endsWith('-q2')) return q
    const po = phenChoices(item, LIB)
    return { ...q, options: po.map((o, i) => ({ id: `o${i}`, text: o.text })), answer: `o${po.findIndex((o) => o.ok)}` }
  }), [item])
  const [vals, setVals] = useState<Record<string, string>>({})
  const [scores, setScores] = useState<Record<string, 0 | 1>>({})
  const done = Object.keys(scores).length === qs.length
  const right = Object.values(scores).filter((x) => x === 1).length
  const pending = qs.filter((q) => scores[q.id] === undefined && (vals[q.id] ?? '') !== '')
  const checkAll = () => setScores((o) => ({ ...o, ...Object.fromEntries(pending.map((q) => [q.id, gradeLib(q, vals[q.id])])) }))
  return <div>
    {qs.map((q) => <LibQ key={q.id} q={q} v={vals[q.id] ?? ''} score={scores[q.id] ?? null} onChange={(v) => setVals((o) => ({ ...o, [q.id]: v }))} />)}
    <div className="exp__summary" role="status">{done ? <p><strong>Em làm đúng {right}/{qs.length} câu.</strong></p> : <p>Chọn đáp án cho từng câu rồi bấm “Kiểm tra”. Đã chọn {Object.values(vals).filter(Boolean).length}/{qs.length}; đã kiểm tra {Object.keys(scores).length}/{qs.length}.</p>}</div>
    <div className="exp__nav no-print">
      <button type="button" className="btn-secondary" onClick={onClose}>Về thư viện</button>
      {done
        ? <button type="button" className="btn-primary" onClick={() => { void addRecord({ type: 'practice', code: item.code, name: item.name, score: right, total: qs.length, ts: Date.now() }); onClose?.() }}>Hoàn thành</button>
        : <button type="button" className="btn-primary" disabled={pending.length === 0} onClick={checkAll}>{pending.length === 0 ? 'Kiểm tra (chọn đáp án trước)' : `Kiểm tra ${pending.length > 1 ? `${pending.length} câu đã chọn` : 'câu đã chọn'}`}</button>}
    </div>
  </div>
}

function LibQ({ q, v, score, onChange }: { q: LibQuestion; v: string; score: 0 | 1 | null; onChange: (v: string) => void }) {
  return (
    <div className="q">
      {q.html ? <p dangerouslySetInnerHTML={{ __html: q.prompt }} /> : <p>{q.prompt}</p>}
      {q.type === 'mcq'
        ? q.options!.map((o) => <label key={o.id} className="opt"><input type="radio" name={q.id} disabled={score !== null} checked={v === o.id} onChange={() => onChange(o.id)} /> {o.text}</label>)
        : <input type="text" inputMode="numeric" aria-label="Đáp số" disabled={score !== null} value={v} onChange={(e) => onChange(e.currentTarget.value)} />}
      {score !== null && <div className="res" role="status"><p className={score ? 'ok' : 'bad'}>{score ? 'Đúng' : 'Chưa đúng'}</p>{!score && <p><strong>Đáp án đúng:</strong> {q.type === 'mcq' ? q.options!.find((o) => o.id === String(q.answer))?.text : String(q.answer)}</p>}<p>{q.explain}</p></div>}
    </div>
  )
}
