import { useState } from 'react'
import { grading as G } from '../core/legacy/grading'
import { questions as Q } from '../core/legacy/questions'
import { calcBank as B } from '../core/legacy/calcBank'
import { addRecord } from './progress'
import { Icon } from './icons'
import { Button } from './v3/button'
import { CARD, FIELD, OPT, PAGE, RADIO } from './v3/classes'

// Câu hỏi sinh bởi mã legacy đã chuyển (src/core/legacy). Chuỗi HTML chỉ có <sub>/<sup>/<b>/<br>, nguồn nội bộ đã đóng gói.
/* eslint-disable @typescript-eslint/no-explicit-any */
const H = ({ html, tag: T = 'span' }: { html: string; tag?: 'span' | 'p' | 'div' }) => <T dangerouslySetInnerHTML={{ __html: html }} />

export function QuestionView({ q, onGraded }: { q: any; onGraded?: (score: number) => void }) {
  const [resp, setResp] = useState<any>(q.type === 'multi' || q.type === 'explain' ? [] : q.type === 'tf' || q.type === 'fill' || q.type === 'match' || q.type === 'balance' || q.type === 'calc' ? [] : '')
  const [res, setRes] = useState<any>(null)
  const set = (i: number, v: unknown) => { const a = [...resp]; a[i] = v; setResp(a) }
  const lock = res !== null
  const opts = (type: 'radio' | 'checkbox') => q.options.map((o: any) => (
    <label key={o.id} className={OPT}><input type={type} name={q.id} className={RADIO} disabled={lock}
      checked={type === 'radio' ? resp === o.id : resp.includes(o.id)}
      onChange={() => setResp(type === 'radio' ? o.id : resp.includes(o.id) ? resp.filter((x: string) => x !== o.id) : [...resp, o.id])} /> <H html={o.text} /></label>
  ))
  let body
  switch (q.type) {
    case 'mcq': case 'predict': case 'applied': body = opts('radio'); break
    case 'multi': case 'explain': body = opts('checkbox'); break
    case 'tf': body = q.statements.map((s: any, i: number) => (
      <div key={i} className="grid gap-2 rounded-2xl border border-line bg-s2 p-3"><H html={s.text} />
        <div className="flex gap-2">{[true, false].map((v) => <label key={String(v)} className={`${OPT} flex-1 justify-center`}><input type="radio" name={`${q.id}-${i}`} className={RADIO} disabled={lock} checked={resp[i] === v} onChange={() => set(i, v)} /> {v ? 'Đúng' : 'Sai'}</label>)}</div></div>)); break
    case 'fill': body = q.blanks.map((_: any, i: number) => (
      <label key={i} className="flex flex-wrap items-center gap-2">Chỗ trống {i + 1}<input type="text" className={`${FIELD} w-44`} disabled={lock} value={resp[i] ?? ''} onChange={(e) => set(i, e.currentTarget.value)} /></label>)); break
    case 'match': body = q.left.map((l: any, i: number) => (
      <label key={i} className="flex flex-wrap items-center gap-2"><H html={l.text} /><select className={FIELD} disabled={lock} value={resp[i] ?? ''} onChange={(e) => set(i, e.currentTarget.value === '' ? undefined : Number(e.currentTarget.value))}>
        <option value="">—</option>{q.right.map((r: string, j: number) => <option key={j} value={j}>{r.replace(/<[^>]+>/g, '')}</option>)}</select></label>)); break
    case 'writeEq': body = <input type="text" aria-label="Phương trình" className={`${FIELD} w-full`} disabled={lock} value={resp} onChange={(e) => setResp(e.currentTarget.value)} />; break
    case 'balance': body = <p>{q.skeleton.terms.map((t: any, i: number) => (
      <span key={i}>{i > 0 && (t.side === 'R' && q.skeleton.terms[i - 1].side === 'L' ? ' → ' : ' + ')}
        <input type="number" min={1} aria-label={`Hệ số ${i + 1}`} className={`${FIELD} w-16 px-2 text-center`} disabled={lock} value={resp[i] ?? ''} onChange={(e) => set(i, e.currentTarget.value === '' ? undefined : Number(e.currentTarget.value))} /><H html={t.html} /></span>))}</p>; break
    case 'calc': body = q.parts.map((p: any, i: number) => (
      <label key={i} className="flex flex-wrap items-center gap-2">{p.label}<input type="text" inputMode="decimal" className={`${FIELD} w-40 text-right tabular-nums`} disabled={lock} value={resp[i] ?? ''} onChange={(e) => set(i, e.currentTarget.value)} /> {p.unit}</label>)); break
    default: body = <p className="text-ink-2">Dạng câu hỏi này chưa hỗ trợ.</p>
  }
  const check = () => {
    const r = G.grade(q, resp); setRes(r); onGraded?.(r.score)
  }
  return (
    <div className={`${CARD} q`}>
      <H tag="p" html={q.statement ?? q.prompt} />
      <div className="grid gap-2">{body}</div>
      {!lock && <div><Button variant="primary" onPress={check}>Kiểm tra</Button></div>}
      {lock && <div className="grid gap-2 rounded-2xl bg-s2 p-3" role="status">
        <p className={`flex items-center gap-2 font-bold ${res.correct ? 'text-lv1' : 'text-danger'}`}><Icon name={res.correct ? 'hoanthanh' : 'nguyhiem'} size={20} />{res.correct ? 'Đúng' : res.score > 0 ? `Đúng một phần (${Math.round(res.score * 100)}%)` : 'Chưa đúng'}</p>
        {res.items.filter((i: any) => i.msg).map((i: any, k: number) => <H key={k} tag="p" html={i.msg} />)}
        {(q.explain || q.solution) && <H tag="div" html={q.explain || q.solution} />}
      </div>}
    </div>
  )
}

