// Vang cho S2.2: cau hoi/bai tinh/cham diem sinh tu legacy voi hat giong co dinh.
// Chay: node scripts/legacy-golden-quiz.cjs  (can legacy/js)
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const win = {}; win.window = win;
const ctx = vm.createContext(win);
for (const n of ['util', 'data', 'reactions', 'simulation', 'grading', 'calc-bank', 'questions', 'data-library', 'library', 'data-scenes', 'exp-dsl', 'data-apparatus', 'data-procs', 'data-procs-hz', 'data-exp-10', 'data-exp-11', 'data-exp-12']) vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx);
const { util: U, questions: Q, calcBank: B, grading: G, sim: S, lib: L, library } = win.CL;
const js = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
const out = { questions: [], calc: [], examples: [], grade: [], eq: [], tube: [], libq: [] };

const SEEDS = [1, 2, 3, 4, 5];
const correct = (q) => {
  switch (q.type) {
    case 'mcq': case 'predict': case 'applied': case 'multi': case 'explain': return q.answer;
    case 'tf': return q.statements.map((s) => s.answer);
    case 'fill': return q.blanks.map((b) => b.accept[0]);
    case 'match': return q.left.map((l) => l.answer);
    case 'writeEq': return q.answerText;
    case 'balance': return q.skeleton.terms.map((t) => t.coef);
    case 'calc': return q.parts.map((p) => p.answer);
    default: return null;
  }
};
const gradeBoth = (q) => {
  if (q.type === 'lab') return null;
  const wrong = q.type === 'tf' || q.type === 'fill' || q.type === 'match' || q.type === 'balance' || q.type === 'calc' || q.type === 'multi' || q.type === 'explain' ? [] : q.type === 'writeEq' ? 'x' : '__none__';
  return { ok: js(G.grade(q, correct(q))), bad: js(G.grade(q, wrong)) };
};
for (const seed of SEEDS) for (const t of Q.TYPES.map((x) => x.id)) {
  U.seed(seed);
  const q = Q.generate(t, {});
  out.questions.push([seed, t, js(q)]);
  out.grade.push([seed, t, gradeBoth(q)]);
}
for (const seed of SEEDS) for (let i = 1; i <= 12; i++) { U.seed(seed * 100 + i); const g = B.generate(i); out.calc.push([seed, i, js(g)]); out.grade.push([seed, 'calc' + i, gradeBoth(g)]); }
for (let i = 1; i <= 12; i++) out.examples.push([i, js(B.example(i))]);
for (const e of ['Zn + 2HCl -> ZnCl2 + H2', 'Zn + 2HCl → ZnCl₂ + H₂↑', '2Zn + 4HCl -> 2ZnCl2 + 2H2', 'Zn + HCl -> ZnCl2 + H2', 'Zn + 2HCl -> ZnCl2', 'abc', 'Zn + 2HCl -> ZnSO4 + H2'])
  out.eq.push([e, js(G.gradeEquation(e, 'Zn + 2HCl -> ZnCl2 + H2'))]);
for (const [m, a] of [['Zn', 'HCl'], ['Mg', 'H2SO4'], ['Cu', 'HCl'], ['Al', 'H2SO4']]) {
  const t = S.createTube('A'); S.setMetal(t, m); S.setAcid(t, a); S.runToEnd(t, 20000);
  U.seed(77); out.tube.push([m, a, js(Q.forTube(t))]);
  const t2 = S.createTube('B'); S.setMetal(t2, 'Fe'); S.setAcid(t2, a); S.runToEnd(t2, 20000);
  U.seed(78); out.tube.push([m, a, 'compare', js(Q.compare([t, t2]))]);
}
for (const it of library.slice(0, 110)) out.libq.push([it.code, js(L.questions(it, library))]);
fs.writeFileSync(path.join(__dirname, '..', 'src', 'core', '__golden__', 'quiz-golden.json'), JSON.stringify(out) + '\n');
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
