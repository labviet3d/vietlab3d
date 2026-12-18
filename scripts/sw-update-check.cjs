// Kiểm cập nhật service worker: phục vụ bản A rồi bản B (cùng nguồn gốc/cổng), kiểm cache cũ bị thay, tắt mạng vẫn chạy bản B.
// Dùng: node scripts/sw-update-check.cjs <thư mục build A> <thư mục build B>   (tạo bằng: vite build --outDir ...)
const http = require('http'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [A, B] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const serve = (dir, port) => new Promise((res) => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(dir, u === '/' ? 'index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, 'index.html'); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(port, '127.0.0.1', () => res(s)) });
const PORT = 4300 + Math.floor(Math.random() * 60), DBG = 9700 + Math.floor(Math.random() * 60), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'swu-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${DBG}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let fails = 0; const say = (ok, m) => { if (!ok) fails++; console.log((ok ? 'đạt  ' : 'LỖI  ') + m) };
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${DBG}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Page.enable'); await send('Network.enable');
    const entry = (d) => fs.readFileSync(path.join(d, 'index.html'), 'utf8').match(/assets\/(index-[^"]+\.js)/)[1];
    const eA = entry(A), eB = entry(B); say(eA !== eB, `hai bản build khác nhau (A ${eA}, B ${eB})`);
    let s = await serve(A, PORT);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` }); await sleep(4000);
    const keysA = await ev(`caches.keys().then(k=>k.join(','))`); say(keysA.includes(eA.replace('.js', '')) || /vl3d-/.test(keysA), `bản A: cache ${keysA}`);
    s.close(); await sleep(300); s = await serve(B, PORT);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` }); await sleep(5000);
    const keysB = (await ev(`caches.keys().then(k=>k.join(','))`)); const n = keysB.split(',').filter(Boolean).length;
    say(n === 1 && keysB.includes(eB), `bản B tải lần đầu sau khi A có cache: chỉ còn 1 cache mới (${keysB})`);
    const ctl = await ev(`navigator.serviceWorker.getRegistration().then(r=>r&&r.active&&r.active.scriptURL)`); say(String(ctl).includes(eB), `service worker đang chạy là bản B (${ctl})`);
    s.close(); await sleep(300);
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` }); await sleep(3500);
    say((await ev(`document.querySelector('h1')?.textContent`)) === 'ChemQuest 3D', 'tắt mạng, tải lại: ứng dụng bản B vẫn chạy');
    say(await ev(`[...document.scripts].some(s=>s.src.includes('${eB}'))`), 'trang offline dùng đúng tệp entry của bản B');
    console.log(fails ? `sw-update-check: ${fails} LỖI` : 'sw-update-check: đạt'); process.exitCode = fails ? 1 : 0;
  } finally { proc.kill() }
})();
