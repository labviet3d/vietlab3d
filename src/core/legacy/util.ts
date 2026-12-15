// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/util.js. Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */



  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var rng = Math.random;

  const U_ = {
    seed: function (s) { rng = mulberry32(s >>> 0); },
    unseed: function () { rng = Math.random; },
    rand: function () { return rng(); },
    randInt: function (a, b) { return a + Math.floor(rng() * (b - a + 1)); },
    pick: function (arr) { return arr[Math.floor(rng() * arr.length)]; },
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
    round: function (x, d) {
      var p = Math.pow(10, d);
      return Math.round((x + Number.EPSILON) * p) / p;
    },
    /* 2.479 -> "2,479"; 0.1 -> "0,1"; 100 -> "100" (dấu phẩy thập phân kiểu Việt Nam) */
    fmt: function (x, d) {
      if (d === undefined) d = 2;
      if (!isFinite(x)) return '—';
      var p = Math.pow(10, d);
      var s = (Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p).toFixed(d);
      if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
      if (s === '-0') s = '0';
      return s.replace('.', ',');
    },
    /* nhận cả "2,479" và "2.479" */
    parseNum: function (s) {
      if (typeof s === 'number') return s;
      s = String(s == null ? '' : s).trim().replace(/\s+/g, '').replace(/,/g, '.');
      if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
      return parseFloat(s);
    },
    /* sai số tương đối rel, và tối thiểu nửa đơn vị chữ số cuối */
    close: function (a, b, rel, dec) {
      if (!isFinite(a) || !isFinite(b)) return false;
      var absTol = dec === undefined ? 0 : 0.5 * Math.pow(10, -dec);
      return Math.abs(a - b) <= Math.max((rel === undefined ? 0.015 : rel) * Math.abs(b), absTol);
    },
    esc: function (s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    },
    /* HTML công thức → văn bản thuần NHƯNG GIỮ chỉ số dưới/trên bằng ký tự Unicode (Al₂(SO₄)₃, Fe³⁺, SO₄²⁻).
       Dùng cho nơi chỉ nhận chữ thuần: <option> của ô chọn, phiếu in, nhãn. Trước đây chỉ xóa thẻ → “Al2(SO4)3” (mất chỉ số). */
    plainText: function (html) {
      var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ' },
          SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', i: 'ⁱ', n: 'ⁿ' };
      function conv(map, inner) { var t = String(inner).replace(/<[^>]*>/g, ''), out = '', i; for (i = 0; i < t.length; i++) { if (!Object.prototype.hasOwnProperty.call(map, t[i])) return t; out += map[t[i]]; } return out; }   /* có ký tự không có dạng Unicode → giữ nguyên chữ thường, không trộn */
      var ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', rarr: '→', larr: '←', harr: '↔', uarr: '↑', darr: '↓', middot: '·', deg: '°', minus: '−', times: '×', plusmn: '±', le: '≤', ge: '≥', ne: '≠', asymp: '≈', Delta: 'Δ', delta: 'δ', alpha: 'α', beta: 'β', lambda: 'λ', micro: 'µ', hellip: '…' };
      return String(html == null ? '' : html)
        .replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, function (_, x) { return conv(SUB, x); })
        .replace(/<sup\b[^>]*>([\s\S]*?)<\/sup>/gi, function (_, x) { return conv(SUP, x); })
        .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
        .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (m, e) { if (e[0] === '#') { var c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : m; } return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : Object.prototype.hasOwnProperty.call(ENT, e.toLowerCase()) ? ENT[e.toLowerCase()] : m; });
    },
    /* tạo phần tử DOM (chỉ dùng trong trình duyệt) */
    h: function (tag, props) {
      var el = document.createElement(tag);
      props = props || {};
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else el.setAttribute(k, v === true ? '' : v);
      });
      for (var i = 2; i < arguments.length; i++) {
        var c = arguments[i];
        if (c === null || c === undefined || c === false) continue;
        if (Array.isArray(c)) c.forEach(function (cc) { if (cc) el.appendChild(typeof cc === 'string' ? document.createTextNode(cc) : cc); });
        else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
      return el;
    }
  };
export const U = U_
export const plainText = U_.plainText
