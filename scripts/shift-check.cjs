// Mức dịch nội dung khi bấm 2D↔3D: node scripts/shift-check.cjs <url> <mã,mã…> [WxH,WxH…]. Đo toạ độ trang (top + scrollY) của dải an toàn, hộp khung, thanh thời gian, cột Hiện tượng, nút Trước/Tiếp; và nút Trước/Tiếp có nằm trong màn hình (3D bật).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, codes, sizes = '1280x720,1000x800,390x844'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9600 + Math.floor(Math.random() * 300), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => { const x = (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result; if (x?.exceptionDetails && process.env.DEBUG) console.log('EXC', JSON.stringify(x.exceptionDetails).slice(0, 300)); return x?.result?.value };
    const M = `(()=>{const sy=scrollY,T=e=>e?Math.round(e.getBoundingClientRect().top+sy):null,B=e=>e?Math.round(e.getBoundingClientRect().bottom):null;
      const sec=document.querySelector('.xobserve'),txt=(sel,re)=>[...document.querySelectorAll(sel)].find(e=>re.test(e.textContent)&&e.children.length<4);
      const nav=document.querySelector('nav[aria-label="Chuyển bước"]'),prev=[...document.querySelectorAll('button')].find(b=>/Bước trước/.test(b.textContent)),next=[...document.querySelectorAll('button')].find(b=>/^Tiếp:/.test(b.textContent.trim()));
      const frame=sec.querySelector('.sc2box, canvas')?.closest('.relative.grid.overflow-hidden')||sec.querySelector('.relative.grid');
      const vis=e=>e&&e.getBoundingClientRect().bottom<=innerHeight&&e.getBoundingClientRect().top>=0;
      return {safety:T(sec.querySelector('.kit-safety')||sec.firstElementChild),frameTop:T(frame),frameH:frame?Math.round(frame.getBoundingClientRect().height):null,time:T(txt('label,div,span',/^Thời gian/)),phen:T(txt('h2,h3,h4',/^Hiện tượng/)),prev:T(prev),next:T(next),nextInView:vis(next),prevInView:vis(prev),docH:document.documentElement.scrollHeight}})()`;
    const rows = []; let worst = 0, retried = 0;
    for (const sz of sizes.split(',')) for (const code of codes.split(',')) {
      const [w, h] = sz.split('x').map(Number);
      let a, b; for (let t = 0; t < 3 && !(a && b); t++) { if (t) { retried++; console.log('thử lại', sz, code) } // đo lại cả thẻ tối đa 3 lần (swiftshader đôi khi treo trang)
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      await send('Page.navigate', { url: `${base}/?3d=1&open=${code}` }); await sleep(1500);
      await ev(`localStorage.setItem('cq-3d','2d');localStorage.setItem('cq-theme','${process.env.THEME || 'light'}');document.documentElement.dataset.theme='${process.env.THEME || 'light'}';(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900);return 1})()`); await sleep(1500);
      await ev('scrollTo(0,0)'); await sleep(300); a = await ev(M);
      await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3200);
      await ev('scrollTo(0,0)'); await sleep(300); b = await ev(M);
      }
      if (!(a && b)) { console.log(sz, code, 'ev lỗi (không đo được sau 3 lần)'); continue }
      const d = Object.fromEntries(['safety', 'frameTop', 'time', 'phen', 'prev', 'next', 'docH'].map((k) => [k, a[k] == null || b[k] == null ? null : b[k] - a[k]]));
      worst = Math.max(worst, ...Object.values(d).filter((v) => v != null).map(Math.abs));
      console.log(`${sz}\t${code}\tdịch(3D−2D) px ${JSON.stringify(d)}\tkhung ${a.frameH}→${b.frameH}\tTrước/Tiếp trong màn hình (2D|3D): ${a.prevInView}/${a.nextInView} | ${b.prevInView}/${b.nextInView}`);
    }
    console.log(`dịch lớn nhất (tuyệt đối): ${worst} px; ${retried} lần đo lại`);
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