const PRACTICE_TYPES = Q.TYPES.filter((t: any) => t.id !== 'lab') as { id: string; label: string }[]

export function PracticeTab() {
  const [type, setType] = useState(PRACTICE_TYPES[0].id)
  const [n, setN] = useState(0)
  const [q, setQ] = useState<any>(() => Q.generate(PRACTICE_TYPES[0].id, {}))
  const next = (t = type) => { setQ(Q.generate(t, {})); setN(n + 1) }
  return (
    <section aria-label="Luyện tập" className={PAGE}>
      <h2 className="text-2xl font-bold">Luyện tập</h2>
      <label className="grid gap-1 font-semibold">Dạng câu hỏi <select className={FIELD} value={type} onChange={(e) => { setType(e.currentTarget.value); next(e.currentTarget.value) }}>
        {PRACTICE_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
      <QuestionView key={n} q={q} onGraded={(s) => void addRecord({ type: 'practice', code: 'practice', name: q.group ?? 'Luyện tập', score: s, total: 1, ts: Date.now() })} />
      <div><Button onPress={() => next()}>Câu mới</Button></div>
    </section>
  )
}

export function CalcTab() {
  const forms = B.forms as { id: number; title: string; level: number; theory: string; method: string[]; formulas: string[]; mistakes: string[] }[]
  const [id, setId] = useState(forms[0].id)
  const [n, setN] = useState(0)
  const [q, setQ] = useState<any>(() => B.generate(forms[0].id, {}))
  const f = forms.find((x) => x.id === id)!
  const next = (i = id) => { setQ(B.generate(i, {})); setN(n + 1) }
  return (
    <section aria-label="Bài tính" className={PAGE}>
      <h2 className="text-2xl font-bold">Bài tính</h2>
      <label className="grid gap-1 font-semibold">Dạng bài <select className={FIELD} value={id} onChange={(e) => { const i = Number(e.currentTarget.value); setId(i); next(i) }}>
        {forms.map((x) => <option key={x.id} value={x.id}>{x.id}. {x.title}</option>)}</select></label>
      <details className="rounded-3xl bg-s1 px-4"><summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Lý thuyết và phương pháp</summary>
        <div className="grid gap-2 pb-3"><H tag="p" html={f.theory} />
        <ol className="grid list-decimal gap-1 pl-5">{f.method.map((m, i) => <li key={i}><H html={m} /></li>)}</ol>
        <ul className="grid list-disc gap-1 pl-5">{f.formulas.map((m, i) => <li key={i}><H html={m} /></li>)}</ul></div>
      </details>
      <QuestionView key={n} q={q} onGraded={(s) => void addRecord({ type: 'practice', code: `calc-${id}`, name: f.title, score: s, total: 1, ts: Date.now() })} />
      <div><Button onPress={() => next()}>Bài mới</Button></div>
    </section>
  )
}
