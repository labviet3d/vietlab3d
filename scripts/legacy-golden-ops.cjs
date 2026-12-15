// Vang cho S3.4: chay loi giai chuan (core.solution) cho 110 quy trinh + ca loi. Chay: node scripts/legacy-golden-ops.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const win = { }; win.window = win; win.console = console;
const ctx = vm.createContext(win);
for (const n of ['util', 'data', 'reactions', 'simulation', 'data-library', 'library', 'data-scenes', 'scene', 'exp-dsl', 'data-apparatus', 'data-procs', 'data-procs-hz', 'data-exp-10', 'data-exp-11', 'data-exp-12', 'ops-core']) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx, { filename: n }); } catch (e) { if (n !== 'scene') throw e; }
}
const CL = win.CL, OC = CL.opsCore;
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const js = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
function drive(core, acts) {
  const out = [];
  for (const a of acts) {
    if (a.wait) { core.tick(a.wait); out.push('w'); }
    else if (a.answer) out.push(js(core.answer(a.answer, a.opt)));
    else if (a.cont) { out.push(js(core.hold(a, a.amt))); out.push(js(core.release(a))); }
    else out.push(js(core.act(a)));
    core.tick(0.01);
  }
  return out;
}
function runProc(code, mode) {
  const core = OC.create(CL.procs[code], CL.scenes[code], { mode });
  const acts = core.solution();
  const picks = {}; CL.procs[code].need.forEach((n) => { picks[n[0]] = n[1]; });
  Object.entries(picks).forEach(([id, n]) => core.pick(id, n));
  const conf = js(core.confirmApparatus());
  const res = drive(core, acts);
  core.checkDone();
  return { conf, res: hash(JSON.stringify(res)), result: js(core.result()), phase: core.phase, finished: core.finished(), states: hash(JSON.stringify(core.states())), log: core.log.length, phaseNow: core.phaseNow() };
}
const codes = CL.library.map((i) => i.code);
const out = { guided: codes.map((c) => [c, runProc(c, 'guided')]), self: codes.slice(0, 40).map((c) => [c, runProc(c, 'self')]), errors: [] };
// ca loi: dung cu sai, thao tac sai, che do free
for (const c of codes.slice(0, 25)) {
  const core = OC.create(CL.procs[c], CL.scenes[c], { mode: 'guided' });
  core.pick('goggles', 1); core.pick('tripod', 3);
  const r1 = js(core.confirmApparatus());
  const r2 = js(core.act({ op: 'shake', v: 0, n: 1 }));
  const r3 = js(core.answer('s1', 0));
  const f = OC.create(CL.procs[c], CL.scenes[c], { mode: 'free' });
  const r4 = js(f.act({ op: 'ignite', v: 0 }));
  out.errors.push([c, r1, r2, r3, r4, js(core.result()), js(f.result())]);
}
out.hint = (() => { const core = OC.create(CL.procs[codes[0]], CL.scenes[codes[0]], { mode: 'guided' }); return js(core.hint()); })();
out.cleanup = codes.slice(0, 5).map((c) => js(OC.cleanupQ(CL.procs[c])));
fs.writeFileSync(path.join(__dirname, '..', 'src', 'core', '__golden__', 'ops-golden.json'), JSON.stringify(out) + '\n');
const fin = out.guided.filter(([, r]) => r.finished).length;
console.log('guided finished', fin, '/', codes.length, 'self finished', out.self.filter(([, r]) => r.finished).length, '/ 40');
