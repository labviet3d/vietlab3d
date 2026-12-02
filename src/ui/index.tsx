/// <reference types="vite/client" />
import type { ExperimentId, ReactionInput } from '../contract'
import { useMemo, useRef, useState } from 'react'
import { CU_RANGES } from '../data/experiments'
import { nitricCases } from '../scene/cases'
import { NitricResults, NitricSafety } from './nitric'
import { GRADES } from '../data/catalog'
import { FORM_LABEL_VI, METALS } from '../data/metals'
import type { MetalForm, MetalId } from '../data/metals'
import { computeReaction } from '../engine'
import { replayReactionEvent } from '../scene/replay'
import { playbackSpeed, playbackSpeeds, setPlaybackSpeed } from '../scene/playback'
import { Catalog, Curriculum, Safety } from './learning'
import { readTraining, saveTraining, Training } from './training'
import './controls.css'

const sliders = [
  { name: 'cHCl', label: 'Nồng độ HCl', unit: 'mol/L', min: 0.1, max: 3, step: 0.1 },
  { name: 'vHCl', label: 'Thể tích HCl', unit: 'mL', min: 10, max: 100, step: 1 },
  { name: 'mZn', label: 'Khối lượng kim loại', unit: 'g', min: 0.1, max: 5, step: 0.1 },
  { name: 'tempC', label: 'Nhiệt độ', unit: '°C', min: 20, max: 80, step: 1 },
] as const

const nitricSliders = [
  { name: 'mZn', label: 'Khối lượng Cu', unit: 'g', min: CU_RANGES.mCu[0], max: CU_RANGES.mCu[1], step: 0.1 },
  { name: 'vHCl', label: 'Thể tích acid mô phỏng', unit: 'mL', min: CU_RANGES.vAcid[0], max: CU_RANGES.vAcid[1], step: 1 },
] as const

const format = new Intl.NumberFormat('vi-VN', { maximumSignificantDigits: 5 })

