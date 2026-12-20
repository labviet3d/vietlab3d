// Biến môi trường: PLAIN=1 (không ?3d=1), NOGL=1 (tắt WebGL). So hộp 2D và canvas 3D của sân khấu (cùng thẻ): node scripts/mode-check.cjs <url gốc> <thư-mục-ra> <mã thẻ> [rộng,rộng…]. Cần vite build + preview; 3D dùng swiftshader.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, out, code, ws = '1280,1000,390'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9400 + Math.floor(Math.random() * 400), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', ...(process.env.NOGL ? ['--disable-webgl', '--disable-3d-apis'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    sock.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.consoleAPICalled' && /\[3D\]/.test(JSON.stringify(d.params.args))) console.log('console:', d.params.args.map((a) => a.value).join(' ')) });
    await send('Runtime.enable');
    const M = `(()=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
      const sec=document.querySelector('.xobserve'),box=sec.querySelector('.sc2box'),cv=sec.querySelector('canvas');
      const btn=[...sec.querySelectorAll('button')].filter(b=>/Bắt đầu|Tạm dừng|Tiếp tục|Làm lại|Xem 2D|Xem 3D/.test(b.getAttribute('aria-label')||b.textContent));
      const col=btn.map(R).reduce((a,r)=>a?[Math.min(a[0],r[0]),Math.min(a[1],r[1]),Math.max(a[2],r[2]),Math.max(a[3],r[3])]:r,null);
      const host=(box||cv?.closest('div')?.parentElement),svg=sec.querySelector('.sc2box svg');
      return {box:R(box)||R(sec.querySelector('.sc3box')),mode:cv?'3d':'2d',scene:R(svg||cv),canvas:R(cv),wrap:R(cv?.parentElement),btnCol:col,overlapBtn:(R(cv)||R(svg))&&col?(()=>{const a=R(cv)||R(svg);return Math.max(0,Math.min(a[2],col[2])-Math.max(a[0],col[0]))*Math.max(0,Math.min(a[3],col[3])-Math.max(a[1],col[1]))})():null,overflow:document.documentElement.scrollWidth-innerWidth}})()`;
    for (const w of ws.split(',').map(Number)) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 800, deviceScaleFactor: 1, mobile: w < 600 });
      await send('Page.navigate', { url: `${base}/${process.env.PLAIN ? '?' : '?3d=1&'}open=${code}` }); await sleep(1800);
      await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900);return 1})()`);
      for (const mode of ['2D', '3D']) {
        await ev(`document.querySelector('button[aria-label="Xem ${mode}"]')?.click()`); await sleep(mode === '3D' ? 3500 : 1200);
        await ev(`document.querySelector('.xobserve').scrollIntoView()`); await sleep(300);
        console.log(w, mode, JSON.stringify(await ev(M)));
        const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
        fs.writeFileSync(path.join(out, `${code}-${w}-${mode}.jpg`), Buffer.from(s.result.data, 'base64'));
      }
    }
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
