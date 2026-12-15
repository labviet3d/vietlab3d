import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Lab } from '../scene'
import type { LibraryItem, ReactionInput } from '../contract'
import { addRecord } from './progress'
import { Worksheet } from './worksheet'

// Dữ liệu cứng tạm thời (T2.4): thí nghiệm mẫu Zn + HCl, sẽ thay bằng dữ liệu thư viện.
export const SAMPLE = {
  title: 'Kẽm tác dụng với dung dịch HCl',
  question: 'Khi thả hạt kẽm vào dung dịch HCl, em dự đoán hiện tượng nào xảy ra?',
  correct: 1,
  options: ['Không có hiện tượng gì', 'Có bọt khí không màu thoát ra, kẽm tan dần', 'Dung dịch chuyển sang màu xanh lam', 'Xuất hiện kết tủa trắng'],
  input: { cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 } as ReactionInput,
}

export const STEPS = ['Dự đoán', 'Quan sát', 'Giải thích', 'Kết nối', 'Vận dụng'] as const

export function Steps({ item }: { item: LibraryItem }) {
  const title = item.name
  const sample = title === SAMPLE.title
  const [step, setStep] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
  useEffect(() => { void addRecord({ type: 'view', code: item.code, name: title, ts: Date.now() }) }, [item.code, title])
  const reachable = (i: number) => i === 0 || locked

  return (
    <section className="exp" aria-label={`Thí nghiệm: ${title}`}>
      <h2>{title}</h2>
      <button type="button" className="no-print" onClick={() => window.print()}>In / Lưu PDF phiếu học tập</button>
      <Worksheet item={item} />
      {!sample && <p className="note" role="note">Nội dung các bước đang dùng dữ liệu mẫu (Zn + HCl), chưa nối với thí nghiệm này.</p>}
      <ol className="stepper no-print">
        {STEPS.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === step ? 'step' : undefined} disabled={!reachable(i)}
              onClick={() => setStep(i)}>{i + 1}. {name}</button>
          </li>
        ))}
      </ol>
      {step === 0 && (
        <form onSubmit={(e) => { e.preventDefault(); if (choice !== null) {
          setLocked(true); setStep(1)
          void addRecord({ type: 'predict', code: item.code, name: title, choice: SAMPLE.options[choice], correct: sample ? choice === SAMPLE.correct : null, ts: Date.now() })
        } }}>
          <fieldset disabled={locked}>
            <legend>{SAMPLE.question}</legend>
            {SAMPLE.options.map((o, i) => (
              <label key={o} className="opt"><input type="radio" name="predict" checked={choice === i} onChange={() => setChoice(i)} /> {o}</label>
            ))}
          </fieldset>
          {locked
            ? <p role="status">Đã khóa dự đoán: “{SAMPLE.options[choice!]}”. Chuyển sang bước Quan sát.</p>
            : <button type="submit" disabled={choice === null}>Khóa dự đoán</button>}
        </form>
      )}
      {step === 1 && <Observe />}
      {step >= 2 && <p className="soon" role="status">Bước “{STEPS[step]}” đang chuyển từ bản phát thảo.</p>}
    </section>
  )
}

function Observe() {
  const [run, setRun] = useState(0)        // đổi khóa → dựng lại Canvas = phát lại từ đầu
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  return (
    <div>
      <div className="stage">
        {started
          ? <Canvas key={run} frameloop={playing ? 'always' : 'never'}><Lab input={SAMPLE.input} /></Canvas>
          : <p className="soon">Bấm “Bắt đầu” để chạy mô phỏng.</p>}
      </div>
      <div className="row">
        <button type="button" onClick={() => { setStarted(true); setPlaying(true) }} disabled={playing}>{started ? 'Tiếp tục' : 'Bắt đầu'}</button>
        <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>Tạm dừng</button>
        <button type="button" onClick={() => { setRun(run + 1); setStarted(true); setPlaying(true) }} disabled={!started}>Làm lại</button>
      </div>
    </div>
  )
}
