import { useEffect, useState } from 'react'
import { EXPLAIN_VI, HNO3_CASES } from '../data/experiments'
import { SAFETY_CU_HNO3 } from '../data/safety'
import { nitricPhaseEvent } from '../scene/cases'
import type { NitricPhase, NitricPhaseUpdate, nitricCases } from '../scene/cases'

const format = new Intl.NumberFormat('vi-VN', { maximumSignificantDigits: 5 })
const formulas: Record<string, string> = { HNO3: 'HNO₃', NO2: 'NO₂', none: 'Không có' }

export function NitricSafety() {
  const { ppe, hazards, whyVirtual } = SAFETY_CU_HNO3
  return (
    <section className="lab-safety lab-safety-virtual" aria-label="Chỉ mô phỏng">
      <strong>CHỈ LÀM MÔ PHỎNG</strong>
      <p>Thí nghiệm này sinh khí độc, không thực hiện trong lớp học.</p>
      <details>
        <summary>Xem chi tiết</summary>
        <ul>{[...ppe, ...hazards].map((line) => <li key={line}>{line}</li>)}</ul>
      </details>
      <details>
        <summary>Vì sao mô phỏng?</summary>
        <ul>{whyVirtual.map((line) => <li key={line}>{line}</li>)}</ul>
      </details>
    </section>
  )
}

export function NitricResults({ cases }: { cases: ReturnType<typeof nitricCases> }) {
  const [phases, setPhases] = useState<Partial<Record<NitricPhaseUpdate['id'], NitricPhase>>>({})
  useEffect(() => {
    function update(event: Event) {
      const { id, phase } = (event as CustomEvent<NitricPhaseUpdate>).detail
      setPhases((current) => ({ ...current, [id]: phase }))
    }
    window.addEventListener(nitricPhaseEvent, update)
    return () => window.removeEventListener(nitricPhaseEvent, update)
  }, [])

  return (
    <>
      {cases.map(({ id, state }) => {
        const { titleVi, phenomenaVi, redox } = HNO3_CASES[id]
        const phase = phases[id] ?? 'waiting'
        const gas = state.gas?.formula === 'H2' ? undefined : state.gas
        const index = phase === 'finished' ? phenomenaVi.length - 1 : phase === 'air' ? 2 : 1
        return (
          <section key={id} className="lab-catalog-card">
            <h2>{titleVi}</h2>
            {gas && state.equation ? <>
              <p className="lab-equation">{state.equation}</p>
              <table>
                <caption>Kết quả dự kiến</caption>
                <tbody>
                  <tr><th scope="row">Khí chính</th><td>{formulas[gas.formula] ?? gas.formula} · {format.format(gas.nMax)} mol</td></tr>
                  <tr><th scope="row">Chất hết</th><td>{formulas[state.limiting] ?? state.limiting}</td></tr>
                  <tr><th scope="row">Chất dư</th><td>{state.excess.mol > 0 ? `${formulas[state.excess.species] ?? state.excess.species} · ${format.format(state.excess.mol)} mol` : 'Không có'}</td></tr>
                </tbody>
              </table>
              <h3>Hiện tượng</h3>
              <p>{phase === 'waiting' ? 'Đang chờ miếng đồng chạm đáy.' : phenomenaVi[index]}</p>
            </> : <p>Chưa có kết quả từ mô hình phản ứng.</p>}
            <details>
              <summary>Oxi hóa - khử</summary>
              <ul>{redox.map((line) => <li key={line}>{line}</li>)}</ul>
            </details>
          </section>
        )
      })}
      <h2>Câu hỏi</h2>
      {EXPLAIN_VI.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <p>Bấm Soi kính hiển vi để xem N⁺⁵ nhận electron.</p>
    </>
  )
}
