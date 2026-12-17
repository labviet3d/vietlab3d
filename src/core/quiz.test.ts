import { describe, expect, it } from 'vitest'
import raw from '../data/library.json'
import type { LibraryItem } from '../contract'
import golden from './__golden__/quiz-golden.json'
import { calcBank as B } from './legacy/calcBank'
import { grading as G } from './legacy/grading'
import { questions as Q } from './legacy/questions'
import { U } from './legacy/util'
import * as L from './library'
import * as S from './simulation'

const js = (x: unknown) => JSON.parse(JSON.stringify(x === undefined ? null : x))
const lib = raw as LibraryItem[]
const correct = (q: any) => {
  switch (q.type) {
    case 'mcq': case 'predict': case 'applied': case 'multi': case 'explain': return q.answer
    case 'tf': return q.statements.map((s: any) => s.answer)
    case 'fill': return q.blanks.map((b: any) => b.accept[0])
    case 'match': return q.left.map((l: any) => l.answer)
    case 'writeEq': return q.answerText
    case 'balance': return q.skeleton.terms.map((t: any) => t.coef)
    case 'calc': return q.parts.map((p: any) => p.answer)
  }
}
const gradeBoth = (q: any) => {
  if (q.type === 'lab') return null
  const wrong = ['tf', 'fill', 'match', 'balance', 'calc', 'multi', 'explain'].includes(q.type) ? [] : q.type === 'writeEq' ? 'x' : '__none__'
  return { ok: js(G.grade(q, correct(q))), bad: js(G.grade(q, wrong)) }
}

describe('S2.2 khớp legacy với hạt giống cố định', () => {
  const grades: unknown[] = []
  it('12 dạng câu hỏi × 5 hạt = 60 câu giống hệt (JSON)', () => {
    const got: unknown[] = []
    for (const seed of [1, 2, 3, 4, 5]) for (const t of Q.TYPES.map((x: any) => x.id)) {
      U.seed(seed); const q = Q.generate(t, {}); got.push([seed, t, js(q)]); grades.push([seed, t, gradeBoth(q)])
    }
    expect(got).toEqual(golden.questions)
  })
  it('12 dạng bài tính × 5 hạt = 60 bài và 12 ví dụ mẫu giống hệt', () => {
    const got: unknown[] = []
    for (const seed of [1, 2, 3, 4, 5]) for (let i = 1; i <= 12; i++) { U.seed(seed * 100 + i); const g = B.generate(i); got.push([seed, i, js(g)]); grades.push([seed, 'calc' + i, gradeBoth(g)]) }
    expect(got).toEqual(golden.calc)
    expect([...Array(12)].map((_, k) => [k + 1, js(B.example(k + 1))])).toEqual(golden.examples)
  })
  it('chấm điểm: 120 kết quả (đáp án đúng và sai) và 7 phương trình viết tay', () => {
    expect(grades).toEqual(golden.grade)
    expect(['Zn + 2HCl -> ZnCl2 + H2', 'Zn + 2HCl → ZnCl₂ + H₂↑', '2Zn + 4HCl -> 2ZnCl2 + 2H2', 'Zn + HCl -> ZnCl2 + H2', 'Zn + 2HCl -> ZnCl2', 'abc', 'Zn + 2HCl -> ZnSO4 + H2']
      .map((e) => [e, js(G.gradeEquation(e, 'Zn + 2HCl -> ZnCl2 + H2'))])).toEqual(golden.eq)
  })
  it('bộ câu hỏi theo ống nghiệm (forTube, compare) khớp trên 4 cặp', () => {
    const got: unknown[] = []
    for (const [m, a] of [['Zn', 'HCl'], ['Mg', 'H2SO4'], ['Cu', 'HCl'], ['Al', 'H2SO4']]) {
      const t = S.createTube('A'); S.setMetal(t, m); S.setAcid(t, a); S.runToEnd(t, 20000)
      U.seed(77); got.push([m, a, js(Q.forTube(t))])
      const t2 = S.createTube('B'); S.setMetal(t2, 'Fe'); S.setAcid(t2, a); S.runToEnd(t2, 20000)
      U.seed(78); got.push([m, a, 'compare', js(Q.compare([t, t2]))])
    }
    expect(got).toEqual(golden.tube)
  })
  it('L.questions của 110 thí nghiệm khớp (bước Dự đoán: phenOptions)', () => {
    expect(lib.map((it) => [it.code, js(L.questions(it, lib))])).toEqual(golden.libq)
    const q = L.questions(lib[0], lib)
    expect(L.gradeLib(q[0], q[0].answer)).toBe(1)
    expect(L.gradeLib(q[0], 'sai')).toBe(0)
  })
})

describe('phenChoices (bước Dự đoán)', () => {
  it('đúng 1 đáp án đúng + 3 nhiễu khác nhau, không trùng đáp án đúng, cho cả 110 thẻ; nhiễu ưu tiên cùng nhóm', () => {
    let sameGroup = 0, total = 0
    for (const it of lib) {
      const o = L.phenChoices(it, lib)
      expect(o.length, it.code).toBe(4)
      expect(o.filter((x) => x.ok).length, it.code).toBe(1)
      expect(new Set(o.map((x) => x.text)).size, it.code).toBe(4)
      for (const x of o.filter((y) => !y.ok)) { total++; if (lib.some((l) => l.group === it.group && l.code !== it.code && l.phen.startsWith(x.text.slice(0, 20)))) sameGroup++ }
    }
    expect(sameGroup / total).toBeGreaterThan(0.5)
  })
})
