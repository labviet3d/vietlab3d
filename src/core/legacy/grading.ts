// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/grading.js. Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */
import { U } from './compat'


  var G = {};

  /* ------------------------------------------------------------------ *
   * Phân tích công thức / phương trình                                   *
   * ------------------------------------------------------------------ */
  function subToDigits(s) {
    return String(s == null ? '' : s).replace(/[₀-₉]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x2080 + 48); });
  }

  /* đếm nguyên tử trong một công thức (hỗ trợ ngoặc). Trả null nếu không hợp lệ */
  function atoms(formula) {
    var s = formula, i = 0, stack = [{}];
    if (!s) return null;
    while (i < s.length) {
      var c = s[i];
      if (c === '(') { stack.push({}); i++; }
      else if (c === ')') {
        if (stack.length < 2) return null;
        i++; var n = ''; while (/\d/.test(s[i] || '')) n += s[i++];
        var top = stack.pop(), mult = n ? +n : 1;
        Object.keys(top).forEach(function (e) { stack[stack.length - 1][e] = (stack[stack.length - 1][e] || 0) + top[e] * mult; });
      } else if (/[A-Z]/.test(c)) {
        var el = c; i++;
        while (/[a-z]/.test(s[i] || '')) el += s[i++];
        var num = ''; while (/\d/.test(s[i] || '')) num += s[i++];
        stack[stack.length - 1][el] = (stack[stack.length - 1][el] || 0) + (num ? +num : 1);
      } else return null;
    }
    if (stack.length !== 1) return null;
    return stack[0];
  }
  function atomKey(a) {
    return Object.keys(a).sort().map(function (e) { return e + ':' + a[e]; }).join(',');
  }
  function formulaKey(f) {
    var a = atoms(subToDigits(f).replace(/\s+/g, ''));
    return a ? atomKey(a) : null;
  }

  function parseSide(str) {
    var terms = str.split('+'), map = {}, atomTot = {};
    for (var i = 0; i < terms.length; i++) {
      var m = /^(\d*)([A-Za-z0-9()]+)$/.exec(terms[i]);
      if (!m) return null;
      var co = m[1] ? parseInt(m[1], 10) : 1;
      if (co < 1) return null;
      var a = atoms(m[2]);
      if (!a) return null;
      var key = atomKey(a);
      map[key] = (map[key] || 0) + co;
      Object.keys(a).forEach(function (e) { atomTot[e] = (atomTot[e] || 0) + co * a[e]; });
    }
    return { map: map, atoms: atomTot };
  }

  G.parseEquation = function (text) {
    var s = subToDigits(text).replace(/[↑↓]/g, '').replace(/\s+/g, '');
    s = s.replace(/-->|->|⟶|→|=>|⇒|=/g, '>');
    var parts = s.split('>');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false };
    var L = parseSide(parts[0]), Rr = parseSide(parts[1]);
    if (!L || !Rr) return { ok: false };
    return { ok: true, L: L.map, R: Rr.map, atomsL: L.atoms, atomsR: Rr.atoms };
  };

  function sameKeys(a, b) {
    var ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
    return ka.length === kb.length && ka.every(function (k, i) { return k === kb[i]; });
  }
  function sameMap(a, b) { return sameKeys(a, b) && Object.keys(a).every(function (k) { return a[k] === b[k]; }); }
  function balanced(p) { return sameMap(p.atomsL, p.atomsR); }

  /* chấm phương trình viết tay: 1 / 0,5 (đúng nhưng chưa tối giản) / 0 */
  G.gradeEquation = function (input, expectedText) {
    var p = G.parseEquation(input), e = G.parseEquation(expectedText);
    if (!p.ok) return { score: 0, msg: 'Chưa đọc được phương trình. Hãy viết dạng: Zn + 2HCl → ZnCl2 + H2 (có thể dùng “->” thay cho “→”).' };
    if (!sameKeys(p.L, e.L) || !sameKeys(p.R, e.R)) return { score: 0, msg: 'Chất tham gia hoặc sản phẩm chưa đúng.' };
    if (sameMap(p.L, e.L) && sameMap(p.R, e.R)) return { score: 1, msg: 'Phương trình đúng và đã cân bằng.' };
    if (!balanced(p)) return { score: 0, msg: 'Chất đúng nhưng phương trình chưa cân bằng.' };
    var k = null, same = true;
    [['L'], ['R']].forEach(function (side) {
      Object.keys(e[side[0]]).forEach(function (key) {
        var r = p[side[0]][key] / e[side[0]][key];
        if (k === null) k = r; else if (Math.abs(k - r) > 1e-9) same = false;
      });
    });
    if (same) return { score: 0.5, msg: 'Phương trình đã cân bằng nhưng hệ số chưa tối giản.' };
    return { score: 0, msg: 'Hệ số chưa đúng.' };
  };

  /* so sánh đáp án điền khuyết (công thức hoặc chữ) */
  G.matchFill = function (input, accepted) {
    var s = subToDigits(input).replace(/[↑↓\s]/g, '');
    if (!s) return false;
    var ks = formulaKey(s);
    return accepted.some(function (a) {
      var aa = subToDigits(a).replace(/[↑↓\s]/g, '');
      var ka = formulaKey(aa);
      if (ks && ka) return ks === ka;
      return s.toLowerCase() === aa.toLowerCase();
    });
  };

  /* ------------------------------------------------------------------ *
   * Chấm câu hỏi                                                         *
   * Trả về { score:0..1, correct:boolean, items:[{ok, msg}] }            *
   * ------------------------------------------------------------------ */
  G.grade = function (q, resp, ctx) {
    var items = [], score = 0;
    switch (q.type) {
      case 'mcq': case 'predict': case 'applied': {
        var okm = resp === q.answer;
        items.push({ ok: okm, msg: okm ? '' : 'Chưa đúng.' });
        score = okm ? 1 : 0;
        break;
      }
      case 'multi': case 'explain': {
        var chosen = (resp || []).slice().sort(), ans = q.answer.slice().sort();
        var good = chosen.filter(function (c) { return ans.indexOf(c) >= 0; }).length;
        var bad = chosen.length - good;
        score = Math.max(0, (good - bad) / ans.length);
        items.push({ ok: score === 1, msg: score === 1 ? '' : 'Đã chọn đúng ' + good + '/' + ans.length + (bad ? ', chọn thừa ' + bad + ' ý sai' : '') + '.' });
        break;
      }
      case 'tf': {
        var r = resp || [];
        q.statements.forEach(function (st, i) {
          var okk = r[i] === st.answer;
          items.push({ ok: okk, msg: okk ? '' : (r[i] === null || r[i] === undefined ? 'Chưa trả lời.' : 'Chưa đúng.') });
          if (okk) score++;
        });
        score /= q.statements.length;
        break;
      }
      case 'fill': {
        var rf = resp || [];
        q.blanks.forEach(function (b, i) {
          var okf = G.matchFill(rf[i] || '', b.accept);
          items.push({ ok: okf, msg: okf ? '' : 'Chưa đúng.' });
          if (okf) score++;
        });
        score /= q.blanks.length;
        break;
      }
      case 'match': {
        var rm = resp || [];
        q.left.forEach(function (l, i) {
          var okk = rm[i] === l.answer;
          items.push({ ok: okk, msg: okk ? '' : 'Chưa đúng.' });
          if (okk) score++;
        });
        score /= q.left.length;
        break;
      }
      case 'writeEq': {
        var ge = G.gradeEquation(resp || '', q.answerText);
        items.push({ ok: ge.score === 1, msg: ge.msg, partial: ge.score > 0 && ge.score < 1 });
        score = ge.score;
        break;
      }
      case 'balance': {
        var rb = (resp || []).map(function (x) { return U.parseNum(x); });
        q.skeleton.terms.forEach(function (t, i) {
          var okb = rb[i] === t.coef;
          items.push({ ok: okb, msg: okb ? '' : 'Chưa đúng.' });
          if (okb) score++;
        });
        score /= q.skeleton.terms.length;
        break;
      }
      case 'calc': {
        var rc = resp || [];
        q.parts.forEach(function (p, i) {
          var item;
          if (p.type === 'choice') {
            var okc = rc[i] === p.answer;
            item = { ok: okc, msg: okc ? '' : 'Chưa đúng.' };
          } else {
            var v = U.parseNum(rc[i]);
            if (isNaN(v)) item = { ok: false, msg: 'Hãy nhập một số (ví dụ 2,479).' };
            else if (U.close(v, p.answer, p.tol === undefined ? 0.015 : p.tol, p.dec)) item = { ok: true, msg: '' };
            else {
              var m = 'Chưa đúng.';
              (p.alts || []).forEach(function (a) { if (U.close(v, a.val, 0.015, p.dec)) m = a.msg; });
              item = { ok: false, msg: m };
            }
          }
          items.push(item);
          if (item.ok) score++;
        });
        score /= q.parts.length;
        break;
      }
      case 'lab': {
        var res = q.check ? q.check(ctx) : { ok: false, msg: '' };
        items.push({ ok: res.ok, msg: res.msg });
        score = res.ok ? 1 : 0;
        break;
      }
      default:
        items.push({ ok: false, msg: 'Dạng câu hỏi chưa hỗ trợ.' });
    }
    return { score: score, correct: score > 0.999, items: items };
  };

  /* ------------------------------------------------------------------ *
   * Lưu tiến trình trong phiên (sessionStorage nếu dùng được)            *
   * ------------------------------------------------------------------ */
  var mem = { attempts: {}, best: {} };
  function load() {
    try {
      var s = root.sessionStorage && root.sessionStorage.getItem('chemlab-progress-v1');
      if (s) mem = JSON.parse(s);
    } catch (e) { /* bỏ qua */ }
  }
  function save() {
    try { if (root.sessionStorage) root.sessionStorage.setItem('chemlab-progress-v1', JSON.stringify(mem)); } catch (e) { /* bỏ qua */ }
  }
  G.store = {
    init: load,
    record: function (qid, score, group) {
      mem.attempts[qid] = (mem.attempts[qid] || 0) + 1;
      var prev = mem.best[qid];
      mem.best[qid] = { score: Math.max(prev ? prev.score : 0, score), group: group || '' };
      save();
    },
    summary: function () {
      var ids = Object.keys(mem.best), correct = 0, byGroup = {};
      ids.forEach(function (id) {
        var b = mem.best[id];
        if (b.score > 0.999) correct++;
        var g = b.group || 'Khác';
        byGroup[g] = byGroup[g] || { done: 0, correct: 0 };
        byGroup[g].done++; if (b.score > 0.999) byGroup[g].correct++;
      });
      var attempts = Object.keys(mem.attempts).reduce(function (s, k) { return s + mem.attempts[k]; }, 0);
      return { answered: ids.length, correct: correct, attempts: attempts, byGroup: byGroup };
    },
    reset: function () { mem = { attempts: {}, best: {} }; save(); }
  };

  G._atoms = atoms; G._formulaKey = formulaKey;
export const grading: any = G
