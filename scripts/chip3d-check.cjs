// Chip phương trình / hàng chip số liệu có đè canvas 3D không? node scripts/chip3d-check.cjs <url> <thư-mục-ảnh> <mã,mã,…> [rộng,…]. Cần vite build + preview; 3D bằng swiftshader (?3d=1). In: giao (px²) chip∩canvas, HUD∩canvas, nút∩canvas.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, out, codes, ws = '1280,1000,390'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9500 + Math.floor(Math.random() * 300), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'c3-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => { const x = (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result; if (x?.exceptionDetails && process.env.DEBUG) console.log('EXC', JSON.stringify(x.exceptionDetails).slice(0, 300)); return x?.result?.value };
    const M = `(()=>{const sec=document.querySelector('.xobserve'),cv=sec.querySelector('canvas');if(!cv)return {err:'không có canvas'};
      const R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};const I=(a,b)=>Math.round(Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])));
      const c=R(cv),vis=e=>e&&e.offsetWidth>0&&e.offsetHeight>0;
      const chips=[...sec.querySelectorAll('[data-eq-chip]')].filter(vis),hud=sec.querySelector('dl[aria-label="Số liệu hiện tại"]'),btn=[...sec.querySelectorAll('button')].filter(b=>/Bắt đầu|Tạm dừng|Tiếp tục|Làm lại|Xem 2D|Xem 3D/.test(b.getAttribute('aria-label')||b.textContent)&&vis(b));
      const fr=R(cv.closest('.rounded-3xl')),labs=[...sec.querySelectorAll('.sc3cap p,.sc3chip')].filter(vis).map(R),hudR=hud&&vis(hud)?R(hud):null,btnR=btn.map(R),chR=chips.map(R);
      const labBtn=labs.reduce((a,l)=>a+btnR.reduce((b,x)=>b+I(l,x),0),0),labHud=hudR?labs.reduce((a,l)=>a+I(l,hudR),0):0,labChip=labs.reduce((a,l)=>a+chR.reduce((b,x)=>b+I(l,x),0),0),labOut=labs.filter(l=>l[0]<fr[0]-1||l[2]>fr[2]+1||l[1]<fr[1]-1||l[3]>fr[3]+1).length;
      const wEl=sec.querySelector('[data-warn]'),wr=wEl&&vis(wEl)&&getComputedStyle(wEl).visibility!=='hidden'?R(wEl):null,warn=wr?{canvas:I(wr,c),chip:chips.reduce((a,e)=>a+I(wr,R(e)),0),btn:btnR.reduce((a,x)=>a+I(wr,x),0),hud:hudR?I(wr,hudR):0,out:(wr[0]<fr[0]-1||wr[2]>fr[2]+1||wr[1]<fr[1]-1||wr[3]>fr[3]+1)?1:0,fs:parseFloat(getComputedStyle(wEl).fontSize),lines:Math.round(wEl.offsetHeight/parseFloat(getComputedStyle(wEl).lineHeight))}:null;
      return {chipHud:hudR?chR.reduce((a,x)=>a+I(x,hudR),0):0,warn,nLab:labs.length,labBtn,labHud,labChip,labOut,canvas:c.map(Math.round),chip:chips.reduce((a,e)=>a+I(R(e),c),0),nChip:chips.length,hud:hud&&vis(hud)?I(R(hud),c):0,nHud:hud?1:0,btn:btn.reduce((a,e)=>a+I(R(e),c),0),over:document.documentElement.scrollWidth-innerWidth}})()`;
    let bad = 0, n = 0, retried = 0; const sum = {};
    for (const w of ws.split(',').map(Number)) for (const code of codes.split(',')) {
      let r, h2; for (let t = 0; t < 3 && !r; t++) { if (t) { retried++; console.log('thử lại', w, code) } // đo lại cả thẻ tối đa 3 lần: swiftshader đôi khi treo trang (ev trả undefined)
      if (process.env.REDUCED) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 800, deviceScaleFactor: 1, mobile: w < 600 });
      await send('Page.navigate', { url: `${base}/?3d=1&open=${code}` }); await sleep(1500);
      await ev(`localStorage.setItem('cq-3d','2d');${process.env.FX ? `localStorage.setItem('cq-fx','${process.env.FX}');` : ''}localStorage.setItem('cq-theme','${process.env.THEME || 'light'}');document.documentElement.dataset.theme='${process.env.THEME || 'light'}';(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900);return 1})()`); await sleep(1300);
      h2 = await ev(`Math.round(document.querySelector('.xobserve .sc2box')?.getBoundingClientRect().height||0)`);
      await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3200);
      await ev(`document.querySelector('.xobserve').scrollIntoView()`); await sleep(300);
        r = await ev(M); if (!r) await sleep(1500) }
      if (!r) { console.log(w, code, 'ev lỗi (không đo được sau 3 lần)'); bad++; n++; continue }
      n++; if (!r.err) { r.h2d = h2; r.ratio = Math.round(100 * (r.canvas[3] - r.canvas[1]) / h2) } sum[w] = (sum[w] || []).concat(r.ratio || 0);
      const ok = !r.err && r.chip === 0 && r.hud === 0 && r.btn === 0 && r.over <= 0 && r.labBtn === 0 && r.labHud === 0 && r.labChip === 0 && r.labOut === 0 && r.chipHud === 0 && (!r.warn || (r.warn.canvas === 0 && r.warn.chip === 0 && r.warn.btn === 0 && r.warn.hud === 0 && r.warn.out === 0 && r.warn.fs >= 14)); if (!ok) bad++;
      console.log(`${w}\t${code}\t${JSON.stringify(r)}\t${ok ? 'đạt' : 'LỖI'}`);
      if (process.env.SHOT && process.env.SHOT.split(',').includes(code)) { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(path.join(out, `${code}-${w}.jpg`), Buffer.from(s.result.data, 'base64')) }
    }
    for (const w in sum) console.log(`tỉ lệ cao canvas 3D / cao hộp 2D @${w}: min ${Math.min(...sum[w])}% TB ${Math.round(sum[w].reduce((a, b) => a + b, 0) / sum[w].length)}%`);
    console.log(`TỔNG ${n} lượt đo, ${bad} lỗi, ${retried} lần đo lại`);
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
