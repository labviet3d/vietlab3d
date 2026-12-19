import { useEffect, useMemo, useRef, useState } from 'react'
import type { LibraryItem } from '../contract'
import { adjustables, amountSupport, computeWith } from '../core/amounts'
import { loadDocs } from '../data/docs'
import { phenChoices } from '../core/library'
import { ExperimentStage, SafetyBlock } from './experiment-stage'
import { getLibraryItems } from './library-data'
import { QuantityPanel } from './quantity-panel'
import { Button } from './v3/button'
import { SegmentedTabs } from './v3/tabs'
import { StepNav } from './v3/step-nav'
import { ApplyBody, ConnectBody, ExplainBody, PredictBody } from './v3/step-bodies'
import { addRecord } from './progress'
import { Worksheet } from './worksheet'
import './print.css'

const LIB = getLibraryItems()
export const STEPS = ['Dự đoán', 'Quan sát', 'Giải thích', 'Kết nối', 'Vận dụng'] as const

export function Steps({ item, onBench, onClose, back }: { item: LibraryItem; onBench?: () => void; onClose?: () => void; back?: React.ReactNode }) {
  const [step, setStep] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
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

  if (docs !== 'ready') return <section className="exp v3-native mx-auto grid max-w-6xl gap-3 text-ink" aria-label={`Thí nghiệm: ${item.name}`}>
    <SafetyBlock level={item.level} />
    {docs === 'loading' ? <p role="status">Đang tải hồ sơ thí nghiệm…</p> : <div role="alert" className="flex flex-wrap items-center gap-3"><span>Chưa tải được hồ sơ.</span><Button onPress={() => {
      setDocs('loading'); loadDocs().then(() => setDocs('ready')).catch(() => setDocs('error'))
    }}>Thử lại</Button></div>}
  </section>

  return (
    <section className="exp v3-native mx-auto grid max-w-6xl gap-3 text-ink" aria-label={`Thí nghiệm: ${item.name}`}>
      <div className="flex items-center justify-between gap-3"><h2 className="text-[1.375rem] leading-tight font-bold max-[640px]:text-lg">{item.name}</h2>{back}</div>
      <Worksheet item={item} />
      <p className="no-print text-ink-2">Lớp {item.grade} · {item.lesson} · <span aria-live="polite">Bước {step + 1}/{STEPS.length}: <strong className="text-ink">{STEPS[step]}</strong></span></p>
      <div className="no-print flex gap-1 min-[640px]:hidden" aria-hidden="true">{STEPS.map((n, i) => <span key={n} className={`h-1.5 flex-1 rounded-full ${i === step ? 'bg-accent' : i < step ? 'bg-accent opacity-55' : 'bg-line-strong'}`} />)}</div>
      <div className="no-print hidden min-[640px]:block"><SegmentedTabs label="Các bước của thí nghiệm" value={STEPS[step]} onChange={(id) => { const i = STEPS.findIndex((n) => n === id); if (i >= 0 && reachable(i)) setStep(i) }}
        items={STEPS.map((name, i) => ({ id: name, label: `${i + 1}. ${name}`, disabled: !reachable(i) }))} /></div>
      {/* một vị trí cố định ở mọi bước: ngay dưới thanh bước; bước Quan sát do ExperimentStage tự vẽ đúng chỗ này */}
      {step !== 1 && <SafetyBlock level={item.level} />}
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
      {step === STEPS.length - 1 && <div className="no-print"><Button onPress={() => window.print()}>In / Lưu PDF phiếu học tập</Button></div>}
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
