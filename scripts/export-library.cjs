// Xuat CL.library (110 muc) tu legacy sang src/data/library.json. Them kind cho moi muc (legacy chi ghi kind cho muc 'teach').
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const ORDER = ['util', 'data', 'reactions', 'simulation', 'data-library', 'library', 'data-scenes', 'exp-dsl',
  'data-apparatus', 'data-procs', 'data-procs-hz', 'data-exp-10', 'data-exp-11', 'data-exp-12'];
const win = {}; win.window = win;
const ctx = vm.createContext(win);
for (const n of ORDER) vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx);
const L = win.CL.lib;
const items = win.CL.library.map((it) => ({ ...JSON.parse(JSON.stringify(it)), kind: L.kind(it) }));
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'library.json'), JSON.stringify(items, null, 1) + '\n');
console.log(items.length, 'muc');
