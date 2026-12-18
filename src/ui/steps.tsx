import { useEffect, useMemo, useRef, useState } from 'react'
import type { LibraryItem } from '../contract'
import { adjustables, amountSupport, computeWith } from '../core/amounts'
import { loadDocs } from '../data/docs'
import { phenChoices } from '../core/library'
import { ExperimentStage, SafetyBlock } from './experiment-stage'
import { getLibraryItems } from './library-data'
import { QuantityPanel } from './quantity-panel'
import { Button } from './v3/button'
import { StepNav } from './v3/step-nav'
import { ApplyBody, ConnectBody, ExplainBody, PredictBody } from './v3/step-bodies'
import { addRecord } from './progress'
import { Worksheet } from './worksheet'
import './steps.css'

const LIB = getLibraryItems()
export const STEPS = ['Dự đoán', 'Quan sát', 'Giải thích', 'Kết nối', 'Vận dụng'] as const

export function Steps({ item, onBench, onClose, back }: { item: LibraryItem; onBench?: () => void; onClose?: () => void; back?: React.ReactNode }) {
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
      <div className="exp__head"><h2>{item.name}</h2>{back}</div>
      <Worksheet item={item} />
      <p className="muted exp__meta">Lớp {item.grade} · {item.lesson} · <span className="exp__progress no-print" aria-live="polite">Bước {step + 1}/{STEPS.length}: <strong>{STEPS[step]}</strong></span></p>
      {step !== 1 && <SafetyBlock level={item.level} />}
      <div className="exp__dots no-print" aria-hidden="true">{STEPS.map((n, i) => <span key={n} data-done={i < step} data-now={i === step} />)}</div>
      <ol className="stepper no-print">
        {STEPS.map((name, i) => (
          <li key={name}><button type="button" ref={i === step ? activeRef : undefined} aria-current={i === step ? 'step' : undefined} disabled={!reachable(i)} onClick={() => setStep(i)}>{i + 1}. {name}</button></li>
        ))}
      </ol>
      {step === 0 && <PredictBody item={item} options={options} choice={choice} locked={locked} onChoice={setChoice}
        onLock={() => { setLocked(true); setStep(1); void addRecord({ type: 'predict', code: item.code, name: item.name, choice: options[choice!].text, correct: options[choice!].ok, ts: Date.now() }) }} />}
      {step === 1 && <Observe item={item} onBench={onBench} predicted={!locked || choice === null ? null : options[choice].ok} correctText={options.find((o) => o.ok)?.text ?? ''}
        supported={support.supported} reason={support.reason} parameters={parameters} output={amountOutput}
        onAmountChange={(id, value) => setAmountValues((old) => ({ ...old, [id]: value }))} onAmountReset={() => setAmountValues({})} />}
      {step === 2 && <ExplainBody item={item} />}
      {step === 3 && <ConnectBody item={item} />}
      {step === 4 && <ApplyBody item={item} lib={LIB} onClose={onClose} />}
      <StepNav onBack={() => setStep(step - 1)} backDisabled={step === 0} nextPrimary={!(step === 1 || !reachable(step + 1))}
        onNext={step < STEPS.length - 1 ? () => setStep(step + 1) : undefined} nextDisabled={!reachable(step + 1)}
        nextLabel={`Tiếp: ${STEPS[step + 1]}${reachable(step + 1) ? ' →' : ' (chưa mở)'}`} />
      {step === STEPS.length - 1 && <p className="no-print exp__print"><button type="button" className="btn-secondary" onClick={() => window.print()}>In / Lưu PDF phiếu học tập</button></p>}
    </section>
  )
}

const nfv = (n: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(n)

export function Observe({ item, predicted, onBench, supported, reason, parameters, output, onAmountChange, onAmountReset }: {
  item: LibraryItem; predicted: boolean | null; correctText?: string; onBench?: () => void
  supported: boolean; reason: string; parameters: ReturnType<typeof adjustables>; output: ReturnType<typeof computeWith>
  onAmountChange: (id: string, value: number) => void; onAmountReset: () => void
}) {
  // HUD: các lượng đang chọn (số do lõi trả về, giao diện chỉ hiển thị)
  const hud = parameters && output ? parameters.slice(0, 3).map((p) => ({ label: p.label, value: `${nfv(output.values[p.id])} ${p.unit}` })) : []
  return (
    <ExperimentStage key={item.code} item={item} state={output?.visual} hud={hud}>
      <section className="v3-native grid gap-2 rounded-3xl bg-s1 p-4 text-ink" aria-label="Hiện tượng">
        <h3 className="text-lg font-bold">Hiện tượng</h3>
        {predicted === null
          ? <p role="status" className="text-ink-2">Em chưa dự đoán ở bước 1. Hãy dự đoán và bấm “Khóa dự đoán” rồi xem hiện tượng để so sánh.</p>
          : <><p className="font-semibold">{item.phen}</p>
            <p role="status" className="text-ink-2">{predicted ? 'Dự đoán của em khớp với hiện tượng.' : 'Dự đoán của em chưa khớp với hiện tượng ở trên. Em thử xem lại cảnh nhé.'}</p></>}
        {onBench && <div><Button onPress={onBench}>Mở bàn thí nghiệm 3D của thí nghiệm này</Button></div>}
      </section>
      <QuantityPanel supported={supported} reason={reason} parameters={parameters} output={output} onChange={onAmountChange} onReset={onAmountReset} />
    </ExperimentStage>
  )
}
