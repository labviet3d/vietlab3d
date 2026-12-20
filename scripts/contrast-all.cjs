// (Cũng là vòng lặp 'mode-check' 110 thẻ: mở thẻ, bước Quan sát, sáng/tối, kiểm tương phản + tràn ngang + thời gian.)
// Quét tương phản chữ trong DOM (>=4,5:1; chữ lớn >=3:1) ở bước Quan sát của mọi thẻ, theo cỡ màn hình và giao diện sáng/tối.
// Dùng: node scripts/contrast-all.cjs http://127.0.0.1:4173 "390x720,1280x720" > out.txt  (sau vite build + preview). Mất ~vài phút mỗi 100 lượt.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2], sizes = (process.argv[3] || '390x720,1280x720').split(',').map((s) => s.split('x').map(Number));
const probe = fs.readFileSync(path.join(__dirname, 'contrast-probe.js'), 'utf8');
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9400 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ca-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: base + '/' }); await sleep(1500);
    await ev(`[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Thư viện'))?.click()`); await sleep(800);
    const list = await ev(`[...document.querySelectorAll('main section ul > li > button')].map(b=>b.textContent.match(/([A-Z]{2}\\d+-[A-Z0-9-]+)/)?.[1]).filter(Boolean)`);
    const out = { runs: 0, bad: [], over: 0 }, t0 = Date.now();
    for (const [w, h] of sizes) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      for (const theme of ['light', 'dark']) for (const c of list) {
        await send('Page.navigate', { url: `${base}/?open=${c}` }); await sleep(900);
        const r = await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));localStorage.setItem('cq-theme','${theme}');document.documentElement.dataset.theme='${theme}';document.querySelector('input[name=predict]')?.click();await w(60);document.querySelector('form button[type=submit]')?.click();await w(700);return JSON.stringify(${probe})})()`);
        out.runs++; const ov = await ev('document.documentElement.scrollWidth-innerWidth'); if (ov > 0) { out.over++; console.log(`TRÀN NGANG ${c} ${w}x${h} ${theme}: ${ov}px`) } let bad = JSON.parse(r || '[]'); if (typeof bad === 'string') bad = JSON.parse(bad); if (bad.length) { out.bad.push({ c, w, theme, bad: bad.slice(0, 3) }); console.log(`LỖI ${c} ${w}x${h} ${theme}: ${JSON.stringify(bad.slice(0, 3))}`) }
      }
    }
    console.log(`contrast-all: ${out.runs} lượt (thẻ × cỡ × sáng/tối), ${out.bad.length} lượt có lỗi tương phản, ${out.over} lượt tràn ngang, ${Math.round((Date.now() - t0) / 60000)} phút`);
  } finally { proc.kill() }
})();
