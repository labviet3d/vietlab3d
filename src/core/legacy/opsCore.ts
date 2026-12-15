// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/ops-core.js. Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */
import { SC } from './sceneCore'
import apparatusList from '../../data/apparatus.json'
const apparatusById: any = Object.fromEntries((apparatusList as any[]).map((a) => [a.id, a]))


  var OC: any = {};
  

  OC.OPS = { pour: 'Rót', drop: 'Nhỏ giọt', spoon: 'Xúc bằng thìa', place: 'Gắp – thả', shake: 'Lắc / khuấy', heat: 'Đun nóng', bubble: 'Sục khí', open: 'Mở van khí', ignite: 'Mồi lửa', close: 'Tắt van khí', power: 'Bật nguồn điện', join: 'Đưa hai miệng ống lại gần', observe: 'Quan sát', cleanup: 'Dọn dẹp' };
  var NEEDCHEM = { pour: 1, drop: 1, spoon: 1, place: 1, bubble: 1, open: 1 };
  var CONT = { pour: 1, bubble: 1, heat: 1 };                    // thao tác có lượng liên tục (giữ nút)
  var TOOLS = { drop: ['dropper', 'pipette', 'burette'], spoon: ['spoon'], place: ['tongs', 'spoon'], heat: ['lamp', 'burner', 'bath'], bubble: ['delivery'], ignite: ['lighter'], open: ['burner'], close: ['burner'], power: ['psu', 'conduct'] };
  OC.TOOLS = TOOLS;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function names(ids) { return ids.map(function (i) { var a = apparatusById && apparatusById[i]; return a ? a.vi : i; }).join(' hoặc '); }

  OC.create = function (proc, spec, opts) {
    opts = opts || {};
    var types = [].concat(spec.v), nV = types.length;
    var raw = spec.ph.map(function (p) { return nV === 1 ? [p] : p; });
    var phases = [], prev = types.map(function () { return SC.norm({}); });
    raw.forEach(function (arr) { var st = arr.map(function (p, i) { return SC.norm(SC.merge(prev[i], p)); }); phases.push(st); prev = st; });
    var chemById = {}; proc.chems.forEach(function (c) { chemById[c.id] = c; });

    var core = { mode: opts.mode || 'guided', phase: 'apparatus', picked: {}, paused: false, errors: [], freeLog: [], hints: 0, log: [], elapsed: 0, proc: proc, spec: spec, nV: nV, selected: { chem: null, v: 0 } };
    var steps = [];

    function build() {
      steps = proc.steps.map(function (s, i) {
        var o = {}; Object.keys(s).forEach(function (k) { o[k] = s[k]; });
        o.idx = i; o.id = s.id || ('s' + (i + 1)); o.v = s.v || 0; o.done = false; o.acc = 0; o.holding = false; o.over = false;
        if (o.after === undefined) o.after = i > 0 ? [proc.steps[i - 1].id || ('s' + i)] : [];
        if (o.min == null) o.min = o.op === 'observe' ? 1 : (o.n ? o.n[0] : (o.amt ? o.amt[0] : 1));
        if (o.max == null) o.max = o.n ? o.n[1] : (o.amt ? o.amt[1] : o.min);
        return o;
      });
      var all = steps.map(function (s) { return s.id; });
      steps.push({ id: 'cleanup', idx: steps.length, op: 'cleanup', v: 0, after: all.slice(), done: false, acc: 0, min: 1, max: 1, text: 'Dọn dẹp: xử lý chất thải và vệ sinh dụng cụ.', hint: 'Chọn cách xử lý chất thải đúng quy định.' });
      core.picked = {}; core.errors = []; core.freeLog = []; core.hints = 0; core.log = []; core.elapsed = 0; core.phase = 'apparatus'; core.paused = false;
      core.selected = { chem: null, v: 0 };
    }
    build();

    core.steps = function () { return steps; };
    core.step = function (id) { return steps.filter(function (s) { return s.id === id; })[0]; };
    core.stepDone = function (id) { var s = core.step(id); return !!(s && s.done); };
    function prereq(s) { return (s.after || []).every(function (id) { return core.stepDone(id); }); }
    core.current = function () { return steps.filter(function (s) { return !s.done && !s.auto; })[0] || null; };
    core.finished = function () { return steps.every(function (s) { return s.done; }); };

    /* v4.6 – chế độ 'free' (khám phá tự do): thao tác “sai / nguy hiểm ngoài đời thật” KHÔNG bị chặn bằng điểm trừ: chỉ giải thích hậu quả thật
       (lời giải thích do giáo viên/biên soạn viết sẵn trong quy trình). Mô hình CHỈ mô phỏng phản ứng đã được kiểm chứng của bài, nên nếu thao tác
       không khớp bước nào thì không có thay đổi nào được dựng ra (không bịa hiện tượng). Không ghi điểm, không tính lỗi. */
    function err(msg, safety, extra) {
      if (core.mode === 'free') {
        core.freeLog.push({ msg: msg, safety: !!safety, at: core.elapsed });
        return { ok: false, kind: 'free', msg: msg + (safety ? ' — đây là thao tác nguy hiểm/không được phép trong phòng thí nghiệm thật.' : ''), safety: !!safety, extra: null };
      }
      var e = { msg: msg, safety: !!safety, at: core.elapsed }; core.errors.push(e);
      return { ok: false, kind: 'error', msg: msg, safety: !!safety, extra: extra || null };
    }
    function info(msg) { return { ok: false, kind: 'info', msg: msg }; }
    function good(msg, step, done) { core.log.push(msg); return { ok: true, kind: done ? 'done' : 'progress', msg: msg, step: step ? step.id : null, done: !!done }; }

    /* ---------------- chọn dụng cụ ---------------- */
    core.pick = function (id, n) { n = clamp(n | 0, 0, 4); if (n) core.picked[id] = n; else delete core.picked[id]; };
    core.has = function (ids) { return ids.some(function (i) { return (core.picked[i] || 0) > 0; }); };
    core.confirmApparatus = function () {
      var missing = [], wrong = [], unsafeHit = false, need = {};
      proc.need.forEach(function (n) { need[n[0]] = n[1]; });
      Object.keys(need).forEach(function (id) { if ((core.picked[id] || 0) < need[id]) missing.push({ id: id, n: need[id], have: core.picked[id] || 0 }); });
      Object.keys(core.picked).forEach(function (id) {
        if (!need[id]) { var tr = (proc.trap || {})[id]; wrong.push({ id: id, msg: (tr && tr.msg) || 'Không cần dùng trong thí nghiệm này.', safety: !!(tr && tr.safety) }); if (tr && tr.safety) unsafeHit = true; }
        else if (core.picked[id] > need[id]) wrong.push({ id: id, msg: 'Chỉ cần ' + need[id] + ' cái.', safety: false });
      });
      if (!missing.length && !wrong.length) { core.phase = 'work'; core.log.push('Đã chuẩn bị đủ dụng cụ.'); return { ok: true, msg: 'Đủ dụng cụ. Bắt đầu thực hiện thí nghiệm.', missing: [], wrong: [] }; }
      var parts = [];
      if (missing.length) parts.push('Còn thiếu: ' + missing.map(function (m) { var a = apparatusById[m.id]; return (a ? a.vi : m.id) + (m.n > 1 ? ' (cần ' + m.n + ')' : ''); }).join(', ') + '.');
      wrong.forEach(function (w) { var a = apparatusById[w.id]; parts.push((a ? a.vi : w.id) + ': ' + w.msg); });
      var r = err(parts.join(' '), unsafeHit); r.missing = missing; r.wrong = wrong; return r;
    };
    core.setMode = function (m) { core.mode = m; };

    /* ---------------- tìm bước khớp với thao tác ---------------- */
    function reqTools(s) { return s.tools || TOOLS[s.op] || null; }
    function match(op, chem, v) {
      var same = steps.filter(function (s) { return s.op === op && (s.chem || null) === (chem || null) && (op === 'join' || op === 'observe' || s.v === v || (s.vs && s.vs.indexOf(v) >= 0)); });
      if (op === 'observe') same = steps.filter(function (s) { return s.op === 'observe'; });
      var pend = same.filter(function (s) { return !s.done && !s.auto; });
      if (core.mode === 'guided') {
        var cur = core.current();
        if (cur && pend.indexOf(cur) >= 0) return prereq(cur) ? { step: cur } : { pending: [cur], blocked: true };
        return { pending: pend, guidedMismatch: cur };
      }
      var elig = pend.filter(prereq);
      if (elig.length) return { step: elig[0] };
      return { pending: pend, blocked: pend.length > 0, same: same };
    }
    function why(op, chem, v, m) {
      var cur = core.current();
      if (m.pending && m.pending.length && m.pending[0].early && !m.guidedMismatch) return { msg: m.pending[0].early, safety: !!m.pending[0].earlySafe };
      var rules = proc.rules || [];
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.op === op && (!r.chem || r.chem === chem) && (r.v == null || r.v === v) && (!r.when || r.when(core))) return { msg: r.msg, safety: !!r.safety };
      }
      if (m.guidedMismatch !== undefined && m.pending && m.pending.length) return { msg: 'Chưa đúng thứ tự. Bước hiện tại: ' + (cur ? cur.text : '—'), safety: false };
      if (m.blocked) { var p = m.pending[0], need = (p.after || []).filter(function (id) { return !core.stepDone(id); }).map(function (id) { var s = core.step(id); return s ? s.short || s.text : id; }); return { msg: 'Chưa thể thực hiện thao tác này vì chưa xong: ' + need.join('; ') + '.', safety: !!p.earlySafe }; }
      var already = steps.filter(function (s) { return s.op === op && (s.chem || null) === (chem || null) && s.done; }).length;
      if (already) return { msg: 'Thao tác này đã đủ. Thêm nữa là dư hóa chất và không cần thiết.', safety: false };
      var c = chem && chemById[chem]; var nm = c ? c.name : '';
      return { msg: 'Thao tác “' + OC.OPS[op] + (nm ? ' – ' + nm : '') + '” không có trong thí nghiệm này (không xảy ra phản ứng cần quan sát).', safety: false };
    }

    /* ---------------- thực hiện thao tác ---------------- */
    function gate(a) {
      if (core.phase !== 'work') return info(core.phase === 'apparatus' ? 'Hãy chọn đủ dụng cụ và bấm “Xác nhận dụng cụ” trước.' : 'Thí nghiệm đã hoàn thành.');
      if (core.paused) return info('Đang tạm dừng. Bấm “Tiếp tục” để thao tác.');
      if (NEEDCHEM[a.op] && !a.chem) return info(a.op === 'open' ? 'Hãy chọn khí cần mở van.' : 'Hãy chọn hóa chất ở giá hóa chất trước.');
      var c = a.chem && chemById[a.chem];
      if (c && c.x) return err(c.msg || ('“' + c.name + '” không tham gia thí nghiệm này, không nên dùng.'), !!c.safety);
      return null;
    }
    function toolCheck(s) {
      var t = reqTools(s); if (!t || core.mode === 'free') return null;             // khám phá tự do: mọi dụng cụ đều có sẵn trên bàn
      if (core.has(t)) return null;
      return info('Chưa chọn dụng cụ cần cho thao tác này: ' + names(t) + '.');
    }
    function complete(s) {
      s.done = true; s.holding = false; s.doneAt = core.elapsed;
      core.log.push('✔ ' + (s.short || s.text));
      return good(s.obs ? s.obs : ('Hoàn thành: ' + (s.short || s.text)), s, true);
    }
    /* v4.6: có bước nào đang chờ khớp với thao tác này không? (không tác dụng phụ, không ghi lỗi) – dùng cho thao tác trực tiếp trên mô hình 3D (lắc ống…) */
    core.peek = function (a) {
      if (core.phase !== 'work' || core.paused) return null;
      var m = match(a.op, a.chem || null, a.v || 0); return m.step || null;
    };
    /* thao tác rời rạc: nhỏ giọt, xúc thìa, gắp thả, lắc, mồi lửa, mở/tắt van, đưa lại gần */
    core.act = function (a) {
      var g = gate(a); if (g) return g;
      if (CONT[a.op]) return info('Thao tác này cần giữ nút (rót/sục/đun).');
      var op = a.op, chem = a.chem || null, v = a.v || 0, m = match(op, chem, v);
      if (!m.step) { var w = why(op, chem, v, m); return err(w.msg, w.safety); }
      var s = m.step, tc = toolCheck(s); if (tc) return tc;
      s.acc += (a.n || 1);
      if (s.acc >= s.min) { return complete(s); }
      return good('Đã thực hiện ' + s.acc + '/' + s.min + (op === 'drop' ? ' giọt' : op === 'spoon' ? ' thìa' : ' lần') + ' – tiếp tục.', s, false);
    };
    /* thao tác liên tục: gọi hold() lặp lại khi giữ nút, release() khi thả */
    core.hold = function (a, dAmt) {
      var g = gate(a); if (g) return g;
      var op = a.op, chem = a.chem || null, v = a.v || 0, m = match(op, chem, v);
      if (!m.step) { var w = why(op, chem, v, m); return err(w.msg, w.safety); }
      var s = m.step, tc = toolCheck(s); if (tc) return tc;
      s.holding = true; s.acc += dAmt;
      if (s.acc > s.max + 1e-9) {
        s.holding = false; s.over = true;
        var msg = op === 'pour' ? 'Rót quá nhiều: lượng dùng chỉ khoảng ' + (s.qual || 'vừa đủ') + '. Thừa hóa chất gây lãng phí và dễ tràn.' : (op === 'heat' ? 'Đun quá lâu, có thể làm vỡ ống hoặc làm hỏng sản phẩm.' : 'Sục quá lâu, không cần thiết.');
        var e = err(msg, op === 'heat'); s.acc = s.max; complete(s); e.autoStop = true; return e;
      }
      return { ok: true, kind: 'progress', msg: '', step: s.id, acc: s.acc };
    };
    core.release = function (a) {
      var op = a.op, chem = a.chem || null, v = a.v || 0;
      var s = steps.filter(function (x) { return x.holding && x.op === op && (x.chem || null) === chem && x.v === v; })[0];
      if (!s) return { ok: true, kind: 'idle', msg: '' };
      s.holding = false;
      if (s.acc + 1e-9 >= s.min) return complete(s);
      return info(op === 'pour' ? 'Chưa đủ lượng cần dùng. Hãy rót thêm (' + (s.qual || '') + ').' : (op === 'heat' ? 'Chưa đun đủ thời gian. Hãy đun tiếp đến khi quan sát được hiện tượng.' : 'Chưa sục đủ lâu. Hãy sục tiếp.'));
    };
    /* câu hỏi quan sát / dọn dẹp */
    core.answer = function (stepId, optIdx) {
      if (core.phase !== 'work') return info('Hãy hoàn thành phần chuẩn bị dụng cụ trước.');
      var s = core.step(stepId); if (!s || s.done) return info('');
      if (core.mode === 'guided' && core.current() !== s) return err('Chưa đến bước này. Bước hiện tại: ' + core.current().text, false);
      if (!prereq(s)) { return err(s.early || 'Chưa thể kết luận khi các bước trước chưa xong.', false); }
      var q = s.op === 'cleanup' ? OC.cleanupQ(proc) : s.q;
      if (q.ok === optIdx) { return complete(s); }
      return err(q.fb ? q.fb[optIdx] || 'Chưa đúng.' : 'Chưa đúng. Hãy quan sát lại mô phỏng.', q.safety && q.safety.indexOf(optIdx) >= 0);
    };
    core.hint = function () {
      var cur = core.current(); if (!cur) return '';
      if (core.mode === 'self') core.hints++;                              // chỉ chế độ tự thực hành bị tính gợi ý
      return cur.hint || cur.text;
    };
    core.pause = function (v) { core.paused = v == null ? !core.paused : !!v; };
    core.reset = function (mode) { var m = mode || core.mode; build(); core.mode = m; };

    /* thời gian: các bước tự diễn ra (phản ứng tự xảy ra sau khi cho chất) */
    core.tick = function (dt) {
      if (core.phase !== 'work' || core.paused) return;
      core.elapsed += dt;
      steps.forEach(function (s) {
        if (!s.auto || s.done) return;
        if (!prereq(s)) return;
        s.acc += dt; if (s.acc >= s.delay) { s.done = true; core.log.push('… ' + (s.short || s.text)); if (s.note) core.lastAuto = s.note; }
      });
      steps.forEach(function (s) { if (s.leak && s.done && !s.leakFlag && !core.stepDone(s.leakFor) && core.elapsed - s.doneAt > s.leak) { s.leakFlag = true; core.lastLeak = err(s.leakMsg || 'Khí thoát ra quá lâu mà chưa mồi lửa: khí tích tụ có thể gây cháy nổ. Phải mồi lửa ngay sau khi mở van.', true); } });
      if (core.finished() && core.mode !== 'free') core.phase = 'done';
    };
    core.checkDone = function () { if (core.finished() && core.mode !== 'free') core.phase = 'done'; return core.phase === 'done'; };

    /* ---------------- trạng thái hiển thị ---------------- */
    function full(k, vi) { var f = phases[k][vi], p = {}; Object.keys(f).forEach(function (key) { p[key] = f[key]; }); return p; }
    function resolve(set, vi, prevS) {
      if (!set) return prevS;
      var patch = {};
      if (set.ph != null) { patch = full(set.ph, vi); if (prevS.lv > .02 && !(set.lvAbs)) delete patch.lv; if (!patch.lq) patch.lv = 0; }
      Object.keys(set).forEach(function (k) { if (k !== 'ph' && k !== 'lvAbs') patch[k] = set[k]; });
      return SC.merge(prevS, patch);
    }
    function targetsOf(s) { return s.vs || [s.v || 0]; }
    function applyStep(states, s, final) {
      var set = final ? s.set : (s.mid || s.set);
      return states.map(function (st, vi) {
        if (targetsOf(s).indexOf(vi) < 0) return st;
        var t = resolve(set, vi, st);
        if (s.op === 'pour') { if (s.layer === 'l2') t = SC.merge(t, { l2v: clamp(st.l2v + s.acc * (s.k || 1), 0, .5) }); else t = SC.merge(t, { lv: clamp(st.lv + s.acc * (s.k || 1), 0, .82) }); }
        return t;
      });
    }
    core.states = function () {
      var cur = types.map(function (t, i) { return SC.norm(proc.base && proc.base[i] ? proc.base[i] : {}); });
      steps.forEach(function (s) {
        if (s.done) { cur = applyStep(cur, s, true); return; }
        if (s.acc > 0 || s.holding) {
          var den = s.auto ? s.delay : s.min, k = clamp(s.acc / (den || 1), 0, 1), tgt = applyStep(cur, s, false);
          if (s.op === 'heat') tgt = tgt.map(function (st, vi) { return targetsOf(s).indexOf(vi) >= 0 ? SC.merge(st, { lamp: s.holding ? 1 : 0 }) : st; });
          cur = cur.map(function (st, vi) {
            if (targetsOf(s).indexOf(vi) < 0) return st;
            var b = SC.blend(st, tgt[vi], k);
            if (s.op === 'pour') { if (s.layer === 'l2') b.l2v = clamp(st.l2v + s.acc * (s.k || 1), 0, .5); else b.lv = clamp(st.lv + s.acc * (s.k || 1), 0, .82); }
            if (s.op === 'heat') b.lamp = s.holding ? 1 : 0;
            return b;
          });
        }
      });
      return cur;
    };
    core.phaseNow = function () {
      var m = 0; steps.forEach(function (s) { if ((s.done || s.acc > 0) && s.set && s.set.ph != null) m = Math.max(m, s.done ? s.set.ph : (s.mid && s.mid.ph != null ? s.mid.ph : s.set.ph)); if (s.done && s.phase != null) m = Math.max(m, s.phase); });
      return m;
    };

    /* ---------------- kết quả ---------------- */
    core.result = function () {
      if (core.mode === 'free') { var dn = steps.filter(function (s) { return s.done; }).length; return { free: true, done: core.finished(), total: steps.length, completed: dn, errors: [], safetyErrors: 0, otherErrors: 0, hints: 0, score: 1, notes: core.freeLog.slice(), rubric: [] }; }
      var total = steps.length, done = steps.filter(function (s) { return s.done; }).length;
      var safe = core.errors.filter(function (e) { return e.safety; }).length, other = core.errors.length - safe;
      var pen = clamp(1 - 0.06 * other - 0.15 * safe - 0.04 * core.hints, 0, 1);
      var level = function (x) { return x >= .9 ? 4 : x >= .7 ? 3 : x >= .45 ? 2 : 1; };
      var tech = clamp(1 - 0.08 * other, 0, 1), sf = clamp(1 - 0.34 * safe, 0, 1);
      return { done: core.finished(), total: total, completed: done, errors: core.errors.slice(), safetyErrors: safe, otherErrors: other, hints: core.hints, score: Math.round((done / total) * pen * 100) / 100,
        rubric: [['Chuẩn bị và thao tác kỹ thuật', level(tech)], ['An toàn và xử lý chất thải', level(sf)], ['Quan sát, đối chiếu hiện tượng', level(done / total)]] };
    };

    /* lời giải chuẩn (dùng cho kiểm thử tự động) */
    core.solution = function () {
      var acts = [];
      steps.forEach(function (s) {
        if (s.auto) { acts.push({ wait: s.delay + .1, id: s.id }); return; }
        if (s.op === 'observe') { acts.push({ answer: s.id, opt: s.q.ok }); return; }
        if (s.op === 'cleanup') { acts.push({ answer: s.id, opt: OC.cleanupQ(proc).ok }); return; }
        if (CONT[s.op]) { acts.push({ cont: true, op: s.op, chem: s.chem || null, v: s.v, amt: (s.min + s.max) / 2 }); return; }
        acts.push({ op: s.op, chem: s.chem || null, v: s.v, n: s.min });
      });
      return acts;
    };
    return core;
  };

  OC.cleanupQ = function (proc) {
    var w = proc.chems.filter(function (c) { return !c.x && c.waste; }).map(function (c) { return c.name + ': ' + c.waste; });
    return { prompt: 'Thí nghiệm đã xong. Cách xử lý nào ĐÚNG?', ok: 0, safety: [1, 2], opts: [
      'Cho dung dịch thải vào bình/nơi chứa chất thải theo hướng dẫn của giáo viên, rửa dụng cụ bằng nước, rửa tay.',
      'Đổ tất cả xuống bồn rửa cho nhanh rồi để dụng cụ nguyên tại bàn.',
      'Đổ dung dịch thải trở lại chai hóa chất ban đầu để tái sử dụng.'],
      fb: [null, 'Không đổ tùy tiện hóa chất xuống cống: có thể gây phản ứng/ô nhiễm. Phải theo hướng dẫn xử lý chất thải của giáo viên.', 'Không bao giờ đổ hóa chất đã dùng trở lại chai gốc: làm nhiễm bẩn hóa chất và có thể gây phản ứng nguy hiểm.'],
      waste: w };
  };
export const opsCore: any = OC
