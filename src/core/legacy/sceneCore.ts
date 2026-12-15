// SINH TỰ ĐỘNG bởi scripts/port-legacy.py từ legacy/js/scene.js (dong 10-42). Không sửa tay.
// shortcut: chuyển nguyên văn (ts-nocheck), logic khớp legacy bằng test vàng; gõ kiểu dần ở sprint sau.
// @ts-nocheck
/* eslint-disable */
const CL: any = {}
  var W = 760, H = 340, BENCH = 292, BASE = 250;
  var CKEYS = { ac: 1, cc: 1, lq: 1, l2: 1, gc: 1, sc: 1, pc: 1, tc: 1, bc: 1, smc: 1, flc: 1, glc: 1, b1c: 1, b2c: 1 };
  var CAT = { sk: 1, sp: 1, flp: 1 };
  function QL() { return CL.gfx ? CL.gfx.q() : 1; }                  // mức đồ họa 0 thấp · 1 vừa · 2 cao
  /* đặc điểm bọt theo loại khí: n số lượng, r cỡ, v tốc độ nổi, w độ lắc, grow độ phình khi nổi lên */
  var GASP = { H2: { n: 1.4, r: .6, v: 1.5, w: 1.4, grow: .12 }, CO2: { n: .9, r: 1.15, v: .8, w: .45, grow: .3 }, O2: { n: .7, r: .8, v: .9, w: .8, grow: .15 }, Cl2: { n: .8, r: .85, v: .8, w: .7, grow: .2 }, NH3: { n: 1.1, r: .7, v: 1.1, w: 1, grow: .2 }, SO2: { n: .9, r: .9, v: .9, w: .8, grow: .2 }, NO2: { n: .9, r: 1, v: .9, w: .8, grow: .2 }, NO: { n: .8, r: .9, v: 1, w: .8, grow: .2 }, H2S: { n: .8, r: .8, v: .9, w: .8, grow: .2 }, N2: { n: .7, r: .8, v: .9, w: .8, grow: .15 } };
  var DEF = { lq: null, lv: .35, l2: null, l2v: 0, gc: '#ffffff', ga: 0, gz: 0, sk: null, sc: '#999999', sa: 0, sp: 'bottom', pc: '#cccccc', pa: 0, tc: '#cccccc', ta: 0, bb: 0, bc: '#ffffff',
    sm: 0, smc: '#ffffff', fl: 0, flc: '#ffd23a', flp: 'sol', gl: 0, glc: '#ff5a2a', ht: 0, st: 0, lamp: 0, spk: 0, fs: 0, et: 0, mir: 0, e: 0, b1: 0, b1c: '#ffffff', b2: 0, b2c: '#ffffff', mb: 0, d1: 0, d2: 0, d3: 0, el: 0, bu: 0, tp: 0, ck: 0, cc: '#b5651d', vo: 0, ac: null };

  function hex(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return [255, 255, 255]; var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function rgb(a, al) { return 'rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + (al == null ? 1 : al) + ')'; }
  function mixc(a, b, k) { if (!a) return b; if (!b) return a; var x = hex(a), y = hex(b), o = [0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * k; }); return '#' + o.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function lum(c) { var x = hex(c); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; }
  /* màu quá nhạt (gần trắng) thì pha chút xanh xám để vẫn nhìn thấy trên nền sáng */
  function vis(c, k) { return c && lum(c) > .86 ? mixc(c, '#9fb8cc', k == null ? .32 : k) : c; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* Trộn hai trạng thái (số: nội suy; màu: trộn; loại: chọn theo k) */
  function blend(a, b, k) {
    var o = {};
    Object.keys(DEF).forEach(function (key) {
      var x = a[key], y = b[key];
      if (CKEYS[key]) o[key] = (x && y) ? mixc(x, y, k) : (x || y);
      else if (CAT[key]) o[key] = k < .5 ? x : y;
      else o[key] = lerp(x, y, k);
    });
    // chất lỏng không có màu thì không có thể tích
    var la = a.lq ? a.lv : 0, lb = b.lq ? b.lv : 0; o.lv = lerp(la, lb, k); if (!o.lq) o.lv = 0;
    return o;
  }
  function norm(s) { var o = {}; Object.keys(DEF).forEach(function (k) { o[k] = s[k] !== undefined ? s[k] : DEF[k]; }); if (!o.lq) o.lv = 0; return o; }
  function merge(a, p) { var o = {}; Object.keys(DEF).forEach(function (k) { o[k] = a[k]; }); Object.keys(p || {}).forEach(function (k) { o[k] = p[k]; }); return o; }
export const SC = { norm, merge, blend, DEF }
