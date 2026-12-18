// Kiểm offline: service worker cache đủ chunk, tải lại + mở thẻ khi mất mạng. Dùng: node scripts/offline-check.cjs http://127.0.0.1:4173 (bản build, vite preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9900 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'off-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  const bad = [];
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); let step = 'init';
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) }
      else if (d.method === 'Runtime.exceptionThrown') bad.push(`[${step}] exception ${(d.params.exceptionDetails.exception?.description || '').slice(0, 120)}`);
      else if (d.method === 'Network.loadingFailed' && !d.params.canceled) bad.push(`[${step}] net fail ${d.params.errorText}`); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    for (const d of ['Runtime', 'Network', 'Page']) await send(d + '.enable');
    const W = `const wait=(ms)=>new Promise(r=>setTimeout(r,ms));`;
    await send('Page.navigate', { url: base + '/' }); await sleep(2500);
    // chờ SW kích hoạt + cache đầy
    step = 'sw'; console.log('SW:', await ev(`(async()=>{${W}for(let i=0;i<20;i++){const r=await navigator.serviceWorker.getRegistration();if(r&&r.active)break;await wait(500)}const keys=await caches.keys();const out={};for(const k of keys){out[k]=(await (await caches.open(k)).keys()).length}return JSON.stringify({active:!!(await navigator.serviceWorker.getRegistration())?.active,caches:out})})()`));
    const cached = await ev(`(async()=>{const c=await caches.open((await caches.keys())[0]);return (await c.keys()).map(r=>new URL(r.url).pathname.replace('/assets/','')).join(' ')})()`);
    console.log('đã cache:', cached.split(' ').filter((x) => /\.js$/.test(x)).join(', '));
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    step = 'offline-reload'; await send('Page.navigate', { url: base + '/' }); await sleep(3000);
    console.log('offline: Lộ trình hiện:', await ev(`document.querySelector('h2')?.textContent + ' / ' + (document.body.innerText.match(/\\d+ trên \\d+/)?.[0] ?? 'thiếu số')`));
    await ev(`(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Thư viện'))?.click();await wait(800)})()`);
    console.log('offline: tải lại trang:', await ev(`document.querySelectorAll('main section ul > li > button').length + ' thẻ'`));
    step = 'offline-flow'; await ev(`(async()=>{${W}document.querySelector('main section ul > li > button').click();await wait(800);document.querySelector('input[name=predict]')?.click();await wait(100);[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Khóa dự đoán'))?.click();await wait(300);[...document.querySelectorAll('button')].find(b=>b.textContent.includes('2. Quan sát'))?.click();await wait(2500)})()`);
    console.log('offline: Quan sát có cảnh 2D:', await ev(`!!document.querySelector('.xstage__view svg')`), '| Lượng chất:', await ev(`!!document.querySelector('.quantity-panel')`), '| loading kẹt:', await ev(`document.querySelector('.xstage__loading')?.textContent||'không'`));
    console.log('offline: tài liệu (docs) tải được:', await ev(`(async()=>{${W}[...document.querySelectorAll('button')].find(b=>b.textContent.includes('3. Giải thích'))?.click();await wait(1500);return document.body.innerText.includes('Đang tải')?'kẹt Đang tải':'ổn'})()`));
    step = 'offline-bench'; await send('Page.navigate', { url: base + '/' }); await sleep(2000);
    console.log('offline: chat tầng 1 chunk:', await ev(`(async()=>{${W}document.querySelector('.chat-toggle')?.click();await wait(500);const t=document.querySelector('.chat textarea');return !!t})()`));
    sock.close();
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
  console.log('lỗi:', [...new Set(bad)].join(' | ') || 'không');
})().catch((e) => { console.error(e.message); process.exit(1) });
