// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/calc-bank.js. Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */
import { D, R, U } from './compat'


  const B = {};
  var G = {};   // G[i](opt) -> bài toán

  /* ------------------------- tiện ích ------------------------- */
  var f = U.fmt;
  function M(id) { return D.metals[id].M; }
  function Z(id) { return D.metals[id].z; }
  function AC(id) { return D.acids[id]; }
  function salt(mid, aid) { return D.salts[mid][aid]; }
  function nAcidOf(n, mid, aid) { return n * Z(mid) / AC(aid).h; }
  function nSaltOf(n, mid, aid) { return n * salt(mid, aid).perMetal; }
  function nH2Of(n, mid) { return n * Z(mid) / 2; }
  function sub(s) { return s; }
  function nsub(id) { return 'n<sub>' + id + '</sub>'; }
  function p(html, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</p>'; }
  function gasCond() { return U.rand() < 0.75 ? 'dkc' : 'dktc'; }
  function vmText(cond) { return cond === 'dkc' ? '24,79' : '22,4'; }
  function condWrong(cond) {
    return cond === 'dkc'
      ? { val: 22.4, msg: 'Bạn đang dùng 22,4 L/mol (đktc). Đề cho 25&nbsp;°C, 1 bar nên V<sub>m</sub> = 24,79 L/mol.' }
      : { val: 24.79, msg: 'Bạn đang dùng 24,79 L/mol. Đề cho đktc nên V<sub>m</sub> = 22,4 L/mol.' };
  }
  function nice(x, dec) { return Math.abs(x * Math.pow(10, dec) - Math.round(x * Math.pow(10, dec))) < 1e-7; }

  /* dòng phương trình + dòng số mol theo tỉ lệ (kiểu lời giải trong sách) */
  function eqRows(mid, aid, nM) {
    var rx = R.getReaction(mid, aid), r = rx.ratio;
    var row = [nM, nM * r.acid, nM * r.salt, nM * r.h2].map(function (x) { return f(x, 4); });
    return p(rx.eqHtml, 'eq') + p(row[0] + ' → ' + row[1] + ' → ' + row[2] + ' → ' + row[3] + ' (mol)', 'eq mol');
  }
  function acidName(aid) { return aid === 'HCl' ? 'HCl' : 'H<sub>2</sub>SO<sub>4</sub> loãng'; }

  function Vpart(label, ans, cond, dec) {
    return { type: 'num', label: label, unit: 'lít', answer: ans, dec: dec === undefined ? 3 : dec, tol: 0.015, alts: [condWrong(cond)] };
  }
  function numPart(label, unit, ans, dec) { return { type: 'num', label: label, unit: unit, answer: ans, dec: dec === undefined ? 2 : dec, tol: 0.015 }; }

  function pickMetal(list, acidId) {
    var l = list.slice();
    if (acidId === 'H2SO4') l = l.filter(function (x) { return x !== 'Ca'; });
    return U.pick(l);
  }

  /* ============================================================ *
   * Dạng 1: một kim loại + acid vừa đủ (V H2, C% acid, C% muối)   *
   * ============================================================ */
  G[1] = function (opt) {
    opt = opt || {};
    var mid, aid, n, mdd, cp, tries = 0;
    while (tries++ < 500) {
      mid = opt.metal || U.pick(['Zn', 'Mg', 'Fe', 'Al']);
      aid = opt.acid || U.pick(D.acidOrder);
      n = opt.n || U.pick([0.05, 0.1, 0.15, 0.2, 0.25]);
      if (opt.mdd) { mdd = opt.mdd; break; }
      cp = U.pick(aid === 'HCl' ? [3.65, 7.3, 14.6] : [4.9, 9.8, 19.6]);
      mdd = nAcidOf(n, mid, aid) * AC(aid).M * 100 / cp;
      if (nice(mdd, 0) && mdd >= 50 && mdd <= 500) { mdd = Math.round(mdd); break; }
    }
    var cond = opt.cond || gasCond(), vm = D.VM[cond];
    var m = U.round(n * M(mid), 2);
    var nA = nAcidOf(n, mid, aid), nH2 = nH2Of(n, mid), nS = nSaltOf(n, mid, aid);
    var V = nH2 * vm, cAcid = nA * AC(aid).M / mdd * 100;
    var mdds = m + mdd - 2 * nH2, cSalt = nS * salt(mid, aid).M / mdds * 100;
    var sl = salt(mid, aid);
    var stmt = 'Hòa tan hoàn toàn <b>' + f(m, 2) + ' gam ' + mid + '</b> vào <b>' + mdd + ' gam</b> dung dịch ' + acidName(aid) + ' vừa đủ.' +
      '<br>a) Tính thể tích khí H<sub>2</sub> thoát ra ' + D.GAS_LABEL[cond] + '.' +
      '<br>b) Tính C% của dung dịch ' + AC(aid).formulaHtml + ' đã dùng và C% của muối trong dung dịch sau phản ứng.';
    var sol = p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + p('Phương trình hóa học:') + eqRows(mid, aid, n) +
      p('a) V<sub>H<sub>2</sub></sub> = ' + f(nH2, 4) + ' × ' + vmText(cond) + ' = <b>' + f(V, 3) + ' lít</b>.') +
      p('b) C%<sub>' + AC(aid).formulaHtml + '</sub> = (' + f(nA, 4) + ' × ' + AC(aid).M + ') : ' + mdd + ' × 100% = <b>' + f(cAcid, 2) + '%</b>.') +
      p('m<sub>dd sau</sub> = m<sub>KL</sub> + m<sub>dd acid</sub> − m<sub>H<sub>2</sub></sub> = ' + f(m, 2) + ' + ' + mdd + ' − (' + f(nH2, 4) + ' × 2) = ' + f(mdds, 3) + ' gam.') +
      p('C%<sub>' + sl.formulaHtml + '</sub> = (' + f(nS, 4) + ' × ' + sl.M + ') : ' + f(mdds, 3) + ' × 100% ≈ <b>' + f(cSalt, 2) + '%</b>.');
    return {
      statement: stmt,
      parts: [Vpart('a) V(H₂)', V, cond), numPart('b) C% của ' + AC(aid).short, '%', cAcid, 2), numPart('b) C% của ' + sl.name, '%', cSalt, 2)],
      solution: sol
    };
  };

  /* ============================================================ *
   * Dạng 2: tính thể tích khí H2 (thuận / ngược)                  *
   * ============================================================ */
  G[2] = function (opt) {
    opt = opt || {};
    var aid = opt.acid || U.pick(D.acidOrder);
    var mid = opt.metal || pickMetal(['Mg', 'Al', 'Zn', 'Fe', 'Ca'], aid);
    if (mid === 'Ca') aid = 'HCl';
    var cond = opt.cond || gasCond(), vm = D.VM[cond];
    var n = opt.n || U.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.4]);
    var m = U.round(n * M(mid), 2), nH2 = nH2Of(n, mid), V = nH2 * vm;
    var dir = opt.dir || U.pick(['fwd', 'rev']);
    var excess = 'dung dịch ' + acidName(aid) + ' dư';
    if (dir === 'fwd') {
      return {
        statement: 'Cho <b>' + f(m, 2) + ' gam ' + mid + '</b> tác dụng hết với ' + excess + '. Tính thể tích khí H<sub>2</sub> thu được ' + D.GAS_LABEL[cond] + '.',
        parts: [Vpart('V(H₂)', V, cond)],
        solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + eqRows(mid, aid, n) +
          p('Theo PTHH: n<sub>H<sub>2</sub></sub> = ' + f(Z(mid) / 2, 2) + ' × ' + f(n, 4) + ' = ' + f(nH2, 4) + ' mol (n<sub>H<sub>2</sub></sub> = hóa trị/2 × n<sub>KL</sub>).') +
          p('V = ' + f(nH2, 4) + ' × ' + vmText(cond) + ' = <b>' + f(V, 3) + ' lít</b>.')
      };
    }
    var Vshown = U.round(V, cond === 'dkc' ? 2 : 2);
    return {
      statement: 'Cho một lượng ' + mid + ' tác dụng hết với ' + excess + ', thu được <b>' + f(Vshown, 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '. Tính khối lượng ' + mid + ' đã phản ứng.',
      parts: [numPart('m(' + mid + ')', 'gam', m, 2)],
      solution: p(nsub('H<sub>2</sub>') + ' = ' + f(Vshown, 2) + ' : ' + vmText(cond) + ' ≈ ' + f(nH2, 3) + ' mol.') + eqRows(mid, aid, n) +
        p(nsub(mid) + ' = ' + f(nH2, 3) + ' × ' + f(2 / Z(mid), 3) + ' = ' + f(n, 3) + ' mol (n<sub>KL</sub> = 2/hóa trị × n<sub>H<sub>2</sub></sub>).') +
        p('m<sub>' + mid + '</sub> = ' + f(n, 3) + ' × ' + M(mid) + ' = <b>' + f(m, 2) + ' gam</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 3: khối lượng muối                                        *
   * ============================================================ */
  G[3] = function (opt) {
    opt = opt || {};
    var aid = opt.acid || U.pick(D.acidOrder);
    var mode = opt.mode || U.pick(['single', 'mix']);
    if (mode === 'single') {
      var mid = pickMetal(['Mg', 'Al', 'Zn', 'Fe'], aid), n = U.pick([0.1, 0.15, 0.2, 0.25, 0.3]);
      var m = U.round(n * M(mid), 2), sl = salt(mid, aid), nS = nSaltOf(n, mid, aid), mS = nS * sl.M;
      var nH2 = nH2Of(n, mid), anion = aid === 'HCl' ? 71 : 96;
      return {
        statement: 'Hòa tan hoàn toàn <b>' + f(m, 2) + ' gam ' + mid + '</b> bằng dung dịch ' + acidName(aid) + ' dư. Cô cạn dung dịch sau phản ứng thu được bao nhiêu gam muối khan?',
        parts: [numPart('m(muối)', 'gam', mS, 2)],
        solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + eqRows(mid, aid, n) +
          p('Cách 1: m<sub>muối</sub> = ' + f(nS, 4) + ' × ' + sl.M + ' = <b>' + f(mS, 2) + ' gam</b>.') +
          p('Cách 2 (nhanh): n<sub>H<sub>2</sub></sub> = ' + f(nH2, 4) + ' mol → m<sub>muối</sub> = m<sub>KL</sub> + ' + anion + ' × n<sub>H<sub>2</sub></sub> = ' + f(m, 2) + ' + ' + anion + ' × ' + f(nH2, 4) + ' = ' + f(mS, 2) + ' gam.')
      };
    }
    var pair = U.shuffle(['Mg', 'Al', 'Zn', 'Fe']).slice(0, 2);
    var a = U.pick([0.05, 0.1, 0.15, 0.2]), b = U.pick([0.05, 0.1, 0.15, 0.2]);
    var mh = U.round(M(pair[0]) * a + M(pair[1]) * b, 2), nH2m = nH2Of(a, pair[0]) + nH2Of(b, pair[1]);
    var cond = opt.cond || gasCond(), vm = D.VM[cond], Vv = cond === 'dkc' ? U.round(nH2m * vm, 3) : U.round(nH2m * vm, 2);
    var anion2 = aid === 'HCl' ? 71 : 96, mSm = mh + anion2 * nH2m;
    return {
      statement: 'Hòa tan hoàn toàn <b>' + f(mh, 2) + ' gam</b> hỗn hợp ' + pair[0] + ' và ' + pair[1] + ' bằng dung dịch ' + acidName(aid) + ' dư, thu được <b>' + f(Vv, cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '. Tính khối lượng muối khan thu được khi cô cạn dung dịch.',
      parts: [numPart('m(muối)', 'gam', mSm, 2)],
      solution: p(nsub('H<sub>2</sub>') + ' = ' + f(Vv, cond === 'dkc' ? 3 : 2) + ' : ' + vmText(cond) + ' ≈ ' + f(nH2m, 3) + ' mol.') +
        p('Với ' + acidName(aid) + ' dư: ' + (aid === 'HCl' ? 'n<sub>Cl<sup>−</sup></sub> = 2n<sub>H<sub>2</sub></sub>' : 'n<sub>SO<sub>4</sub><sup>2−</sup></sub> = n<sub>H<sub>2</sub></sub>') + '.') +
        p('m<sub>muối</sub> = m<sub>KL</sub> + m<sub>gốc acid</sub> = ' + f(mh, 2) + ' + ' + anion2 + ' × ' + f(nH2m, 3) + ' ≈ <b>' + f(mSm, 2) + ' gam</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 4: C% acid cho trước → khối lượng dd acid, C% muối       *
   * ============================================================ */
  G[4] = function (opt) {
    opt = opt || {};
    var mid, aid, n, cp, mdd, tries = 0;
    while (tries++ < 800) {
      aid = U.pick(D.acidOrder);
      mid = pickMetal(['Mg', 'Al', 'Zn', 'Fe'], aid);
      n = U.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]);
      cp = U.pick(aid === 'HCl' ? [7.3, 10, 14.6, 20] : [4.9, 9.8, 14.7, 19.6, 20]);
      mdd = nAcidOf(n, mid, aid) * AC(aid).M * 100 / cp;
      if (nice(mdd, 0) && mdd >= 40 && mdd <= 400) { mdd = Math.round(mdd); break; }
    }
    var m = U.round(n * M(mid), 2), nA = nAcidOf(n, mid, aid), nH2 = nH2Of(n, mid), nS = nSaltOf(n, mid, aid), sl = salt(mid, aid);
    var mdds = m + mdd - 2 * nH2, cs = nS * sl.M / mdds * 100;
    return {
      statement: 'Cho <b>' + f(m, 2) + ' gam ' + mid + '</b> tác dụng vừa đủ với dung dịch ' + acidName(aid) + ' có nồng độ <b>' + f(cp, 2) + '%</b>.' +
        '<br>a) Tính khối lượng dung dịch acid đã dùng.<br>b) Tính C% của muối trong dung dịch thu được.',
      parts: [numPart('a) m(dd acid)', 'gam', mdd, 1), numPart('b) C% của ' + sl.name, '%', cs, 2)],
      solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + eqRows(mid, aid, n) +
        p('a) m<sub>acid</sub> = ' + f(nA, 4) + ' × ' + AC(aid).M + ' = ' + f(nA * AC(aid).M, 3) + ' gam → m<sub>dd acid</sub> = ' + f(nA * AC(aid).M, 3) + ' : ' + f(cp, 2) + '% = <b>' + f(mdd, 1) + ' gam</b>.') +
        p('b) m<sub>dd sau</sub> = ' + f(m, 2) + ' + ' + f(mdd, 1) + ' − ' + f(2 * nH2, 3) + ' = ' + f(mdds, 3) + ' gam.') +
        p('C%<sub>' + sl.formulaHtml + '</sub> = (' + f(nS, 4) + ' × ' + sl.M + ') : ' + f(mdds, 3) + ' × 100% ≈ <b>' + f(cs, 2) + '%</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 5: nồng độ mol                                            *
   * ============================================================ */
  G[5] = function (opt) {
    opt = opt || {};
    var mid, aid, n, V, cm, tries = 0;
    while (tries++ < 800) {
      aid = U.pick(D.acidOrder);
      mid = pickMetal(['Mg', 'Al', 'Zn', 'Fe'], aid);
      n = U.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]);
      V = U.pick([100, 200, 250, 300, 500]);
      cm = nAcidOf(n, mid, aid) * 1000 / V;
      if (nice(cm, 2) && cm >= 0.2 && cm <= 4) break;
    }
    var m = U.round(n * M(mid), 2), nA = nAcidOf(n, mid, aid), nS = nSaltOf(n, mid, aid), sl = salt(mid, aid), cs = nS * 1000 / V;
    return {
      statement: 'Hòa tan hoàn toàn <b>' + f(m, 2) + ' gam ' + mid + '</b> vào <b>' + V + ' mL</b> dung dịch ' + acidName(aid) + ' vừa đủ. Coi thể tích dung dịch không đổi sau phản ứng.' +
        '<br>a) Tính nồng độ mol của dung dịch acid.<br>b) Tính nồng độ mol của muối trong dung dịch sau phản ứng.',
      parts: [numPart('a) C<sub>M</sub> của ' + AC(aid).short, 'mol/L', cm, 2), numPart('b) C<sub>M</sub> của ' + sl.name, 'mol/L', cs, 3)],
      solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + eqRows(mid, aid, n) +
        p('a) C<sub>M</sub> acid = ' + f(nA, 4) + ' : ' + f(V / 1000, 3) + ' = <b>' + f(cm, 2) + ' M</b>.') +
        p('b) C<sub>M</sub> muối = ' + f(nS, 4) + ' : ' + f(V / 1000, 3) + ' = <b>' + f(cs, 3) + ' M</b> (V không đổi).')
    };
  };

  /* ============================================================ *
   * Dạng 6: kim loại dư (acid hết)                                 *
   * ============================================================ */
  G[6] = function (opt) {
    opt = opt || {};
    var mid, aid, nr, ex, nm, V, c, tries = 0;
    while (tries++ < 3000) {
      aid = U.pick(D.acidOrder);
      mid = U.pick(['Mg', 'Al', 'Zn', 'Fe']);
      nr = U.pick([0.05, 0.1, 0.15, 0.2]);
      ex = U.pick([0.5, 1]);
      var nAc = nr * Z(mid) / AC(aid).h;
      V = U.pick([100, 200, 250, 300, 500]);
      c = nAc * 1000 / V;
      nm = nr * (1 + ex);
      if (nice(c, 2) && c >= 0.1 && nice(nm * M(mid), 2)) break;
    }
    var m = U.round(nm * M(mid), 2), nA = nr * Z(mid) / AC(aid).h, nH2 = nH2Of(nr, mid), cond = gasCond(), vm = D.VM[cond];
    var left = (nm - nr) * M(mid), sl = salt(mid, aid), mS = nSaltOf(nr, mid, aid) * sl.M;
    return {
      statement: 'Cho <b>' + f(m, 2) + ' gam ' + mid + '</b> vào <b>' + V + ' mL</b> dung dịch ' + AC(aid).formulaHtml + ' <b>' + f(c, 2) + 'M</b>. Sau khi phản ứng xảy ra hoàn toàn thấy còn kim loại dư.' +
        '<br>a) Tính thể tích khí H<sub>2</sub> thu được ' + D.GAS_LABEL[cond] + '.<br>b) Tính khối lượng kim loại còn dư.<br>c) Tính khối lượng muối tạo thành.',
      parts: [Vpart('a) V(H₂)', nH2 * vm, cond), numPart('b) m(' + mid + ' dư)', 'gam', left, 2), numPart('c) m(muối)', 'gam', mS, 2)],
      solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(nm, 4) + ' mol; n<sub>' + AC(aid).formulaHtml + '</sub> = ' + f(c, 2) + ' × ' + f(V / 1000, 3) + ' = ' + f(nA, 4) + ' mol.') +
        p('Kim loại dư nên <b>acid phản ứng hết</b> → tính theo acid.') +
        p('Số mol H<sup>+</sup> = ' + AC(aid).h + ' × ' + f(nA, 4) + ' = ' + f(nA * AC(aid).h, 4) + ' mol; kim loại hóa trị ' + Z(mid) + ' nên ' + nsub(mid + ' pư') + ' = ' + f(nA * AC(aid).h, 4) + ' : ' + Z(mid) + ' = ' + f(nr, 4) + ' mol.') +
        eqRows(mid, aid, nr) +
        p('a) V<sub>H<sub>2</sub></sub> = ' + f(nH2, 4) + ' × ' + vmText(cond) + ' = <b>' + f(nH2 * vm, 3) + ' lít</b>.') +
        p('b) m<sub>' + mid + ' dư</sub> = (' + f(nm, 4) + ' − ' + f(nr, 4) + ') × ' + M(mid) + ' = <b>' + f(left, 2) + ' gam</b>.') +
        p('c) m<sub>muối</sub> = ' + f(nSaltOf(nr, mid, aid), 4) + ' × ' + sl.M + ' = <b>' + f(mS, 2) + ' gam</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 7: acid dư (kim loại hết)                                 *
   * ============================================================ */
  G[7] = function (opt) {
    opt = opt || {};
    var mid, aid, n, mdd, cp, ratio, tries = 0;
    while (tries++ < 3000) {
      aid = U.pick(D.acidOrder);
      mid = U.pick(['Mg', 'Al', 'Zn', 'Fe']);
      n = U.pick([0.1, 0.15, 0.2, 0.25]);
      mdd = U.pick([100, 150, 200, 250, 300]);
      cp = U.pick(aid === 'HCl' ? [7.3, 10, 14.6] : [9.8, 14.7, 19.6]);
      ratio = (mdd * cp / 100 / AC(aid).M) / nAcidOf(n, mid, aid);
      if (ratio >= 1.3 && ratio <= 3) break;
    }
    var m = U.round(n * M(mid), 2), nAc = mdd * cp / 100 / AC(aid).M, nUsed = nAcidOf(n, mid, aid), nLeft = nAc - nUsed;
    var nH2 = nH2Of(n, mid), cond = gasCond(), vm = D.VM[cond], sl = salt(mid, aid), nS = nSaltOf(n, mid, aid);
    var mdds = m + mdd - 2 * nH2, cs = nS * sl.M / mdds * 100, ca = nLeft * AC(aid).M / mdds * 100;
    return {
      statement: 'Cho <b>' + f(m, 2) + ' gam ' + mid + '</b> vào <b>' + mdd + ' gam</b> dung dịch ' + acidName(aid) + ' <b>' + f(cp, 2) + '%</b>. Phản ứng xảy ra hoàn toàn (kim loại tan hết).' +
        '<br>a) Tính thể tích khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '.<br>b) Tính C% của muối và C% của acid dư trong dung dịch sau phản ứng.',
      parts: [Vpart('a) V(H₂)', nH2 * vm, cond), numPart('b) C% của ' + sl.name, '%', cs, 2), numPart('b) C% của acid dư', '%', ca, 2)],
      solution: p(nsub(mid) + ' = ' + f(m, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol; n<sub>acid</sub> = (' + mdd + ' × ' + f(cp, 2) + '%) : ' + AC(aid).M + ' = ' + f(nAc, 4) + ' mol.') +
        eqRows(mid, aid, n) +
        p('Acid cần để hòa tan hết kim loại: ' + f(nUsed, 4) + ' mol &lt; ' + f(nAc, 4) + ' mol ⇒ <b>acid dư</b> ' + f(nLeft, 4) + ' mol → tính theo kim loại.') +
        p('a) V<sub>H<sub>2</sub></sub> = ' + f(nH2, 4) + ' × ' + vmText(cond) + ' = <b>' + f(nH2 * vm, 3) + ' lít</b>.') +
        p('b) m<sub>dd sau</sub> = ' + f(m, 2) + ' + ' + mdd + ' − ' + f(2 * nH2, 3) + ' = ' + f(mdds, 3) + ' gam.') +
        p('C%<sub>' + sl.formulaHtml + '</sub> = ' + f(nS * sl.M, 3) + ' : ' + f(mdds, 3) + ' × 100% ≈ <b>' + f(cs, 2) + '%</b>; C%<sub>acid dư</sub> = (' + f(nLeft, 4) + ' × ' + AC(aid).M + ') : ' + f(mdds, 3) + ' × 100% ≈ <b>' + f(ca, 2) + '%</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 8: hỗn hợp hai kim loại                                   *
   * ============================================================ */
  function solve2(m1, m2, k1, k2, m, h) { // M1 x + M2 y = m ; k1 x + k2 y = h
    var det = m1 * k2 - m2 * k1;
    return { x: (m * k2 - m2 * h) / det, y: (m1 * h - m * k1) / det, det: det };
  }
  G[8] = function (opt) {
    opt = opt || {};
    var aid = opt.acid || U.pick(D.acidOrder), cond = gasCond(), vm = D.VM[cond];
    var mode = opt.mode || U.pick(['two', 'two', 'cu']);
    if (mode === 'two') {
      var pair = U.shuffle(['Mg', 'Al', 'Zn', 'Fe']).slice(0, 2);
      var a = U.pick([0.05, 0.1, 0.15, 0.2]), b = U.pick([0.05, 0.1, 0.15, 0.2]);
      var mh = U.round(M(pair[0]) * a + M(pair[1]) * b, 2), nH2 = nH2Of(a, pair[0]) + nH2Of(b, pair[1]);
      var Vv = cond === 'dkc' ? U.round(nH2 * vm, 3) : U.round(nH2 * vm, 2), nH2s = Vv / vm;
      var k1 = Z(pair[0]) / 2, k2 = Z(pair[1]) / 2;
      return {
        statement: 'Cho <b>' + f(mh, 2) + ' gam</b> hỗn hợp X gồm ' + pair[0] + ' và ' + pair[1] + ' tác dụng hết với dung dịch ' + acidName(aid) + ' dư, thu được <b>' + f(Vv, cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '. Tính khối lượng mỗi kim loại trong X.',
        parts: [numPart('m(' + pair[0] + ')', 'gam', M(pair[0]) * a, 2), numPart('m(' + pair[1] + ')', 'gam', M(pair[1]) * b, 2)],
        solution: p('Đặt x = n<sub>' + pair[0] + '</sub>, y = n<sub>' + pair[1] + '</sub> (mol). n<sub>H<sub>2</sub></sub> = ' + f(Vv, cond === 'dkc' ? 3 : 2) + ' : ' + vmText(cond) + ' ≈ ' + f(nH2s, 3) + ' mol.') +
          p(R.getReaction(pair[0], aid).eqHtml) + p(R.getReaction(pair[1], aid).eqHtml) +
          p('Hệ phương trình: ' + M(pair[0]) + 'x + ' + M(pair[1]) + 'y = ' + f(mh, 2) + ' (khối lượng) và ' + f(k1, 2) + 'x + ' + f(k2, 2) + 'y = ' + f(nH2s, 3) + ' (số mol H<sub>2</sub>).') +
          p('Giải hệ: x = ' + f(a, 3) + ' mol; y = ' + f(b, 3) + ' mol.') +
          p('m<sub>' + pair[0] + '</sub> = ' + f(a, 3) + ' × ' + M(pair[0]) + ' = <b>' + f(M(pair[0]) * a, 2) + ' gam</b>; m<sub>' + pair[1] + '</sub> = ' + f(b, 3) + ' × ' + M(pair[1]) + ' = <b>' + f(M(pair[1]) * b, 2) + ' gam</b>.'),
        _check: { m: mh, V: Vv, pair: pair, a: a, b: b, k1: k1, k2: k2, aid: aid, vm: vm }
      };
    }
    /* hỗn hợp Cu + kim loại: Cu không tan */
    var mid = pickMetal(['Mg', 'Al', 'Zn', 'Fe'], aid), n = U.pick([0.1, 0.15, 0.2, 0.25]), cu = U.pick([1.6, 3.2, 4.8, 6.4]);
    var mM = U.round(n * M(mid), 2), mh2 = U.round(mM + cu, 2), nH2b = nH2Of(n, mid);
    return {
      statement: 'Cho <b>' + f(mh2, 2) + ' gam</b> hỗn hợp Cu và ' + mid + ' vào dung dịch ' + acidName(aid) + ' dư. Sau khi phản ứng kết thúc còn lại <b>' + f(cu, 2) + ' gam</b> chất rắn không tan.' +
        '<br>a) Tính thể tích khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '.<br>b) Tính phần trăm khối lượng của ' + mid + ' trong hỗn hợp.',
      parts: [Vpart('a) V(H₂)', nH2b * vm, cond), numPart('b) %m(' + mid + ')', '%', mM / mh2 * 100, 2)],
      solution: p('Cu đứng sau H nên <b>không phản ứng</b> với acid loãng ⇒ chất rắn không tan là Cu: m<sub>Cu</sub> = ' + f(cu, 2) + ' gam.') +
        p('m<sub>' + mid + '</sub> = ' + f(mh2, 2) + ' − ' + f(cu, 2) + ' = ' + f(mM, 2) + ' gam → ' + nsub(mid) + ' = ' + f(mM, 2) + ' : ' + M(mid) + ' = ' + f(n, 4) + ' mol.') + eqRows(mid, aid, n) +
        p('a) V<sub>H<sub>2</sub></sub> = ' + f(nH2b, 4) + ' × ' + vmText(cond) + ' = <b>' + f(nH2b * vm, 3) + ' lít</b>.') +
        p('b) %m<sub>' + mid + '</sub> = ' + f(mM, 2) + ' : ' + f(mh2, 2) + ' × 100% ≈ <b>' + f(mM / mh2 * 100, 2) + '%</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 9: hỗn hợp nhiều kim loại                                 *
   * ============================================================ */
  function det3(A) {
    return A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  }
  G[9] = function (opt) {
    opt = opt || {};
    var aid = opt.acid || U.pick(D.acidOrder), cond = gasCond(), vm = D.VM[cond];
    var mode = opt.mode || U.pick(['three', 'three', 'cu']);
    if (mode === 'three') {
      var tries = 0, tri, a, b, c, ratio, A, ok = false;
      while (tries++ < 500 && !ok) {
        tri = U.shuffle(['Mg', 'Al', 'Zn', 'Fe']).slice(0, 3);
        a = U.pick([0.05, 0.1, 0.15]); ratio = U.pick([1, 2]);
        b = a * ratio; c = U.pick([0.05, 0.1, 0.15, 0.2]);
        /* ẩn x,y,z = số mol tri[0], tri[1], tri[2]; điều kiện: n(tri[1]) = ratio × n(tri[0]) */
        A = [[M(tri[0]), M(tri[1]), M(tri[2])], [Z(tri[0]) / 2, Z(tri[1]) / 2, Z(tri[2]) / 2], [ratio, -1, 0]];
        ok = Math.abs(det3(A)) > 1e-6;
      }
      var mh = U.round(M(tri[0]) * a + M(tri[1]) * b + M(tri[2]) * c, 2);
      var nH2 = Z(tri[0]) / 2 * a + Z(tri[1]) / 2 * b + Z(tri[2]) / 2 * c;
      var Vv = cond === 'dkc' ? U.round(nH2 * vm, 3) : U.round(nH2 * vm, 2);
      var cond3 = ratio === 1 ? 'n<sub>' + tri[1] + '</sub> = n<sub>' + tri[0] + '</sub>' : 'n<sub>' + tri[1] + '</sub> = 2n<sub>' + tri[0] + '</sub>';
      return {
        statement: 'Hòa tan hoàn toàn <b>' + f(mh, 2) + ' gam</b> hỗn hợp gồm ' + tri.join(', ') + ' bằng dung dịch ' + acidName(aid) + ' dư, thu được <b>' + f(Vv, cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] +
          '. Biết ' + cond3 + '. Tính khối lượng mỗi kim loại trong hỗn hợp.',
        parts: tri.map(function (t, i) { return numPart('m(' + t + ')', 'gam', M(t) * [a, b, c][i], 2); }),
        solution: p('Đặt x, y, z lần lượt là số mol ' + tri[0] + ', ' + tri[1] + ', ' + tri[2] + '. n<sub>H<sub>2</sub></sub> = ' + f(Vv, cond === 'dkc' ? 3 : 2) + ' : ' + vmText(cond) + ' ≈ ' + f(nH2, 3) + ' mol.') +
          tri.map(function (t) { return p(R.getReaction(t, aid).eqHtml); }).join('') +
          p('Lập hệ 3 phương trình:') +
          p(M(tri[0]) + 'x + ' + M(tri[1]) + 'y + ' + M(tri[2]) + 'z = ' + f(mh, 2) + ' (khối lượng)') +
          p(f(Z(tri[0]) / 2, 2) + 'x + ' + f(Z(tri[1]) / 2, 2) + 'y + ' + f(Z(tri[2]) / 2, 2) + 'z = ' + f(nH2, 3) + ' (số mol H<sub>2</sub>)') +
          p('y = ' + (ratio === 1 ? '' : '2') + 'x (theo đề)') +
          p('Giải hệ: x = ' + f(a, 3) + '; y = ' + f(b, 3) + '; z = ' + f(c, 3) + ' (mol).') +
          p('Khối lượng: <b>m<sub>' + tri[0] + '</sub> = ' + f(M(tri[0]) * a, 2) + ' g; m<sub>' + tri[1] + '</sub> = ' + f(M(tri[1]) * b, 2) + ' g; m<sub>' + tri[2] + '</sub> = ' + f(M(tri[2]) * c, 2) + ' g</b>.'),
        _check: { tri: tri, a: a, b: b, c: c, ratio: ratio, m: mh, V: Vv, vm: vm }
      };
    }
    var pair = U.shuffle(['Mg', 'Al', 'Zn', 'Fe']).slice(0, 2);
    var x = U.pick([0.05, 0.1, 0.15]), y = U.pick([0.05, 0.1, 0.2]), cu = U.pick([3.2, 6.4]);
    var mh2 = U.round(M(pair[0]) * x + M(pair[1]) * y + cu, 2), nHx = nH2Of(x, pair[0]) + nH2Of(y, pair[1]);
    var V2 = cond === 'dkc' ? U.round(nHx * vm, 3) : U.round(nHx * vm, 2), nHs = V2 / vm;
    var mm = mh2 - cu;
    return {
      statement: 'Cho <b>' + f(mh2, 2) + ' gam</b> hỗn hợp gồm Cu, ' + pair[0] + ' và ' + pair[1] + ' vào dung dịch ' + acidName(aid) + ' dư, thu được <b>' + f(V2, cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + ' và còn lại <b>' + f(cu, 2) + ' gam</b> chất rắn không tan. Tính khối lượng mỗi kim loại ' + pair[0] + ', ' + pair[1] + ' và %m của Cu.',
      parts: [numPart('m(' + pair[0] + ')', 'gam', M(pair[0]) * x, 2), numPart('m(' + pair[1] + ')', 'gam', M(pair[1]) * y, 2), numPart('%m(Cu)', '%', cu / mh2 * 100, 2)],
      solution: p('Cu không phản ứng ⇒ m<sub>Cu</sub> = ' + f(cu, 2) + ' g; m<sub>' + pair[0] + '</sub> + m<sub>' + pair[1] + '</sub> = ' + f(mm, 2) + ' g.') +
        p('n<sub>H<sub>2</sub></sub> = ' + f(V2, cond === 'dkc' ? 3 : 2) + ' : ' + vmText(cond) + ' ≈ ' + f(nHs, 3) + ' mol.') +
        p(R.getReaction(pair[0], aid).eqHtml) + p(R.getReaction(pair[1], aid).eqHtml) +
        p('Hệ: ' + M(pair[0]) + 'x + ' + M(pair[1]) + 'y = ' + f(mm, 2) + ' ; ' + f(Z(pair[0]) / 2, 2) + 'x + ' + f(Z(pair[1]) / 2, 2) + 'y = ' + f(nHs, 3) + ' ⇒ x = ' + f(x, 3) + ', y = ' + f(y, 3) + '.') +
        p('<b>m<sub>' + pair[0] + '</sub> = ' + f(M(pair[0]) * x, 2) + ' g; m<sub>' + pair[1] + '</sub> = ' + f(M(pair[1]) * y, 2) + ' g; %m<sub>Cu</sub> = ' + f(cu / mh2 * 100, 2) + '%</b>.'),
      _check: { pair: pair, x: x, y: y, cu: cu, m: mh2, V: V2, vm: vm }
    };
  };

  /* ============================================================ *
   * Dạng 10: xác định kim loại                                     *
   * ============================================================ */
  G[10] = function (opt) {
    opt = opt || {};
    var mid = U.pick(['Mg', 'Ca', 'Al', 'Zn']), cond = gasCond(), vm = D.VM[cond];
    var n = U.pick([0.1, 0.2, 0.25, 0.3]);
    var m = U.round(n * M(mid), 2), nH2 = nH2Of(n, mid), Vv = cond === 'dkc' ? U.round(nH2 * vm, 3) : U.round(nH2 * vm, 2);
    var options = U.shuffle(['Mg', 'Ca', 'Al', 'Zn', 'Fe']).map(function (id) { return { id: id, text: id + ' (' + D.metals[id].name + ')' }; });
    var line = [1, 2, 3].map(function (zz) { return 'hóa trị ' + zz + ': M = ' + f(m * zz / (2 * (Vv / vm)), 1); }).join('; ');
    return {
      statement: 'Hòa tan hoàn toàn <b>' + f(m, 2) + ' gam</b> kim loại M (có hóa trị không đổi) vào dung dịch HCl dư, thu được <b>' + f(Vv, cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '. Xác định kim loại M.',
      parts: [{ type: 'choice', label: 'Kim loại M là', options: options, answer: mid }],
      solution: p('n<sub>H<sub>2</sub></sub> = ' + f(Vv, cond === 'dkc' ? 3 : 2) + ' : ' + vmText(cond) + ' ≈ ' + f(Vv / vm, 3) + ' mol.') +
        p('Gọi hóa trị của M là x: 2M + 2xHCl → 2MCl<sub>x</sub> + xH<sub>2</sub> ⇒ n<sub>M</sub> = 2 × n<sub>H<sub>2</sub></sub> : x.') +
        p('M = m : n<sub>M</sub> = ' + f(m, 2) + ' × x : (2 × ' + f(Vv / vm, 3) + ') = ' + f(m / (2 * Vv / vm), 2) + 'x.') +
        p('Biện luận: ' + line + '.') +
        p('Chỉ có x = ' + Z(mid) + ' cho M = ' + M(mid) + ' phù hợp ⇒ M là <b>' + mid + '</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 11: tăng – giảm khối lượng                                *
   * ============================================================ */
  G[11] = function (opt) {
    opt = opt || {};
    var mode = opt.mode || U.pick(['sol', 'salt']), cond = gasCond(), vm = D.VM[cond];
    if (mode === 'sol') {
      var aid = U.pick(D.acidOrder), mid = pickMetal(['Mg', 'Al', 'Zn', 'Fe'], aid), n = U.pick([0.1, 0.15, 0.2, 0.25]);
      var m = U.round(n * M(mid), 2), mH2 = Z(mid) * n, delta = U.round(m - mH2, 3), nH2 = nH2Of(n, mid);
      return {
        statement: 'Cho một lượng ' + mid + ' vào dung dịch ' + acidName(aid) + ' dư. Sau khi phản ứng xong, khối lượng dung dịch <b>tăng ' + f(delta, 2) + ' gam</b> so với khối lượng dung dịch acid ban đầu.' +
          '<br>a) Tính khối lượng ' + mid + ' đã phản ứng.<br>b) Tính thể tích khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '.',
        parts: [numPart('a) m(' + mid + ')', 'gam', m, 2), Vpart('b) V(H₂)', nH2 * vm, cond)],
        solution: p('Gọi ' + nsub(mid) + ' = x mol. ' + eqRows(mid, aid, 1).replace(/<p class="eq mol">.*?<\/p>/, '')) +
          p('Khối lượng dung dịch tăng = m<sub>KL tan</sub> − m<sub>H<sub>2</sub></sub> = ' + M(mid) + 'x − ' + f(Z(mid) / 2, 2) + 'x × 2 = ' + (M(mid) - Z(mid)) + 'x.') +
          p((M(mid) - Z(mid)) + 'x = ' + f(delta, 2) + ' ⇒ x = ' + f(n, 4) + ' mol.') +
          p('a) m<sub>' + mid + '</sub> = ' + f(n, 4) + ' × ' + M(mid) + ' = <b>' + f(m, 2) + ' gam</b>.') +
          p('b) n<sub>H<sub>2</sub></sub> = ' + f(nH2, 4) + ' mol ⇒ V = ' + f(nH2, 4) + ' × ' + vmText(cond) + ' = <b>' + f(nH2 * vm, 3) + ' lít</b>.')
      };
    }
    var aid2 = U.pick(D.acidOrder), nH2b = U.pick([0.1, 0.15, 0.2, 0.25, 0.3]), an = aid2 === 'HCl' ? 71 : 96;
    var dl = U.round(an * nH2b, 3);
    return {
      statement: 'Hòa tan hoàn toàn một lượng kim loại (đứng trước H) bằng dung dịch ' + acidName(aid2) + ' dư. Cô cạn dung dịch sau phản ứng thu được muối khan có khối lượng <b>lớn hơn khối lượng kim loại ban đầu ' + f(dl, 2) + ' gam</b>. Tính thể tích khí H<sub>2</sub> sinh ra ' + D.GAS_LABEL[cond] + '.',
      parts: [Vpart('V(H₂)', nH2b * vm, cond)],
      solution: p('Khối lượng muối − khối lượng kim loại = khối lượng gốc acid kết hợp với kim loại.') +
        p(aid2 === 'HCl' ? 'Với HCl: n<sub>Cl<sup>−</sup></sub> = 2n<sub>H<sub>2</sub></sub> ⇒ độ tăng = 35,5 × 2 × n<sub>H<sub>2</sub></sub> = 71n<sub>H<sub>2</sub></sub>.' : 'Với H<sub>2</sub>SO<sub>4</sub>: n<sub>SO<sub>4</sub><sup>2−</sup></sub> = n<sub>H<sub>2</sub></sub> ⇒ độ tăng = 96 × n<sub>H<sub>2</sub></sub>.') +
        p(an + 'n<sub>H<sub>2</sub></sub> = ' + f(dl, 2) + ' ⇒ n<sub>H<sub>2</sub></sub> = ' + f(nH2b, 4) + ' mol.') +
        p('V = ' + f(nH2b, 4) + ' × ' + vmText(cond) + ' = <b>' + f(nH2b * vm, 3) + ' lít</b>.')
    };
  };

  /* ============================================================ *
   * Dạng 12: kết hợp nhiều phản ứng (kim loại + oxide)              *
   * ============================================================ */
  G[12] = function (opt) {
    opt = opt || {};
    var mid = U.pick(['Zn', 'Mg', 'Al']), aid = U.pick(D.acidOrder), cond = gasCond(), vm = D.VM[cond];
    var ox = D.oxides[mid];
    var a = U.pick([0.1, 0.2, 0.15]), b = U.pick([0.05, 0.1]);
    var mM = M(mid) * a, mO = ox.M * b, mh = U.round(mM + mO, 2);
    var nH2 = nH2Of(a, mid), hPlus = Z(mid) * a + ox.hPlus * b, nAcidTot = hPlus / AC(aid).h;
    var Vacid = nAcidTot * 1000;   // mL dd acid 1M
    var pct = mO / mh * 100;
    var rxO = ox.hPlus === 6 ? 'Al<sub>2</sub>O<sub>3</sub> + ' + (aid === 'HCl' ? '6HCl → 2AlCl<sub>3</sub>' : '3H<sub>2</sub>SO<sub>4</sub> → Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>') + ' + 3H<sub>2</sub>O' :
      mid + 'O + ' + (aid === 'HCl' ? '2HCl → ' + mid + 'Cl<sub>2</sub>' : 'H<sub>2</sub>SO<sub>4</sub> → ' + mid + 'SO<sub>4</sub>') + ' + H<sub>2</sub>O';
    var accName = aid === 'HCl' ? 'HCl 1M' : 'H<sub>2</sub>SO<sub>4</sub> 1M';
    var what = mid === 'Al' ? 'Một mẫu aluminium bị oxi hóa trên bề mặt gồm Al và Al<sub>2</sub>O<sub>3</sub>' : 'Một mẫu gồm ' + mid + ' và ' + mid + 'O';
    return {
      statement: what + ' có khối lượng <b>' + f(mh, 2) + ' gam</b>. Hòa tan hoàn toàn mẫu vào lượng vừa đủ dung dịch ' + accName + ', thu được <b>' + f(cond === 'dkc' ? U.round(nH2 * vm, 3) : U.round(nH2 * vm, 2), cond === 'dkc' ? 3 : 2) + ' lít</b> khí H<sub>2</sub> ' + D.GAS_LABEL[cond] + '.' +
        '<br>a) Tính phần trăm khối lượng oxide trong mẫu.<br>b) Tính thể tích dung dịch acid đã dùng (mL).',
      parts: [numPart('a) %m oxide', '%', pct, 2), numPart('b) V(dd acid 1M)', 'mL', Vacid, 0)],
      solution: p('Khí H<sub>2</sub> chỉ do kim loại tạo ra (oxide base tác dụng với acid không sinh khí): n<sub>H<sub>2</sub></sub> ≈ ' + f(nH2, 3) + ' mol.') +
        p(R.getReaction(mid, aid).eqHtml) + p(rxO) +
        p(nsub(mid) + ' = ' + f(nH2, 3) + ' × ' + f(2 / Z(mid), 3) + ' = ' + f(a, 3) + ' mol ⇒ m<sub>' + mid + '</sub> = ' + f(mM, 2) + ' g.') +
        p('m<sub>oxide</sub> = ' + f(mh, 2) + ' − ' + f(mM, 2) + ' = ' + f(mO, 2) + ' g ⇒ n<sub>oxide</sub> = ' + f(mO, 2) + ' : ' + ox.M + ' = ' + f(b, 3) + ' mol.') +
        p('a) %m<sub>oxide</sub> = ' + f(mO, 2) + ' : ' + f(mh, 2) + ' × 100% ≈ <b>' + f(pct, 2) + '%</b>.') +
        p('b) n<sub>H<sup>+</sup></sub> = ' + Z(mid) + ' × ' + f(a, 3) + ' (kim loại) + ' + ox.hPlus + ' × ' + f(b, 3) + ' (oxide) = ' + f(hPlus, 3) + ' mol ⇒ n<sub>acid</sub> = ' + f(nAcidTot, 4) + ' mol ⇒ V = <b>' + f(Vacid, 0) + ' mL</b>.'),
      _check: { mid: mid, aid: aid, a: a, b: b, m: mh }
    };
  };

  /* ============================================================ *
   * Thông tin dạy học cho từng dạng                                *
   * ============================================================ */
  B.forms = [
    { id: 1, title: 'Một kim loại tác dụng với dung dịch acid vừa đủ', level: 1,
      theory: 'Kim loại đứng trước H (Mg, Al, Zn, Fe…) tác dụng với HCl hoặc H<sub>2</sub>SO<sub>4</sub> loãng tạo muối và khí H<sub>2</sub>. “Vừa đủ” nghĩa là kim loại và acid cùng hết nên tính theo chất nào cũng được.',
      method: ['Tính n kim loại = m : M.', 'Viết và cân bằng PTHH, ghi tỉ lệ mol dưới phương trình.', 'Suy ra n H<sub>2</sub>, n acid, n muối rồi tính đại lượng đề hỏi.', 'Khối lượng dung dịch sau = m kim loại + m dd acid − m H<sub>2</sub>.'],
      formulas: ['n = m : M', 'V = n × V<sub>m</sub> (V<sub>m</sub> = 24,79 L/mol ở 25&nbsp;°C, 1 bar; 22,4 L/mol ở đktc)', 'C% = m<sub>chất tan</sub> : m<sub>dd</sub> × 100%', 'm<sub>dd sau</sub> = m<sub>KL</sub> + m<sub>dd acid</sub> − m<sub>H<sub>2</sub></sub>'],
      mistakes: ['Không cân bằng PTHH (Al + HCl: 2 : 6 : 2 : 3).', 'Dùng nhầm V<sub>m</sub> = 22,4 khi đề cho 25&nbsp;°C, 1 bar.', 'Quên trừ khối lượng H<sub>2</sub> khi tính khối lượng dung dịch sau phản ứng.', 'Viết sản phẩm của Fe là FeCl<sub>3</sub> (đúng là FeCl<sub>2</sub>).'] },
    { id: 2, title: 'Tính thể tích khí H₂', level: 1,
      theory: 'Mỗi nguyên tử kim loại hóa trị z nhường z electron, mỗi phân tử H<sub>2</sub> nhận 2 electron nên n<sub>H<sub>2</sub></sub> = (z : 2) × n<sub>KL</sub>. Mg, Zn, Fe (muối Fe(II)): n<sub>H<sub>2</sub></sub> = n<sub>KL</sub>; Al: n<sub>H<sub>2</sub></sub> = 1,5n<sub>Al</sub>.',
      method: ['Tính n kim loại hoặc n H<sub>2</sub> từ dữ kiện.', 'Dùng tỉ lệ n<sub>H<sub>2</sub></sub> = z/2 × n<sub>KL</sub>.', 'Đổi V = n × V<sub>m</sub> theo điều kiện đề nêu.'],
      formulas: ['n<sub>H<sub>2</sub></sub> = (z : 2) × n<sub>KL</sub>', 'V<sub>H<sub>2</sub></sub> = n × 24,79 (25&nbsp;°C, 1 bar) hoặc n × 22,4 (đktc)'],
      mistakes: ['Dùng n<sub>H<sub>2</sub></sub> = n<sub>Al</sub> cho aluminium (đúng là 1,5n<sub>Al</sub>).', 'Không đọc kĩ điều kiện khí (đkc hay đktc).', 'Với bài ngược: nhầm n<sub>KL</sub> = n<sub>H<sub>2</sub></sub> cho Al.'] },
    { id: 3, title: 'Tính khối lượng muối', level: 1,
      theory: 'Khi kim loại tan hết trong acid loãng dư: m<sub>muối</sub> = m<sub>KL</sub> + m<sub>gốc acid</sub>. Với HCl: n<sub>Cl<sup>−</sup></sub> = 2n<sub>H<sub>2</sub></sub>; với H<sub>2</sub>SO<sub>4</sub>: n<sub>SO<sub>4</sub><sup>2−</sup></sub> = n<sub>H<sub>2</sub></sub>.',
      method: ['Tính n H<sub>2</sub> (từ V hoặc từ n kim loại).', 'Tính khối lượng gốc acid: 71 × n<sub>H<sub>2</sub></sub> (HCl) hoặc 96 × n<sub>H<sub>2</sub></sub> (H<sub>2</sub>SO<sub>4</sub>).', 'm muối = m kim loại + m gốc acid.'],
      formulas: ['m<sub>muối</sub> = m<sub>KL</sub> + 71n<sub>H<sub>2</sub></sub> (HCl)', 'm<sub>muối</sub> = m<sub>KL</sub> + 96n<sub>H<sub>2</sub></sub> (H<sub>2</sub>SO<sub>4</sub> loãng)'],
      mistakes: ['Dùng 35,5 thay cho 71 khi tính từ n<sub>H<sub>2</sub></sub> (n<sub>Cl<sup>−</sup></sub> gấp đôi n<sub>H<sub>2</sub></sub>).', 'Áp dụng công thức khi acid chưa dư hoặc kim loại chưa tan hết.', 'Tính m muối theo muối ngậm nước.'] },
    { id: 4, title: 'Tính nồng độ phần trăm', level: 2,
      theory: 'Khi đề cho C% của acid, tính khối lượng chất tan acid từ số mol rồi suy ra khối lượng dung dịch acid. C% muối tính theo khối lượng dung dịch SAU phản ứng.',
      method: ['Tính n kim loại và n acid phản ứng.', 'm dd acid = n × M × 100 : C%.', 'm dd sau = m KL + m dd acid − m H<sub>2</sub>.', 'C% muối = m muối : m dd sau × 100%.'],
      formulas: ['m<sub>dd acid</sub> = (n<sub>acid</sub> × M) × 100 : C%', 'C%<sub>muối</sub> = (n<sub>muối</sub> × M) : m<sub>dd sau</sub> × 100%'],
      mistakes: ['Lấy m dd sau = m dd acid (quên cộng kim loại, quên trừ H<sub>2</sub>).', 'Nhầm khối lượng dung dịch với khối lượng chất tan.', 'Làm tròn quá sớm làm sai số lớn.'] },
    { id: 5, title: 'Tính nồng độ mol', level: 2,
      theory: 'Nồng độ mol C<sub>M</sub> = n : V (V tính bằng lít). Nếu coi thể tích dung dịch không đổi sau phản ứng thì C<sub>M</sub> của muối = n muối : V dung dịch ban đầu.',
      method: ['Đổi mL → L.', 'Tính n acid hoặc n kim loại từ PTHH.', 'Áp dụng C<sub>M</sub> = n : V.'],
      formulas: ['C<sub>M</sub> = n : V (mol/L)', 'n<sub>acid</sub> = C<sub>M</sub> × V', 'Với H<sub>2</sub>SO<sub>4</sub>: n<sub>H<sup>+</sup></sub> = 2n<sub>H<sub>2</sub>SO<sub>4</sub></sub>'],
      mistakes: ['Quên đổi mL → L.', 'Với Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>: n muối = 0,5n<sub>Al</sub>, không phải n<sub>Al</sub>.', 'Nhầm C<sub>M</sub> của H<sup>+</sup> với C<sub>M</sub> của acid.'] },
    { id: 6, title: 'Kim loại dư (acid hết)', level: 2,
      theory: 'Khi còn kim loại dư thì acid phản ứng hết, mọi tính toán theo số mol acid. Chỉ dùng với kim loại không tác dụng với nước (Mg, Al, Zn, Fe); kim loại mạnh như Ca dư còn tác dụng với nước nên không áp dụng cách tính này.',
      method: ['Tính n acid và n kim loại ban đầu.', 'So sánh để xác định chất hết (so n<sub>KL</sub> với n<sub>acid</sub> × h : z).', 'Tính theo chất hết: n<sub>H<sub>2</sub></sub>, n muối.', 'm KL dư = m ban đầu − m KL phản ứng.'],
      formulas: ['n<sub>KL pư</sub> = n<sub>acid</sub> × h : z (h = 1 với HCl, 2 với H<sub>2</sub>SO<sub>4</sub>)', 'n<sub>H<sub>2</sub></sub> = 0,5 × n<sub>H<sup>+</sup></sub> (khi acid hết)'],
      mistakes: ['Tính theo kim loại dù kim loại dư.', 'Quên rằng H<sub>2</sub>SO<sub>4</sub> có 2 H nên n<sub>H<sub>2</sub></sub> = n<sub>H<sub>2</sub>SO<sub>4</sub></sub>.', 'Quên trừ khối lượng kim loại đã phản ứng.'] },
    { id: 7, title: 'Acid dư (kim loại hết)', level: 2,
      theory: 'Khi kim loại tan hết thì tính theo kim loại. Acid dư = n acid ban đầu − n acid phản ứng. Dung dịch sau phản ứng chứa muối và acid dư.',
      method: ['Tính n kim loại, n acid ban đầu (từ C% hoặc C<sub>M</sub>).', 'So sánh để biết acid dư.', 'Tính n H<sub>2</sub>, n muối theo kim loại.', 'm dd sau = m KL + m dd acid − m H<sub>2</sub>; tính C% muối và C% acid dư.'],
      formulas: ['n<sub>acid dư</sub> = n<sub>acid bđ</sub> − n<sub>acid pư</sub>', 'C%<sub>acid dư</sub> = (n<sub>dư</sub> × M) : m<sub>dd sau</sub> × 100%'],
      mistakes: ['Tính theo acid dù acid dư.', 'Quên acid dư còn nằm trong dung dịch sau phản ứng.', 'Dùng m dd acid ban đầu làm m dd sau.'] },
    { id: 8, title: 'Hỗn hợp hai kim loại', level: 3,
      theory: 'Đặt ẩn x, y là số mol hai kim loại, lập hệ phương trình theo khối lượng hỗn hợp và theo số mol H<sub>2</sub>. Kim loại không phản ứng (Cu) nằm trong phần chất rắn không tan, giúp tìm ngay khối lượng của nó.',
      method: ['Xác định kim loại nào phản ứng (Cu thì không).', 'Đặt ẩn, viết các PTHH.', 'Lập 2 phương trình: khối lượng và n H<sub>2</sub>.', 'Giải hệ, tính đại lượng đề hỏi.'],
      formulas: ['M<sub>1</sub>x + M<sub>2</sub>y = m<sub>hh</sub>', '(z<sub>1</sub>/2)x + (z<sub>2</sub>/2)y = n<sub>H<sub>2</sub></sub>'],
      mistakes: ['Tính cả Cu vào lượng kim loại phản ứng.', 'Viết sai hệ số n H<sub>2</sub> của Al (1,5).', 'Giải hệ sai do làm tròn sớm.'] },
    { id: 9, title: 'Hỗn hợp nhiều kim loại', level: 3,
      theory: 'Với 3 kim loại cần 3 dữ kiện độc lập (khối lượng hỗn hợp, n H<sub>2</sub>, một điều kiện tỉ lệ mol…). Có thể dùng bảo toàn electron: tổng (z × n<sub>KL</sub>) = 2n<sub>H<sub>2</sub></sub>.',
      method: ['Loại các kim loại không phản ứng (Cu).', 'Đặt 3 ẩn, lập hệ 3 phương trình.', 'Giải hệ (thế hoặc khử dần).', 'Tính khối lượng từng kim loại.'],
      formulas: ['Σ M<sub>i</sub>n<sub>i</sub> = m<sub>hh</sub>', 'Σ z<sub>i</sub>n<sub>i</sub> = 2n<sub>H<sub>2</sub></sub> (bảo toàn electron)'],
      mistakes: ['Thiếu phương trình do bỏ sót điều kiện tỉ lệ mol.', 'Nhầm hóa trị của Fe (trong acid loãng là II).', 'Đổi sai V ↔ n.'] },
    { id: 10, title: 'Xác định kim loại dựa vào lượng khí', level: 3,
      theory: 'Từ n H<sub>2</sub> suy ra n kim loại theo hóa trị x: n<sub>M</sub> = 2n<sub>H<sub>2</sub></sub> : x, rồi M = m : n<sub>M</sub>. Lập bảng hóa trị x = 1, 2, 3 để chọn kim loại phù hợp.',
      method: ['Tính n H<sub>2</sub>.', 'Gọi hóa trị x, tính n<sub>M</sub> theo x.', 'M = m : n<sub>M</sub> = (m : 2n<sub>H<sub>2</sub></sub>) × x.', 'Lập bảng x = 1, 2, 3 rồi đối chiếu bảng tuần hoàn.'],
      formulas: ['n<sub>M</sub> = 2n<sub>H<sub>2</sub></sub> : x', 'M = (m : 2n<sub>H<sub>2</sub></sub>) × x'],
      mistakes: ['Quên biện luận hóa trị.', 'Chọn Fe nhưng dùng hóa trị III (với acid loãng Fe là II).', 'Tính n<sub>M</sub> = n<sub>H<sub>2</sub></sub> cho mọi kim loại.'] },
    { id: 11, title: 'Bài toán tăng – giảm khối lượng', level: 3,
      theory: 'Kim loại tan vào dung dịch làm khối lượng dung dịch tăng, H<sub>2</sub> thoát ra làm giảm: Δm<sub>dd</sub> = m<sub>KL tan</sub> − m<sub>H<sub>2</sub></sub>. Khối lượng muối so với kim loại tăng đúng bằng khối lượng gốc acid.',
      method: ['Gọi số mol kim loại phản ứng là x.', 'Viết biểu thức khối lượng tăng/giảm theo x.', 'Giải x rồi tính đại lượng đề hỏi.'],
      formulas: ['Δm<sub>dd</sub> = m<sub>KL</sub> − m<sub>H<sub>2</sub></sub> = n(M − z)', 'm<sub>muối</sub> − m<sub>KL</sub> = 71n<sub>H<sub>2</sub></sub> (HCl) hoặc 96n<sub>H<sub>2</sub></sub> (H<sub>2</sub>SO<sub>4</sub>)'],
      mistakes: ['Quên trừ khối lượng H<sub>2</sub> thoát ra.', 'Nhầm “dung dịch tăng” với “khối lượng chất rắn tăng”.', 'Dùng m<sub>H<sub>2</sub></sub> = n<sub>KL</sub> × 2 cho mọi kim loại (m<sub>H<sub>2</sub></sub> = z × n<sub>KL</sub>).'] },
    { id: 12, title: 'Bài toán kết hợp nhiều phản ứng', level: 3,
      theory: 'Mẫu kim loại bị oxi hóa (kim loại + oxide base): chỉ kim loại tạo H<sub>2</sub>; oxide tác dụng với acid tạo muối và nước. Tổng lượng acid = lượng cho kim loại + lượng cho oxide.',
      method: ['Dùng n H<sub>2</sub> để tính n kim loại.', 'Khối lượng oxide = m hỗn hợp − m kim loại.', 'Viết PTHH của oxide, tính n acid cho oxide.', 'Cộng các lượng acid rồi đổi sang thể tích dung dịch.'],
      formulas: ['n<sub>H<sup>+</sup> cần</sub> = z × n<sub>KL</sub> + (hóa trị × số nguyên tử KL) × n<sub>oxide</sub>', 'ZnO, MgO: 2H<sup>+</sup>; Al<sub>2</sub>O<sub>3</sub>: 6H<sup>+</sup> cho mỗi mol oxide'],
      mistakes: ['Cho rằng oxide cũng sinh H<sub>2</sub>.', 'Quên hệ số 6 của Al<sub>2</sub>O<sub>3</sub> + 6HCl.', 'Nhầm số mol oxide với số mol kim loại tạo oxide (Al<sub>2</sub>O<sub>3</sub> chứa 2 Al).'] }
  ];

  /* sinh một bài của dạng i; opt dùng cho ví dụ mẫu cố định */
  B.generate = function (i, opt) {
    var g = G[i](opt);
    g.form = i;
    g.type = 'calc';
    g.id = 'calc' + i + '-' + Math.floor(U.rand() * 1e9).toString(36);
    return g;
  };

  /* ví dụ mẫu cố định theo dạng (gieo hạt để luôn giống nhau) */
  B.example = function (i) {
    if (i === 1) { U.seed(11); var e = G[1]({ metal: 'Zn', acid: 'HCl', n: 0.1, mdd: 200, cond: 'dkc' }); U.unseed(); e.form = 1; e.type = 'calc'; e.id = 'ex1'; return e; }
    U.seed(700 + i);
    var g = G[i]();
    U.unseed();
    g.form = i; g.type = 'calc'; g.id = 'ex' + i;
    return g;
  };
export const calcBank: any = B
export const calcGen: any = G
