// Xuat CL.scenes (110), CL.procs (110), CL.apparatus (33) tu legacy sang src/data/{scenes,procs,apparatus}.json (S2.3).
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const ORDER = ['util', 'data', 'reactions', 'simulation', 'data-library', 'library', 'data-scenes', 'exp-dsl', 'data-apparatus', 'data-procs', 'data-procs-hz', 'data-exp-10', 'data-exp-11', 'data-exp-12'];
const win = {}; win.window = win;
const ctx = vm.createContext(win);
for (const n of ORDER) vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx);
const { scenes, procs, apparatus, library } = win.CL;
const order = (o) => Object.fromEntries(library.map((i) => [i.code, o[i.code]])); // theo thu tu thu vien
const w = (n, v) => fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', n + '.json'), JSON.stringify(v, null, 1) + '\n');
w('scenes', order(scenes)); w('procs', order(procs)); w('apparatus', apparatus);
const keys = (arr) => Object.fromEntries(Object.entries(arr.reduce((m, o) => { Object.keys(o).forEach((k) => (m[k] = (m[k] || 0) + 1)); return m; }, {})));
console.log('scene keys', keys(Object.values(scenes)));
console.log('proc keys', keys(Object.values(procs)));
console.log('step keys', keys(Object.values(procs).flatMap((p) => p.steps)));
console.log('chem keys', keys(Object.values(procs).flatMap((p) => p.chems)));
console.log('phase keys', keys(Object.values(scenes).flatMap((s) => s.ph)));
console.log('ops', [...new Set(Object.values(procs).flatMap((p) => p.steps.map((s) => s.op)))]);
console.log('app keys', keys(apparatus));