export function Controls({ input, onChange }: { input: ReactionInput; onChange: (input: ReactionInput) => void }) {
  const [grade, setGrade] = useState(8)
  const [training, setTraining] = useState(readTraining)
  const [speed, setSpeed] = useState(playbackSpeed)
  const experiment = useRef<HTMLHeadingElement>(null)
  const id = input.experiment ?? 'metal-hcl'
  const nitric = id !== 'metal-hcl'
  const cases = useMemo(() => nitricCases(input), [input])
  const previousHcl = useRef<Pick<ReactionInput, 'vHCl' | 'mZn'>>(undefined)

  function selectExperiment(next: ExperimentId) {
    if (next === id) return
    if (!nitric) previousHcl.current = { mZn: input.mZn, vHCl: input.vHCl }
    const adjust = next === 'metal-hcl'
      ? previousHcl.current ?? { vHCl: Math.max(10, input.vHCl) }
      : { mZn: Math.min(CU_RANGES.mCu[1], input.mZn), vHCl: Math.min(CU_RANGES.vAcid[1], input.vHCl) }
    onChange({ ...input, ...adjust, experiment: next, compare: nitric && next !== 'metal-hcl' && input.compare })
  }

  const metal = METALS[input.metal ?? 'Zn']

  return (
    <aside className="lab-controls" aria-label="Điều khiển thí nghiệm">
      {nitric && <NitricSafety />}
      <label className="lab-choice">Thí nghiệm
        <select value={id} onChange={(event) => selectExperiment(event.currentTarget.value as ExperimentId)}>
          <option value="metal-hcl">Kim loại + HCl</option>
          <option value="cu-hno3-dilute">Cu + HNO₃ loãng</option>
          <option value="cu-hno3-conc">Cu + HNO₃ đặc</option>
        </select>
      </label>
      {nitric && <label className="lab-choice"><span>
        <input type="checkbox" checked={input.compare ?? false}
          onChange={(event) => onChange({ ...input, compare: event.currentTarget.checked })} />
        So sánh song song loãng và đặc
      </span></label>}
      <label className="lab-choice">Lớp
        <select value={grade} onChange={(event) => setGrade(Number(event.currentTarget.value))}>
          {GRADES.map((number) => <option key={number} value={number}>Lớp {number}</option>)}
        </select>
      </label>
      <Catalog grade={grade} onOpen={(next) => {
        selectExperiment(next)
        experiment.current?.focus()
      }} />
      <h1 ref={experiment} tabIndex={-1}>{nitric ? 'Đồng và nitric acid' : 'Kim loại và dung dịch HCl'}</h1>
      {!nitric && <Safety />}
      <Training key={String(nitric)} virtualOnly={nitric} status={training} onUnlock={(status) => {
        saveTraining(status)
        setTraining(status)
      }} />
      {!nitric && <>
        <p>Bấm nút Soi kính hiển vi ở góc trái để xem mức vi mô.</p>
        <label className="lab-choice">
          Kim loại
          <select value={metal.id} onChange={(event) => onChange({ ...input, metal: event.currentTarget.value as MetalId })}>
            {Object.values(METALS).map(({ id, nameVi }) => <option key={id} value={id}>{nameVi} ({id})</option>)}
          </select>
        </label>
        <label className="lab-choice">Dạng kim loại
          <select value={input.form ?? 'granule'} onChange={(event) => onChange({ ...input, form: event.currentTarget.value as MetalForm })}>
            {Object.entries(FORM_LABEL_VI).map(([form, label]) => <option key={form} value={form}>{label}</option>)}
          </select>
        </label>
        <p>Cùng khối lượng, dạng càng nhỏ thì diện tích bề mặt càng lớn nên phản ứng càng nhanh.</p>
      </>}
      <fieldset disabled={!training}>
        <legend>{training ? 'Thông số mô phỏng' : 'Hãy luyện kỹ năng trước'}</legend>
        {(nitric ? nitricSliders : sliders).map(({ name, label, unit, min, max, step }) => (
          <label key={name} className="lab-slider">
            <span>{label}</span>
            <span>{format.format(input[name])} {unit}</span>
            <input type="range" value={input[name]} min={min} max={max} step={step}
              aria-label={label} aria-valuetext={`${format.format(input[name])} ${unit}`}
              onChange={(event) => onChange({ ...input, [name]: event.currentTarget.valueAsNumber })} />
            {name === 'tempC' && <small className="lab-temp-hint">Nhiệt độ cao hơn: lửa đèn cồn lớn hơn.</small>}
          </label>
        ))}
      </fieldset>
      <label className="lab-choice">Tốc độ hoạt ảnh
        <select value={speed} onChange={(event) => {
          const next = playbackSpeeds.find((value) => String(value) === event.currentTarget.value) ?? 1
          setPlaybackSpeed(next)
          setSpeed(next)
        }}>
          {playbackSpeeds.map((value) => <option key={value} value={value}>x{value}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => window.dispatchEvent(new Event(replayReactionEvent))}>
        Làm lại
      </button>
      <p className="lab-replay-hint">{nitric ? 'Làm lại hoạt ảnh mô phỏng Cu' : 'Làm lại: thả hạt kim loại vào ống'}</p>
      {nitric ? <NitricResults cases={cases} /> : <HclResults input={input} grade={grade} />}
    </aside>
  )
}

function HclResults({ input, grade }: { input: ReactionInput; grade: number }) {
  const metal = METALS[input.metal ?? 'Zn']
  const state = computeReaction(input)
  const { nZn, nHCl, limiting, excess } = state
  const reacts = metal.reactive && state.reacts !== false
  const nH2Max = reacts ? state.nH2Max : 0
  const consumed = !reacts ? 'Không có' : excess.mol === 0 ? `${metal.symbol} và HCl` : limiting
  const surplus = !reacts ? 'Kim loại và HCl giữ nguyên' : excess.mol === 0
    ? 'Không có' : `${excess.species} · ${format.format(excess.mol)} mol`
  const equation = reacts
    ? `${metal.symbol} + 2HCl → ${metal.symbol}Cl₂ + H₂↑`
    : `${metal.symbol} + HCl: không phản ứng`
  const rows = [
    [`${metal.symbol} ban đầu`, `${format.format(nZn)} mol`],
    ['HCl ban đầu', `${format.format(nHCl)} mol`],
    ['Chất hết', consumed],
    ['Chất dư', surplus],
    ['H₂ tối đa', `${format.format(nH2Max)} mol`],
    ['Thể tích H₂ ở đkc', `${format.format(nH2Max * 24.79)} L`],
  ]

  return (
    <>
      {grade >= 10 && <table>
        <caption>Kết quả mô phỏng</caption>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
          ))}
        </tbody>
      </table>}
      <p className="lab-equation">{equation}</p>
      <p>{reacts ? 'Có bọt khí không màu, kim loại tan dần.' : 'Không có bọt khí. Kim loại và dung dịch không đổi.'}
        {reacts && state.rate >= 0.7 && ' Ống nghiệm có thể nóng lên.'}
        {reacts && metal.id === 'Fe' && ' Dung dịch có màu lục nhạt.'}
      </p>
      {grade >= 10 && <p>Khi kết thúc — Chất hết: {consumed}. Chất dư: {surplus}.</p>}
      <Curriculum grade={grade} />
    </>
  )
}
