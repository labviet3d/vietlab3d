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

// S3.8: hold() vuot max, ro khi (leak), tick dai/tam dung.
const CONTOPS = { pour: 1, bubble: 1, heat: 1 };
function prepared(code, mode) {
  const core = OC.create(CL.procs[code], CL.scenes[code], { mode: mode || 'guided' });
  CL.procs[code].need.forEach((n) => core.pick(n[0], n[1])); core.confirmApparatus();
  return core;
}
function untilStep(core, id) { // chay loi giai chuan toi truoc buoc id
  for (const a of core.solution()) { if (a.id === id || a.answer === id || (a.cont && core.current() && core.current().id === id) || (core.current() && core.current().id === id)) return a; drive(core, [a]); }
  return null;
}
const s38 = { over: [], leak: [], tick: [] };
for (const c of codes) {
  const st = CL.procs[c].steps.find((s) => CONTOPS[s.op]);
  if (!st) continue;
  const core = prepared(c); const a = untilStep(core, st.id);
  const stp = core.step(st.id);
  const r = [js(core.hold({ op: st.op, chem: st.chem || null, v: st.v || 0 }, stp.max + 1)), stp.done, stp.over, stp.acc, js(core.result().errors), core.log.length];
  s38.over.push([c, st.id, r]);
}
for (const c of ['HH10-NLH-012', 'HH11-HC-015', 'DH12-017']) {
  for (const waitS of [3, 9, 20]) {
    const core = prepared(c); const s1 = CL.procs[c].steps[0];
    const r0 = js(core.act({ op: s1.op, chem: s1.chem || null, v: s1.v || 0, n: s1.n ? s1.n[0] : 1 }));
    core.tick(waitS); core.tick(0.5);
    s38.leak.push([c, waitS, r0, js(core.lastLeak || null), js(core.result().errors), core.step(s1.id).leakFlag || false]);
  }
  // da mo i lua kip thoi gian thi khong ro
  const core = prepared(c); const acts = core.solution(); drive(core, acts.slice(0, 2)); core.tick(30);
  s38.leak.push([c, 'solved', js(core.lastLeak || null), js(core.result().errors)]);
}
for (const c of codes.slice(0, 30)) {
  const core = prepared(c);
  core.tick(1e6); const t1 = [core.elapsed, core.phase, core.steps().filter((s) => s.done).length];
  core.pause(true); core.tick(100); const t2 = [core.elapsed, core.paused];
  core.pause(false); core.tick(1e6); const t3 = [core.elapsed, core.phase, core.steps().filter((s) => s.done).length, core.finished()];
  const pre = OC.create(CL.procs[c], CL.scenes[c], { mode: 'guided' }); pre.tick(50);
  s38.tick.push([c, t1, t2, t3, pre.elapsed]);
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'core', '__golden__', 'ops-s38-golden.json'), JSON.stringify(s38) + '\n');
console.log('s38', s38.over.length, s38.leak.length, s38.tick.length, 'leak flagged', s38.leak.filter((x) => x[3]).length);
