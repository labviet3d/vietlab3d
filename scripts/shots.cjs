// Chụp ảnh giao diện bằng Chromium headless qua DevTools Protocol (không cần thư viện ngoài; cần Node ≥ 22 có WebSocket).
//   node scripts/shots.cjs <url> <thư-mục-ra> <tiền-tố> [js-chạy-trong-trang]
// Chụp 3 độ rộng (390/768/1280) × 2 theme (sáng/tối) → <ra>/<tiền-tố>-<rộng>-<theme>.jpg. js (tùy chọn) chạy sau khi trang tải, trước khi chụp.
// MAX_H=<px>: chỉ chụp phần đầu trang (trang Thư viện dài hàng chục nghìn px). Biến PROBE (JS): in kết quả mỗi lần chụp (để gỡ lỗi bố cục). Chromium: CHROME hoặc ~/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome (kiểm lại phiên bản trước khi chụp).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [url, out, prefix, script = ''] = process.argv.slice(2);
if (!url || !out || !prefix) { console.error('Dùng: node scripts/shots.cjs <url> <thư-mục-ra> <tiền-tố> [js]'); process.exit(2); }
const chrome = process.env.CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9300 + Math.floor(Math.random() * 500), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); ws = l.find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!ws) await sleep(250); }
    if (!ws) throw new Error('Không kết nối được Chromium');
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pending = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text)); return r.result?.result?.value; };
    for (const theme of ['light', 'dark']) for (const w of (process.env.WIDTHS ? process.env.WIDTHS.split(',').map(Number) : [390, 768, 1280])) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: Number(process.env.VH) || (w < 600 ? 844 : 900), deviceScaleFactor: 1, mobile: w < 600 });
      await send('Page.navigate', { url }); await sleep(1500);
      await ev(`localStorage.setItem('cq-theme','${theme}'); document.documentElement.dataset.theme='${theme}'; true`);
      if (script) { await ev(script); await sleep(1200); }
      if (process.env.PROBE) console.log(`[${w} ${theme}] PROBE =`, JSON.stringify(await ev(process.env.PROBE)));
      const overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
      const maxH = Number(process.env.MAX_H || 0), full = await ev('document.documentElement.scrollHeight');
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70, captureBeyondViewport: true, ...(maxH && full > maxH ? { clip: { x: 0, y: 0, width: w, height: maxH, scale: 1 } } : {}) });
      const file = path.join(out, `${prefix}-${w}-${theme}.jpg`); fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
      console.log(file, `${Math.round(fs.statSync(file).size / 1024)} KB`, overflow > 0 ? `TRÀN NGANG ${overflow}px` : 'không tràn ngang');
    }
    sock.close();
  } finally { proc.kill(); fs.rmSync(prof, { recursive: true, force: true }); }
})().catch((e) => { console.error(e.message); process.exit(1); });
