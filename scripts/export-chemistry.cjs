// Xuat du lieu kim loai/acid/dong hoc tu legacy data.js sang src/data/chemistry.json (muoi duoc suy ra boi luat MetalAcid, khong xuat).
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'legacy', 'js');
const win = {}; win.window = win;
const ctx = vm.createContext(win);
for (const n of ['util', 'data', 'reactions', 'simulation']) vm.runInContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), ctx);
const D = win.CL.data;
const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻' };
const uni = (s) => s.replace(/<sub>(\d+)<\/sub>/g, (_, d) => [...d].map((c) => SUB[c]).join(''))
  .replace(/<sup>([^<]*)<\/sup>/g, (_, t) => [...t].map((c) => SUP[c] ?? c).join('')).replace(/&nbsp;/g, ' ');
const ANION = { HCl: { formula: 'Cl', charge: 1 }, H2SO4: { formula: 'SO4', charge: 2 } };
const strip = (o, drop) => Object.fromEntries(Object.entries(o).filter(([k]) => !drop.includes(k)));
const mapVals = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, uni(v)]));
const out = {
  VM: D.VM, KA2: D.KA2,
  metals: Object.fromEntries(Object.entries(D.metals).map(([k, m]) => [k, { ...m, look: uni(m.look) }])), metalOrder: D.metalOrder,
  acids: Object.fromEntries(Object.entries(D.acids).map(([k, a]) => [k, { ...strip(a, ['formulaHtml', 'anionHtml']), anion: ANION[k], ...(k === 'H2SO4' ? { ka2: D.KA2 } : {}) }])), acidOrder: D.acidOrder,
  kinetics: D.kinetics, obsShort: mapVals(D.obsShort), why: mapVals(D.why), whySpecial: mapVals(D.whySpecial),
};
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'chemistry.json'), JSON.stringify(out, null, 1) + '\n');
// Vang cho T1.5/T1.6: legacy getReaction/stoich/hPlus + chay mo phong tren luoi dau vao.
const R = win.CL.reactions, S = win.CL.sim, gold = { reactions: [], stoich: [], hPlus: [], sim: [] };
const metals = D.metalOrder, acids = D.acidOrder, round = (x) => (typeof x === 'number' ? +x.toPrecision(12) : x);
for (const m of metals) for (const a of acids) {
  const r = R.getReaction(m, a);
  gold.reactions.push({ m, a, occurs: r.occurs, eqText: r.eqText, coef: r.coef ?? null, ratio: r.ratio ?? null, salt: r.salt ? { formulaText: r.salt.formulaText, M: r.salt.M, perMetal: r.salt.perMetal } : null, kin: r.kin ?? null });
}
const masses = [0.1, 0.5, 2, 5], vols = [10, 50, 100], concs = [0.1, 1, 3], temps = [20, 25, 50, 80];
for (const m of metals) for (const a of acids) for (const massG of masses) for (const volMl of vols) for (const conc of concs) {
  const s = R.stoich({ metalId: m, massG, acidId: a, volMl, conc, gas: 'dkc' });
  gold.stoich.push([m, a, massG, volMl, conc, s.occurs, s.limiting, [s.nMetal, s.nAcid, s.nH2, s.vH2L, s.nSalt, s.mSalt, s.metalLeft, s.acidLeft].map(round)]);
}
for (const a of acids) for (const c of [0, 0.1, 0.5, 1, 3]) gold.hPlus.push([a, c, round(R.hPlus(a, c))]);
for (const m of metals) for (const a of acids) for (const massG of [0.5, 2]) for (const volMl of [10, 50]) for (const conc of [0.5, 2]) for (const tempC of temps) {
  const t = S.createTube('x'); S.setMetal(t, m); S.setAcid(t, a); t.massG = massG; t.volMl = volMl; t.conc = conc; t.tempC = tempC;
  S.runToEnd(t, 20000);
  gold.sim.push([m, a, massG, volMl, conc, tempC, t.ended, [t.t, t.nMetal, t.nAcid, t.nH2, t.nSalt, t.maxRate, t.tGas ?? -1].map(round), JSON.stringify(Object.keys(t.flags).filter((k) => t.flags[k]).sort()), R.observe(t).length]);
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'core', '__golden__', 'chemistry-golden.json'), JSON.stringify(gold) + '\n');
console.log(gold.reactions.length, gold.stoich.length, gold.sim.length);

// S2.2: toan bo CL.data (gom ngan hang cau hoi, chuoi HTML) cho cac module chuyen nguyen van.
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'legacy-data.json'), JSON.stringify(D, null, 1) + '\n');
