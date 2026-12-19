// Kiểm tra bản in phiếu học tập: giả lập media print, chỉ còn phiếu hiển thị. Dùng: node scripts/print-check.cjs http://127.0.0.1:4173 (sau vite build + preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9950 + Math.floor(Math.random() * 40), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: base + '/?open=DH10-014' }); await sleep(2000);
    await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]').click();await w(80);document.querySelector('form button[type=submit]').click();await w(900);[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Vận dụng')).click();await w(600)})()`);
    const screen = await ev(`getComputedStyle(document.querySelector('.worksheet')).display`);
    await send('Emulation.setEmulatedMedia', { media: 'print' }); await sleep(300);
    const r = await ev(`(()=>{const ws=document.querySelector('.worksheet');const vis=[...document.querySelectorAll('.v3 header,.v3 nav,.chat,.no-print,.exp > :not(.worksheet)')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.tagName+'.'+String(e.className).slice(0,25));return JSON.stringify({ws:getComputedStyle(ws).display,text:ws.innerText.length,visibleOther:vis.slice(0,6)})})()`);
    console.log(`màn hình: .worksheet display=${screen}`); console.log('in:', r);
    const ok = screen === 'none' && JSON.parse(r).ws === 'block' && JSON.parse(r).visibleOther.length === 0 && JSON.parse(r).text > 200;
    console.log(ok ? 'print-check: đạt' : 'print-check: LỖI'); process.exitCode = ok ? 0 : 1;
  } finally { proc.kill() }
})();
