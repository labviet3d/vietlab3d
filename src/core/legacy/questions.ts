// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/questions.js. Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */
import { D, R, S, U } from './compat'
import { calcBank as B } from './calcBank'


  var Q = {};
  var counter = 0;

  Q.TYPES = [
    { id: 'mcq', label: 'Trắc nghiệm một đáp án' },
    { id: 'multi', label: 'Trắc nghiệm nhiều đáp án' },
    { id: 'tf', label: 'Đúng – sai' },
    { id: 'fill', label: 'Điền khuyết' },
    { id: 'match', label: 'Ghép chất tham gia với sản phẩm' },
    { id: 'writeEq', label: 'Viết phương trình hóa học' },
    { id: 'balance', label: 'Cân bằng phương trình hóa học' },
    { id: 'predict', label: 'Dự đoán hiện tượng' },
    { id: 'explain', label: 'Giải thích hiện tượng' },
    { id: 'calc', label: 'Bài tập tính toán' },
    { id: 'lab', label: 'Bài tập thực nghiệm' },
    { id: 'applied', label: 'Vận dụng thực tế' }
  ];
  Q.typeLabel = function (id) { var t = Q.TYPES.filter(function (x) { return x.id === id; })[0]; return t ? t.label : id; };

  function nid(prefix) { counter++; return prefix + '-' + counter + '-' + Math.floor(U.rand() * 1e6).toString(36); }
  function mk(type, o) {
    o.type = type; o.id = o.id || nid(type);
    o.group = o.group || Q.typeLabel(type);
    return o;
  }
  /* trộn đáp án đúng với đáp án nhiễu; trả về {options, answer} (id a,b,c,...) */
  function options(correct, wrong) {
    var all = U.shuffle([{ t: correct, ok: true }].concat(wrong.map(function (w) { return { t: w, ok: false }; })));
    var ids = 'abcdefgh', ans = null;
    var opts = all.map(function (x, i) { if (x.ok) ans = ids[i]; return { id: ids[i], text: x.t }; });
    return { options: opts, answer: ans };
  }
  function multiOptions(correctArr, wrongArr) {
    var all = U.shuffle(correctArr.map(function (t) { return { t: t, ok: true }; }).concat(wrongArr.map(function (t) { return { t: t, ok: false }; })));
    var ids = 'abcdefgh', ans = [];
    var opts = all.map(function (x, i) { if (x.ok) ans.push(ids[i]); return { id: ids[i], text: x.t }; });
    return { options: opts, answer: ans };
  }
  function reactive() { return D.metalOrder.filter(function (m) { return D.metals[m].reactive; }); }
  function F(m) { return D.metals[m].symbol; }
  function A(id) { return D.acids[id]; }
  function pickPair(opt) {
    opt = opt || {};
    var m = opt.metal || U.pick(D.metalOrder), a = opt.acid || U.pick(D.acidOrder);
    return { m: m, a: a };
  }

  /* ---------------------------------------------------------------- *
   * Nhóm cụm “hiện tượng” dùng cho dự đoán                            *
   * ---------------------------------------------------------------- */
  var PH = {
    none: 'Không có bọt khí, kim loại không tan, dung dịch vẫn không màu',
    violent: 'Bọt khí thoát ra rất mạnh, kim loại tan rất nhanh, ống nghiệm nóng lên',
    steady: 'Bọt khí thoát đều, kim loại tan dần, dung dịch không màu',
    green: 'Bọt khí nhỏ, thoát chậm; dung dịch chuyển dần sang màu lục nhạt',
    induct: 'Ban đầu hầu như không thấy khí, một lúc sau bọt khí mới xuất hiện và tăng dần',
    coat: 'Có bọt khí lúc đầu rồi chậm dần; có chất rắn màu trắng bám quanh mẫu kim loại',
    blue: 'Dung dịch chuyển sang màu xanh lam, có khí mùi hắc thoát ra',
    brown: 'Xuất hiện kết tủa màu nâu đỏ ngay lập tức, không có bọt khí'
  };
  var PH_OF = {
    'Ca|HCl': 'violent', 'Ca|H2SO4': 'coat', 'Mg|HCl': 'violent', 'Mg|H2SO4': 'violent',
    'Al|HCl': 'induct', 'Al|H2SO4': 'induct', 'Zn|HCl': 'steady', 'Zn|H2SO4': 'steady',
    'Fe|HCl': 'green', 'Fe|H2SO4': 'green', 'Cu|HCl': 'none', 'Cu|H2SO4': 'none'
  };
  Q.phenomenonKey = function (m, a) { return PH_OF[m + '|' + a]; };

  /* ================================================================ *
   * 1. Trắc nghiệm một đáp án                                         *
   * ================================================================ */
  function genMcq() {
    var kind = U.pick(['notReact', 'product', 'h2ratio', 'gas', 'saltAl', 'feValence']);
    if (kind === 'notReact') {
      var pool = U.shuffle(reactive()).slice(0, 3).concat(['Cu']);
      var ob = options('Cu (Copper)', pool.filter(function (x) { return x !== 'Cu'; }).map(function (x) { return x + ' (' + D.metals[x].name + ')'; }));
      return mk('mcq', { prompt: 'Kim loại nào sau đây <b>không</b> tác dụng với dung dịch HCl và H<sub>2</sub>SO<sub>4</sub> loãng ở điều kiện thường?', options: ob.options, answer: ob.answer,
        explain: D.why.Cu });
    }
    if (kind === 'product') {
      var m = U.pick(['Zn', 'Mg', 'Fe', 'Al']), a = U.pick(D.acidOrder), rx = R.getReaction(m, a), sl = rx.salt;
      var wrong = [];
      var wrongSalt = m === 'Fe' ? (a === 'HCl' ? 'FeCl<sub>3</sub>' : 'Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>') : (m === 'Al' ? (a === 'HCl' ? 'AlCl<sub>2</sub>' : 'AlSO<sub>4</sub>') : (a === 'HCl' ? m + 'Cl' : m + '<sub>2</sub>SO<sub>4</sub>'));
      wrong.push(wrongSalt + ' và H<sub>2</sub>');
      wrong.push(sl.formulaHtml + ' và ' + (a === 'HCl' ? 'Cl<sub>2</sub>' : 'SO<sub>2</sub>'));
      wrong.push(sl.formulaHtml + ' và O<sub>2</sub>');
      var ob2 = options(sl.formulaHtml + ' và H<sub>2</sub>', wrong);
      return mk('mcq', { prompt: 'Sản phẩm của phản ứng giữa ' + m + ' và dung dịch ' + A(a).formulaHtml + (a === 'H2SO4' ? ' loãng' : '') + ' là', options: ob2.options, answer: ob2.answer,
        explain: rx.eqHtml + (m === 'Fe' ? '. H<sup>+</sup> chỉ oxi hóa Fe lên Fe<sup>2+</sup>.' : '') });
    }
    if (kind === 'h2ratio') {
      var ob3 = options('1,5 mol', ['1 mol', '2 mol', '3 mol']);
      return mk('mcq', { prompt: 'Cho 1 mol Al tác dụng hết với dung dịch HCl dư. Số mol H<sub>2</sub> thu được là', options: ob3.options, answer: ob3.answer,
        explain: R.getReaction('Al', 'HCl').eqHtml + ' ⇒ n<sub>H<sub>2</sub></sub> = 3/2 × n<sub>Al</sub> = 1,5 mol.' });
    }
    if (kind === 'gas') {
      var ob4 = options('H<sub>2</sub> – không màu, không mùi, cháy được', ['Cl<sub>2</sub> – màu vàng lục, mùi hắc', 'O<sub>2</sub> – duy trì sự cháy', 'CO<sub>2</sub> – làm đục dung dịch calcium hydroxide (nước vôi trong)']);
      return mk('mcq', { prompt: 'Khí thoát ra khi cho kim loại như Zn, Mg, Fe tác dụng với dung dịch HCl loãng là', options: ob4.options, answer: ob4.answer,
        explain: 'Kim loại nhường electron cho H<sup>+</sup> tạo H<sub>2</sub>.' });
    }
    if (kind === 'saltAl') {
      var ob5 = options('Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>', ['AlSO<sub>4</sub>', 'Al<sub>2</sub>SO<sub>4</sub>', 'Al(SO<sub>4</sub>)<sub>3</sub>']);
      return mk('mcq', { prompt: 'Muối thu được khi cho Al tác dụng với dung dịch H<sub>2</sub>SO<sub>4</sub> loãng là', options: ob5.options, answer: ob5.answer,
        explain: R.getReaction('Al', 'H2SO4').eqHtml });
    }
    var ob6 = options('Lục nhạt (ion Fe<sup>2+</sup>)', ['Vàng nâu (ion Fe<sup>3+</sup>)', 'Xanh lam (ion Cu<sup>2+</sup>)', 'Không màu']);
    return mk('mcq', { prompt: 'Cho Fe vào dung dịch HCl loãng, sau một thời gian dung dịch có màu', options: ob6.options, answer: ob6.answer,
      explain: R.getReaction('Fe', 'HCl').eqHtml + '. Muối iron(II) làm dung dịch có màu lục nhạt.' });
  }

  /* ================================================================ *
   * 2. Nhiều đáp án                                                   *
   * ================================================================ */
  function genMulti() {
    if (U.rand() < 0.5) {
      var yes = U.shuffle(reactive()).slice(0, U.randInt(2, 3)), no = ['Cu'];
      var more = D.metalOrder.filter(function (x) { return yes.indexOf(x) < 0 && x !== 'Cu'; });
      var ob = multiOptions(yes.map(function (x) { return x + ' (' + D.metals[x].name + ')'; }), no.map(function (x) { return x + ' (' + D.metals[x].name + ')'; }));
      /* thêm nhiễu bằng kim loại không có trong danh sách: Ag, Au */
      ob.options.push({ id: 'e', text: 'Ag (Silver)' });
      return mk('multi', { prompt: 'Chọn <b>tất cả</b> các kim loại tác dụng được với dung dịch HCl loãng giải phóng khí H<sub>2</sub>:', options: ob.options, answer: ob.answer,
        explain: 'Kim loại đứng trước H trong dãy hoạt động hóa học (' + yes.join(', ') + ') đẩy được H<sub>2</sub>; Cu và Ag đứng sau H nên không phản ứng.' });
    }
    var m = U.pick(D.metalOrder), bank = D.tfBank[m];
    var trues = bank.filter(function (x) { return x[1]; }), falses = bank.filter(function (x) { return !x[1]; });
    var obj = multiOptions(trues.map(function (x) { return x[0]; }), falses.map(function (x) { return x[0]; }));
    return mk('multi', { prompt: 'Chọn <b>tất cả</b> các phát biểu đúng khi cho ' + D.metals[m].name + ' (' + m + ') tác dụng với dung dịch acid loãng:', options: obj.options, answer: obj.answer,
      explain: trues.map(function (x) { return x[2]; }).join(' ') });
  }

  /* ================================================================ *
   * 3. Đúng – sai                                                     *
   * ================================================================ */
  function genTf(opt) {
    var m = (opt && opt.metal) || U.pick(D.metalOrder);
    var st = D.tfBank[m].map(function (x) { return { text: x[0], answer: x[1], why: x[2] }; });
    return mk('tf', { prompt: 'Xét thí nghiệm ' + D.metals[m].name + ' (' + m + ') tác dụng với dung dịch acid loãng. Mỗi phát biểu sau đúng hay sai?', statements: U.shuffle(st),
      explain: '' });
  }

  /* ================================================================ *
   * 4. Điền khuyết                                                    *
   * ================================================================ */
  function genFill(opt) {
    var kind = (opt && opt.kind) || U.pick(['eq', 'cu', 'verbal']);
    if (kind === 'cu') {
      return mk('fill', { prompt: 'Cu [[0]] phản ứng với HCl loãng vì Cu đứng [[1]] H trong dãy hoạt động hóa học (điền: <i>không</i>/<i>có</i> và <i>trước</i>/<i>sau</i>).',
        blanks: [{ accept: ['không', 'khong'] }, { accept: ['sau'] }], explain: D.why.Cu });
    }
    var m = U.pick(['Zn', 'Mg', 'Fe', 'Al']), a = U.pick(D.acidOrder), rx = R.getReaction(m, a);
    if (kind === 'verbal') {
      return mk('fill', { prompt: 'Kim loại ' + m + ' tác dụng với dung dịch ' + A(a).formulaHtml + (a === 'H2SO4' ? ' loãng' : '') + ' tạo muối [[0]] và khí [[1]]. (Viết công thức hóa học)',
        blanks: [{ accept: [rx.salt.formulaText] }, { accept: ['H2'] }], explain: rx.eqHtml });
    }
    var coefAcid = rx.coef.acid === 1 ? '' : rx.coef.acid, coefM = rx.coef.metal === 1 ? '' : rx.coef.metal;
    return mk('fill', { prompt: 'Hoàn thành phương trình: ' + coefM + m + ' + ' + coefAcid + A(a).formulaHtml + ' → ' + (rx.coef.salt === 1 ? '' : rx.coef.salt) + '[[0]] + ' + (rx.coef.h2 === 1 ? '' : rx.coef.h2) + '[[1]]↑',
      blanks: [{ accept: [rx.salt.formulaText] }, { accept: ['H2'] }], explain: rx.eqHtml });
  }

  /* ================================================================ *
   * 5. Ghép                                                           *
   * ================================================================ */
  function genMatch() {
    var kind = U.pick(['salt', 'phenom']);
    if (kind === 'salt') {
      var a = U.pick(D.acidOrder), ms = U.shuffle(['Mg', 'Al', 'Zn', 'Fe']).slice(0, 4);
      var right = U.shuffle(ms.map(function (m) { return R.getReaction(m, a).salt.formulaHtml; }));
      var left = ms.map(function (m) { return { text: m + ' + ' + A(a).formulaHtml + (a === 'H2SO4' ? ' (loãng)' : '') + ' →', answer: right.indexOf(R.getReaction(m, a).salt.formulaHtml) }; });
      return mk('match', { prompt: 'Ghép mỗi cặp chất tham gia với <b>muối</b> tạo thành (các phản ứng đều xảy ra, kèm khí H<sub>2</sub>):', left: left, right: right,
        explain: ms.map(function (m) { return R.getReaction(m, a).eqHtml; }).join('<br>') });
    }
    var cats = [['Ca', 'HCl', 'violent'], ['Zn', 'HCl', 'steady'], ['Fe', 'HCl', 'green'], ['Cu', 'HCl', 'none'], ['Al', 'HCl', 'induct']];
    var pickc = U.shuffle(cats).slice(0, 4);
    var rt = U.shuffle(pickc.map(function (c) { return PH[c[2]]; }));
    var lf = pickc.map(function (c) { return { text: c[0] + ' + dung dịch HCl loãng', answer: rt.indexOf(PH[c[2]]) }; });
    return mk('match', { prompt: 'Ghép mỗi thí nghiệm với <b>hiện tượng</b> quan sát được (điều kiện: HCl 1M, 25&nbsp;°C):', left: lf, right: rt,
      explain: pickc.map(function (c) { return '<b>' + c[0] + '</b>: ' + D.why[c[0]]; }).join('<br>') });
  }

  /* ================================================================ *
   * 6. Viết phương trình                                              *
   * ================================================================ */
  function genWriteEq(opt) {
    var m = (opt && opt.metal) || U.pick(['Ca', 'Mg', 'Al', 'Zn', 'Fe']);
    var a = (opt && opt.acid) || U.pick(D.acidOrder);
    var rx = R.getReaction(m, a);
    return mk('writeEq', { prompt: 'Viết phương trình hóa học (đã cân bằng) khi cho <b>' + m + '</b> tác dụng với dung dịch <b>' + A(a).formulaHtml + (a === 'H2SO4' ? ' loãng' : '') + '</b>. ' +
      '<span class="hint-inline">Gõ ví dụ: Zn + 2HCl → ZnCl2 + H2 (dùng “->” thay cho “→”; không cần gõ chỉ số dưới).</span>',
      answerText: rx.eqText, answerHtml: rx.eqHtml, explain: rx.eqHtml + '<br>' + (rx.ionicHtml ? 'Phương trình ion: ' + rx.ionicHtml : '') });
  }

  /* ================================================================ *
   * 7. Cân bằng                                                       *
   * ================================================================ */
  function genBalance(opt) {
    var m = (opt && opt.metal) || U.pick(['Mg', 'Al', 'Zn', 'Fe', 'Ca']);
    var a = (opt && opt.acid) || U.pick(D.acidOrder);
    if (m === 'Ca' && a === 'H2SO4') a = 'HCl';
    var rx = R.getReaction(m, a), c = rx.coef;
    var terms = [
      { html: m, coef: c.metal, side: 'L' },
      { html: A(a).formulaHtml, coef: c.acid, side: 'L' },
      { html: rx.salt.formulaHtml, coef: c.salt, side: 'R' },
      { html: 'H<sub>2</sub>', coef: c.h2, side: 'R' }
    ];
    return mk('balance', { prompt: 'Điền hệ số thích hợp để cân bằng phương trình (nhập 1 nếu hệ số là 1):', skeleton: { terms: terms }, explain: rx.eqHtml });
  }

  /* ================================================================ *
   * 8. Dự đoán hiện tượng                                             *
   * ================================================================ */
  function genPredict(opt) {
    var pr = pickPair(opt), key = PH_OF[pr.m + '|' + pr.a];
    var wrongKeys = U.shuffle(Object.keys(PH).filter(function (k) { return k !== key; })).slice(0, 3);
    var ob = options(PH[key], wrongKeys.map(function (k) { return PH[k]; }));
    var note = D.whySpecial[pr.m + '|' + pr.a];
    return mk('predict', { prompt: 'Dự đoán hiện tượng khi cho ' + D.metals[pr.m].look + ' (' + pr.m + ') vào dung dịch ' + A(pr.a).formulaHtml + (pr.a === 'H2SO4' ? ' loãng' : '') + ' (khoảng 1M, 25&nbsp;°C):',
      options: ob.options, answer: ob.answer, metal: pr.m, acid: pr.a,
      explain: D.obsShort[pr.m + '|' + pr.a] + '.<br>' + D.why[pr.m] + (note ? '<br>' + note : '') + '<br><i>Lưu ý:</i> hiện tượng thật có thể khác tùy độ tinh khiết, bề mặt mẫu và nhiệt độ.' });
  }

  /* ================================================================ *
   * 9. Giải thích                                                     *
   * ================================================================ */
  function genExplain(opt) {
    var m = (opt && opt.metal) || U.pick(D.metalOrder), bank = D.explainBank[m];
    var right = U.shuffle(bank.right).slice(0, 2), wrong = U.shuffle(bank.wrong).slice(0, 2);
    var ob = multiOptions(right, wrong);
    var ph = { Ca: 'Ca tan rất nhanh, sủi bọt khí mạnh, ống nghiệm nóng lên', Mg: 'Mg tan nhanh, sủi bọt khí, ống nghiệm nóng lên', Al: 'ban đầu chưa có khí, sau một lúc mới sủi bọt khí', Zn: 'Zn tan dần và có bọt khí H<sub>2</sub>', Fe: 'Fe tan chậm, có bọt khí nhỏ, dung dịch dần chuyển màu lục nhạt', Cu: 'Cu không tan, không có bọt khí' }[m];
    return mk('explain', { prompt: 'Quan sát: ' + ph + ' khi cho vào dung dịch acid loãng. Chọn <b>tất cả</b> các giải thích đúng:', options: ob.options, answer: ob.answer, metal: m,
      explain: D.why[m] });
  }

  /* ================================================================ *
   * 10. Tính toán (từ ngân hàng 12 dạng)                              *
   * ================================================================ */
  function genCalc(opt) {
    var form = (opt && opt.form) || U.randInt(1, 12);
    var q = B.generate(form);
    q.group = 'Dạng ' + form + ': ' + B.forms[form - 1].title;
    return q;
  }

  /* ================================================================ *
   * 11. Thực nghiệm: nhiệm vụ trên bàn thí nghiệm + bài từ ống nghiệm *
   * ================================================================ */
  function sameParams(a, b) { return a.massG === b.massG && a.volMl === b.volMl && a.conc === b.conc && a.tempC === b.tempC && a.acidId === b.acidId; }
  function ran(t, sec) { return t.status === 'done' || ((t.status === 'running' || t.status === 'paused') && t.t >= (sec || 8)); }
  function fin(t) { return t.status === 'done'; }

  Q.labTasks = [
    { id: 'lab-zn', title: 'Điều chế khí H₂ từ Zn', brief: 'Cho Zn tác dụng với dung dịch HCl và chạy thí nghiệm đến khi kết thúc.',
      check: function (c) { var ok = c.tubes.some(function (t) { return t.metalId === 'Zn' && t.acidId === 'HCl' && fin(t); }); return { ok: ok, msg: ok ? 'Đã hoàn thành: Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>↑.' : 'Hãy kéo Zn và chọn HCl vào cùng một ống, bấm “Bắt đầu” và chờ phản ứng kết thúc.' }; } },
    { id: 'lab-compare', title: 'So sánh Mg, Zn, Fe với HCl', brief: 'Chạy song song 3 ống Mg, Zn, Fe với HCl, <b>cùng khối lượng, thể tích, nồng độ và nhiệt độ</b> ít nhất 10 giây mô phỏng. Quan sát và so sánh.',
      check: function (c) {
        var ts = c.tubes.filter(function (t) { return t.acidId === 'HCl' && ['Mg', 'Zn', 'Fe'].indexOf(t.metalId) >= 0 && ran(t, 10); });
        var ok = ['Mg', 'Zn', 'Fe'].every(function (m) { return ts.some(function (t) { return t.metalId === m && ts.filter(function (u) { return u.metalId !== m && sameParams(t, u); }).length >= 1; }); });
        var groups = ts.filter(function (t) { return ts.filter(function (u) { return sameParams(t, u); }).length >= 3; });
        var ok2 = ok && ['Mg', 'Zn', 'Fe'].every(function (m) { return groups.some(function (t) { return t.metalId === m; }); });
        return { ok: ok2, msg: ok2 ? 'Tốt! Điều kiện giống nhau nên so sánh tốc độ mới công bằng (chỉ thay đổi một yếu tố: loại kim loại).' : 'Cần 3 ống Mg, Zn, Fe cùng khối lượng, cùng thể tích/nồng độ HCl, cùng nhiệt độ và đã chạy ≥ 10 giây.' };
      } },
    { id: 'lab-cu', title: 'Chứng minh Cu không phản ứng', brief: 'Cho Cu vào HCl và vào H₂SO₄ loãng, chạy đến khi kết thúc quan sát.',
      check: function (c) { var a = c.tubes.some(function (t) { return t.metalId === 'Cu' && t.acidId === 'HCl' && fin(t); }), b = c.tubes.some(function (t) { return t.metalId === 'Cu' && t.acidId === 'H2SO4' && fin(t); }); return { ok: a && b, msg: a && b ? 'Cu đứng sau H nên không phản ứng với acid loãng: không có bọt khí.' : 'Cần chạy xong cả hai ống: Cu + HCl và Cu + H₂SO₄ loãng.' }; } },
    { id: 'lab-al', title: 'Quan sát lớp oxide trên aluminium', brief: 'Cho Al vào HCl, quan sát: lúc đầu chưa có bọt khí, sau đó bọt khí xuất hiện. Chạy đến khi thấy bọt khí.',
      check: function (c) { var ok = c.tubes.some(function (t) { return t.metalId === 'Al' && t.nH2 > 0 && (t.status === 'running' || t.status === 'done' || t.status === 'paused'); }); return { ok: ok, msg: ok ? 'Đúng: acid phải hòa tan lớp Al<sub>2</sub>O<sub>3</sub> trước (Al<sub>2</sub>O<sub>3</sub> + 6HCl → 2AlCl<sub>3</sub> + 3H<sub>2</sub>O) rồi mới tác dụng với Al.' : 'Cho Al và một acid vào ống, bấm “Bắt đầu” và chờ đến khi có bọt khí.' }; } },
    { id: 'lab-ca', title: 'Ca với H₂SO₄ loãng', brief: 'Cho Ca vào H₂SO₄ loãng (nồng độ ≥ 1M) và quan sát lớp chất rắn trắng bao quanh mẫu.',
      check: function (c) { var ok = c.tubes.some(function (t) { return t.metalId === 'Ca' && t.acidId === 'H2SO4' && t.flags && t.flags.white; }); return { ok: ok, msg: ok ? 'CaSO<sub>4</sub> ít tan bám quanh mẫu Ca làm phản ứng chậm dần. Khả năng phản ứng và tốc độ phản ứng là hai khái niệm khác nhau.' : 'Cho Ca và H₂SO₄ loãng vào ống, bấm “Bắt đầu” và chờ lớp chất rắn trắng xuất hiện.' }; } },
    { id: 'lab-conc', title: 'Ảnh hưởng của nồng độ', brief: 'Dùng hai ống Zn + HCl chỉ khác <b>nồng độ</b> (gấp ít nhất 2 lần), chạy mỗi ống ít nhất 6 giây.',
      check: function (c) {
        var ts = c.tubes.filter(function (t) { return t.metalId === 'Zn' && t.acidId === 'HCl' && ran(t, 6); });
        var ok = ts.some(function (a) { return ts.some(function (b) { return a.massG === b.massG && a.volMl === b.volMl && a.tempC === b.tempC && b.conc >= 2 * a.conc; }); });
        return { ok: ok, msg: ok ? 'Nồng độ acid lớn hơn → [H<sup>+</sup>] lớn hơn → số va chạm hiệu quả nhiều hơn → thoát khí nhanh hơn.' : 'Cần hai ống Zn + HCl cùng khối lượng, thể tích, nhiệt độ; nồng độ ống này ≥ 2 lần ống kia.' };
      } },
    { id: 'lab-temp', title: 'Ảnh hưởng của nhiệt độ', brief: 'Dùng hai ống Zn + HCl chỉ khác <b>nhiệt độ</b> (chênh ít nhất 20&nbsp;°C), chạy mỗi ống ít nhất 6 giây.',
      check: function (c) {
        var ts = c.tubes.filter(function (t) { return t.metalId === 'Zn' && t.acidId === 'HCl' && ran(t, 6); });
        var ok = ts.some(function (a) { return ts.some(function (b) { return a.massG === b.massG && a.volMl === b.volMl && a.conc === b.conc && b.tempC - a.tempC >= 20; }); });
        return { ok: ok, msg: ok ? 'Tăng nhiệt độ làm tốc độ phản ứng tăng (quy tắc gần đúng: tăng 10&nbsp;°C thì tốc độ tăng 2–3 lần).' : 'Cần hai ống Zn + HCl khác nhau về nhiệt độ ít nhất 20&nbsp;°C, các điều kiện khác giống nhau.' };
      } },
    { id: 'lab-excess-metal', title: 'Thiết kế: kim loại dư', brief: 'Chọn khối lượng Zn và lượng HCl sao cho <b>acid hết, kim loại còn dư</b>. Chạy đến khi kết thúc.',
      check: function (c) { var ok = c.tubes.some(function (t) { return t.metalId === 'Zn' && fin(t) && t.ended === 'acid'; }); return { ok: ok, msg: ok ? 'Đúng: khi kim loại dư thì acid hết, thể tích khí H<sub>2</sub> tính theo acid.' : 'Gợi ý: n(Zn) lớn hơn n(HCl)/2. Ví dụ 2 g Zn (≈0,031 mol) với 10 mL HCl 1M (0,01 mol).' }; } },
    { id: 'lab-excess-acid', title: 'Thiết kế: acid dư', brief: 'Chọn lượng Mg và acid sao cho <b>Mg tan hết, acid còn dư</b>. Chạy đến khi kết thúc.',
      check: function (c) { var ok = c.tubes.some(function (t) { return t.metalId === 'Mg' && fin(t) && t.ended === 'metal'; }); return { ok: ok, msg: ok ? 'Đúng: kim loại hết thì H<sub>2</sub> tính theo kim loại, acid còn dư trong dung dịch.' : 'Gợi ý: Mg hết khi n(Mg) &lt; n(HCl)/2. Ví dụ 0,1 g Mg (≈0,0042 mol) với 10 mL HCl 1M (0,01 mol HCl).' }; } },
    { id: 'lab-volume', title: 'Thiết kế: thu 200–250 mL khí H₂', brief: 'Dùng Mg hoặc Zn với HCl dư, chọn khối lượng kim loại để thu được từ <b>200 đến 250 mL</b> khí H<sub>2</sub> (25&nbsp;°C, 1 bar). Chạy đến khi kết thúc.',
      check: function (c) {
        var ok = c.tubes.some(function (t) { return (t.metalId === 'Mg' || t.metalId === 'Zn') && fin(t) && t.ended !== 'acid' && S.gasMl(t) >= 200 && S.gasMl(t) <= 250; });
        return { ok: ok, msg: ok ? 'Chính xác! n(H<sub>2</sub>) = V : 24,79 và với Mg, Zn: n(KL) = n(H<sub>2</sub>).' : 'Gợi ý: 225 mL ≈ 0,009 mol H<sub>2</sub> ⇒ khoảng 0,22 g Mg hoặc 0,59 g Zn, và HCl phải dư (lượng HCl ≥ 2 × n kim loại).' };
      } }
  ];

  function genLabTask(opt) {
    var t = (opt && opt.task) ? Q.labTasks.filter(function (x) { return x.id === opt.task; })[0] : U.pick(Q.labTasks);
    return mk('lab', { id: t.id, group: 'Bài tập thực nghiệm', prompt: '<b>' + t.title + '.</b> ' + t.brief, check: t.check, explain: '' });
  }

  /* câu hỏi tính toán từ ống nghiệm đã làm xong */
  Q.fromTube = function (tube) {
    var qs = [];
    var m = tube.metalId, a = tube.acidId, metal = D.metals[m];
    var rx = R.getReaction(m, a);
    var st = R.stoich({ metalId: m, massG: tube.massG, acidId: a, volMl: tube.volMl, conc: tube.conc, gas: 'dkc' });
    var head = 'Thí nghiệm của bạn: <b>' + U.fmt(tube.massG, 2) + ' g ' + m + '</b> + <b>' + U.fmt(tube.volMl, 0) + ' mL</b> dung dịch ' + A(a).formulaHtml + ' <b>' + U.fmt(tube.conc, 2) + 'M</b>, ' + tube.tempC + '&nbsp;°C. ';
    if (!rx.occurs) {
      qs.push(mk('calc', { group: 'Thực nghiệm: ống ' + tube.id, parts: [{ type: 'num', label: 'V(H₂)', unit: 'mL', answer: 0, dec: 1, tol: 0.015 }],
        statement: head + 'Tính thể tích khí H<sub>2</sub> thoát ra (25&nbsp;°C, 1 bar), đơn vị mL.',
        solution: '<p>Cu đứng sau H nên không phản ứng với acid loãng ⇒ không có H<sub>2</sub>: <b>V = 0 mL</b>.</p>' }));
      return qs;
    }
    var vMl = st.nH2 * D.VM.dkc * 1000, f = U.fmt;
    var lim = st.limiting;
    var limTxt = lim === 'metal' ? 'kim loại hết, acid dư' : (lim === 'acid' ? 'acid hết, kim loại dư' : 'kim loại và acid vừa đủ');
    var sol = '<p>n<sub>' + m + '</sub> = ' + f(tube.massG, 2) + ' : ' + metal.M + ' = ' + f(st.nMetal, 4) + ' mol; n<sub>acid</sub> = ' + f(tube.conc, 2) + ' × ' + f(tube.volMl / 1000, 3) + ' = ' + f(st.nAcid, 4) + ' mol.</p>' +
      '<p class="eq">' + rx.eqHtml + '</p>' +
      '<p>n<sub>' + m + ' cần</sub> theo acid = ' + f(st.nAcid, 4) + ' × ' + A(a).h + ' : ' + metal.z + ' = ' + f(st.nAcid * A(a).h / metal.z, 4) + ' mol ' + (lim === 'both' ? '≈' : (lim === 'metal' ? '&gt;' : '&lt;')) + ' ' + f(st.nMetal, 4) + ' mol ⇒ ' + limTxt + '.</p>' +
      '<p>n<sub>H<sub>2</sub></sub> = ' + f(st.nH2, 4) + ' mol ⇒ V = ' + f(st.nH2, 4) + ' × 24,79 = <b>' + f(vMl, 1) + ' mL</b>.</p>' +
      '<p>n muối = ' + f(st.nSalt, 4) + ' mol ⇒ m muối = <b>' + f(st.mSalt, 3) + ' g</b>.</p>';
    var parts = [
      { type: 'num', label: 'V(H₂) lí thuyết', unit: 'mL', answer: vMl, dec: 1, tol: 0.015 },
      { type: 'num', label: 'm(' + rx.salt.name + ')', unit: 'gam', answer: st.mSalt, dec: 3, tol: 0.015 },
      { type: 'choice', label: 'Chất còn dư sau phản ứng', options: [{ id: 'metal', text: m + ' còn dư (acid hết)' }, { id: 'acid', text: 'Acid còn dư (kim loại hết)' }, { id: 'both', text: 'Vừa đủ' }], answer: lim === 'metal' ? 'acid' : (lim === 'acid' ? 'metal' : 'both') }
    ];
    qs.push(mk('calc', { group: 'Thực nghiệm: ống ' + tube.id, parts: parts, statement: head + 'Coi phản ứng xảy ra hoàn toàn. Tính thể tích khí H<sub>2</sub> (25&nbsp;°C, 1 bar, đơn vị mL), khối lượng muối và xác định chất dư.', solution: sol }));
    if (tube.ended === 'stalled') {
      var ob = options('Lớp CaSO<sub>4</sub> ít tan bao quanh mẫu Ca ngăn acid tiếp xúc với kim loại', ['Ca đã hết hoàn toàn', 'H<sub>2</sub>SO<sub>4</sub> loãng hết acid', 'Ca đứng sau H nên không tan']);
      qs.push(mk('mcq', { group: 'Thực nghiệm: ống ' + tube.id, prompt: 'Trong thí nghiệm của bạn phản ứng Ca + H<sub>2</sub>SO<sub>4</sub> dừng sớm dù Ca chưa hết. Nguyên nhân là', options: ob.options, answer: ob.answer,
        explain: D.whySpecial['Ca|H2SO4'] }));
    }
    return qs;
  };

  /* các câu hỏi so sánh giữa nhiều ống đã chạy trong cùng điều kiện */
  Q.compare = function (tubes) {
    var qs = [], pool = ['Ca', 'Mg', 'Zn', 'Fe'];
    var done = tubes.filter(function (t) { return t.metalId && t.acidId && t.nMetal0 > 0 && pool.indexOf(t.metalId) >= 0 && t.t >= 5; });
    var seen = {};
    done.forEach(function (t) {
      var grp = done.filter(function (u) { return sameParams(t, u) && u.metalId !== t.metalId; }).concat([t]);
      var uniq = {}; grp = grp.filter(function (x) { if (uniq[x.metalId]) return false; uniq[x.metalId] = 1; return true; });
      var key = grp.map(function (x) { return x.metalId; }).sort().join('') + '|' + t.acidId + t.massG + t.volMl + t.conc + t.tempC;
      if (grp.length < 2 || seen[key]) return;
      seen[key] = 1;
      grp.sort(function (x, y) { return y.maxRate - x.maxRate; });
      if (grp[0].maxRate < 1.3 * grp[1].maxRate) return;
      var ob = options(grp[0].metalId, grp.slice(1).map(function (x) { return x.metalId; }).concat(['Cu']).slice(0, 3));
      qs.push(mk('mcq', { group: 'Thực nghiệm: so sánh', prompt: 'Trong các ống bạn đã chạy với ' + A(t.acidId).formulaHtml + ' (cùng khối lượng, thể tích, nồng độ và nhiệt độ), kim loại nào thoát khí <b>mạnh nhất</b> lúc phản ứng diễn ra nhanh nhất?', options: ob.options, answer: ob.answer,
        explain: 'Trong điều kiện của mô phỏng, kim loại hoạt động mạnh hơn thì phản ứng nhanh hơn. Lưu ý: thứ tự tốc độ còn phụ thuộc điều kiện (bề mặt, nồng độ, nhiệt độ, độ tinh khiết) nên chỉ so sánh công bằng khi các điều kiện giống nhau.' }));
    });
    return qs;
  };

  /* ================================================================ *
   * 12. Vận dụng thực tế                                              *
   * ================================================================ */
  var APPLIED = [
    ['Trong phòng thí nghiệm, khí H<sub>2</sub> thường được điều chế bằng cách cho kim loại nào sau đây tác dụng với dung dịch HCl hoặc H<sub>2</sub>SO<sub>4</sub> loãng?', 'Zn (zinc)', ['Cu (copper)', 'Ag (silver)', 'Au (gold)'], 'Zn phản ứng êm dịu, dễ kiểm soát tốc độ; Cu, Ag, Au không đẩy được H<sub>2</sub>.'],
    ['Khi cho mẩu Mg vào dung dịch acid, em chạm vào thành ống nghiệm thấy nóng lên. Điều đó chứng tỏ phản ứng', 'tỏa nhiệt', ['thu nhiệt', 'không có sự trao đổi năng lượng', 'không xảy ra'], 'Phản ứng của kim loại hoạt động với acid giải phóng năng lượng dưới dạng nhiệt.'],
    ['Để pha loãng dung dịch sulfuric acid đặc thành dung dịch loãng dùng trong thí nghiệm, cách làm an toàn là', 'rót từ từ acid vào nước, khuấy nhẹ', ['rót nhanh nước vào acid', 'rót acid vào nước thật nhanh', 'đun nóng acid rồi mới thêm nước'], 'Sulfuric acid đặc tỏa rất nhiều nhiệt khi tan trong nước; rót acid vào nước từ từ để nhiệt phân tán, tránh bắn acid.'],
    ['Không nên nấu hoặc để lâu thực phẩm chua (canh chua, giấm) trong nồi nhôm (aluminium) vì', 'acid trong thực phẩm có thể làm hòng lớp oxide bảo vệ và ăn mòn aluminium', ['aluminium đứng sau H nên không tan', 'aluminium không dẫn nhiệt', 'nước chua làm aluminium bền hơn'], 'Acid hòa tan lớp Al<sub>2</sub>O<sub>3</sub> bảo vệ rồi Al tác dụng với H<sup>+</sup>, làm nồi bị ăn mòn.'],
    ['Ngâm đinh sắt (iron) gỉ trong dung dịch HCl loãng quá lâu. Sau khi hết gỉ vẫn thấy bọt khí thoát ra từ đinh vì', 'HCl tiếp tục tác dụng với kim loại iron tạo H<sub>2</sub>', ['gỉ sắt (rust) tạo khí O<sub>2</sub>', 'Fe đứng sau H nên không tan', 'HCl làm nước bay hơi'], 'Fe + 2HCl → FeCl<sub>2</sub> + H<sub>2</sub>↑. Nên chỉ ngâm đủ thời gian cần thiết.'],
    ['Đưa que đóm đang cháy lại gần miệng ống nghiệm khi vừa có nhiều khí H<sub>2</sub> thoát ra lẫn không khí có thể gây tiếng nổ nhỏ vì', 'H<sub>2</sub> trộn với không khí tạo hỗn hợp dễ cháy nổ', ['H<sub>2</sub> là khí không cháy', 'H<sub>2</sub> nặng hơn không khí', 'H<sub>2</sub> làm tắt que đóm'], 'Cần kiểm tra độ tinh khiết của H<sub>2</sub> trước khi đốt và không để ngọn lửa gần ống đang thoát khí mạnh.'],
    ['Muốn thu khí H<sub>2</sub> điều chế từ Zn và acid, cách thu phù hợp là', 'đẩy nước (H<sub>2</sub> ít tan) hoặc úp ngược ống thu (H<sub>2</sub> nhẹ hơn không khí)', ['ngửa ống thu (H<sub>2</sub> nặng hơn không khí)', 'sục qua dung dịch calcium hydroxide (nước vôi trong)', 'chỉ thu bằng cách đun nóng'], 'H<sub>2</sub> ít tan trong nước và nhẹ hơn không khí (M = 2).'],
    ['Một học sinh muốn tăng tốc độ phản ứng giữa Zn và HCl loãng mà không đổi lượng chất. Cách <b>hợp lí</b> là', 'đun nhẹ dung dịch hoặc nghiền nhỏ Zn', ['pha loãng dung dịch HCl thêm nước', 'dùng khối Zn nguyên tảng lớn hơn', 'giảm nhiệt độ xuống 0&nbsp;°C'], 'Tăng nhiệt độ, tăng diện tích tiếp xúc (nghiền nhỏ) hoặc tăng nồng độ đều làm phản ứng nhanh hơn.']
  ];
  function genApplied() {
    var a = U.pick(APPLIED);
    var ob = options(a[1], a[2]);
    return mk('applied', { prompt: a[0], options: ob.options, answer: ob.answer, explain: a[3] });
  }
  /* sửa lỗi chính tả có thể có trong dữ liệu tĩnh: “hòng” → “hỏng” */
  APPLIED.forEach(function (a) { a[1] = a[1].replace('hòng', 'hỏng'); });

  /* ================================================================ *
   * Giao diện sinh câu hỏi                                            *
   * ================================================================ */
  Q.generate = function (type, opt) {
    switch (type) {
      case 'mcq': return genMcq(opt);
      case 'multi': return genMulti(opt);
      case 'tf': return genTf(opt);
      case 'fill': return genFill(opt);
      case 'match': return genMatch(opt);
      case 'writeEq': return genWriteEq(opt);
      case 'balance': return genBalance(opt);
      case 'predict': return genPredict(opt);
      case 'explain': return genExplain(opt);
      case 'calc': return genCalc(opt);
      case 'lab': return genLabTask(opt);
      case 'applied': return genApplied(opt);
    }
    return null;
  };

  /* Bộ câu hỏi riêng cho một ống nghiệm sau thí nghiệm (kèm giải thích bản chất) */
  Q.forTube = function (tube) {
    var m = tube.metalId, a = tube.acidId;
    var set = [];
    set.push(genPredict({ metal: m, acid: a }));
    set.push(genTf({ metal: m }));
    set.push(genExplain({ metal: m }));
    if (D.metals[m].reactive) {
      set.push(genWriteEq({ metal: m, acid: a }));
      set.push(genBalance({ metal: m, acid: a }));
    } else {
      set.push(genFill({ kind: 'cu' }));
    }
    set = set.concat(Q.fromTube(tube));
    return set;
  };

  /* tên hiển thị của từng ống (cho tiêu đề bộ câu hỏi) */
  Q.tubeTitle = function (tube) { return 'Ống ' + tube.id + ': ' + tube.metalId + ' + ' + A(tube.acidId).short; };
export const questions: any = Q
