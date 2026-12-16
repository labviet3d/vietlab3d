// Nap logic legacy bang vm, in va ghi so lieu co so vao src/core/__golden__/legacy-baseline.json.
// Chay: node scripts/legacy-stats.cjs   (can legacy/js tu scripts/extract-legacy.py)
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const ORDER = ['util', 'data', 'reactions', 'simulation', 'data-library', 'library', 'data-scenes', 'exp-dsl',
  'data-apparatus', 'data-procs', 'data-procs-hz', 'data-exp-10', 'data-exp-11', 'data-exp-12', 'sandbox', 'ops-core'];
const win = {}; win.window = win; win.console = console;
const ctx = vm.createContext(win);
for (const n of ORDER) vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx, { filename: n + '.js' });
const CL = win.CL, L = CL.lib, lib = CL.library;
const count = (f) => lib.filter(f).length;
const eqs = lib.flatMap((it) => it.eqs || []);
const checked = eqs.map((e) => L.check(L.parseEq(e)));
const stats = {
  library: lib.length,
  hazard: count((i) => L.kind(i) === 'hazard'), teach: count((i) => L.kind(i) === 'teach'),
  byGrade: [10, 11, 12].map((g) => count((i) => i.grade === g)),
  byLevel: { SAFE_DEMO: count((i) => i.level === 1), SUPERVISED: count((i) => i.level === 2), VIRTUAL_ONLY: count((i) => i.level === 3), HIGH_RISK: count((i) => i.level === 4) },
  equations: eqs.length, balanced: checked.filter((c) => c && c.ok).length,
  skipped: checked.filter((c) => c && c.skipped).length, // polymer/hydrate/he so n: legacy kiem bang tay
  unbalanced: checked.filter((c) => c && !c.skipped && !c.ok).length,
  sandboxRules: CL.sandbox.RULES.length, sandboxSpecies: Object.keys(CL.sandbox.SPECIES).length,
  sandboxReagents: Object.keys(CL.sandbox.REAGENTS).length,
};
const out = path.join(__dirname, '..', 'src', 'core', '__golden__', 'legacy-baseline.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(stats, null, 2) + '\n');
console.log(stats);

// Vang cho T1.3: ket qua legacy cua check/filter/sort/tree/norm tren thu vien that.
const codes = (l) => l.map((i) => i.code);
const filters = [{ grade: 10 }, { grade: 11, level: 3 }, { kind: 'teach' }, { kind: 'hazard', grade: 12 }, { level: 4 },
  { q: 'dong' }, { q: 'H2SO4 dac' }, { q: 'Cu NO3' }, { q: 'ket tua trang' }, { grade: 10, chapter: lib.find((i) => i.grade === 10).chapter },
  { category: L.category(lib[0]) }, { q: 'zzzz' }];
const t = L.tree(lib);
const golden = {
  checks: eqs.map((e) => { const c = L.check(L.parseEq(e)); return [e, c.skipped ? 'skipped' : c.ok ? 'ok' : 'bad']; }),
  parse: eqs.slice(0, 40).map((e) => { const p = L.parseEq(e); return p.type === 'rxn' ? [e, L.eqUni(p), p.lhs.concat(p.rhs).map((x) => x.sp && [x.sp.atoms, x.sp.charge])] : [e, L.eqUni(p)]; }),
  sort: codes(L.sort(lib.slice().reverse())),
  filters: filters.map((f) => ({ f, codes: codes(L.filter(lib, f)) })),
  tree: Object.fromEntries(Object.entries(t).map(([g, cs]) => [g, Object.fromEntries(Object.entries(cs).map(([c, ls]) => [c, Object.fromEntries(Object.entries(ls).map(([l, a]) => [l, codes(a)]))]))])),
  norm: ['Đồng(II) sunfat', 'H₂SO₄ đặc', 'Fe³⁺ + OH⁻', 'Ca(OH)₂'].map((s) => [s, L.norm(s)]),
  category: lib.map((i) => L.category(i)),
};
fs.writeFileSync(path.join(path.dirname(out), 'library-golden.json'), JSON.stringify(golden) + '\n');
