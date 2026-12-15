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
