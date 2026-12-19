// Đo hộp cảnh của sân khấu Quan sát cho mọi thẻ ở một cỡ màn hình. Dùng: node scripts/measure-stage.cjs http://127.0.0.1:4173 1280 720 > out.csv (sau vite build + preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, W0, H0] = [process.argv[2], Number(process.argv[3] || 1280), Number(process.argv[4] || 720)];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9900 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ms-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Emulation.setDeviceMetricsOverride', { width: W0, height: H0, deviceScaleFactor: 1, mobile: W0 < 600 });
    await send('Page.navigate', { url: base + '/' }); await sleep(1500);
    const codes = await ev(`(async()=>{const m=await import('/src/ui/library-data.ts').catch(()=>null);return m?m.getLibraryItems().map(i=>i.code):null})()`).catch(() => null);
    // lấy mã thẻ từ Thư viện (nút trong danh sách) khi không import được module nguồn
    await ev(`[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Thư viện'))?.click()`); await sleep(800);
    const list = codes || await ev(`[...document.querySelectorAll('main section ul > li > button')].map(b=>b.textContent.match(/([A-Z]{2}\\d+-[A-Z0-9-]+)/)?.[1]).filter(Boolean)`);
    console.log('mã thẻ,hộp rộng,hộp cao,hình cao,nhãn trong khung,tràn ngang,pill thấp nhất,nav bắt đầu,hộp trên,dải nhãn dưới,dải nhãn bị nav che');
    for (const c of list) {
      await send('Page.navigate', { url: `${base}/?open=${c}` }); await sleep(1100);
      const r = await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(80);document.querySelector('form button[type=submit]')?.click();await w(900);
        const q=s=>document.querySelector(s),R=e=>e&&e.getBoundingClientRect();const box=R(q('.xobserve .sc2box'))||R(q('.xobserve canvas')),svg=R(q('.sc2box svg')),cap=R(q('.sc2cap')),pill=R([...document.querySelectorAll('.xobserve button')].find(b=>b.textContent==='Bắt đầu')),nav=innerWidth<900?R(q('nav[aria-label="Điều hướng chính"]')):R(q('nav[aria-label="Chuyển bước"]'));
        return [Math.round(box?.width||0),Math.round(box?.height||0),Math.round(svg?.height||0),cap&&box?(cap.bottom<=box.bottom+1):'',document.documentElement.scrollWidth-innerWidth>0,Math.round(pill?.bottom||0),Math.round(nav?.top||0),Math.round(box?.top||0),Math.round(cap?.bottom||0),cap&&nav?cap.bottom>nav.top+1:''].join(',')})()`);
      console.log(`${c},${r}`);
    }
  } finally { proc.kill() }
})();
