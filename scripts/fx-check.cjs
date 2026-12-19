// Kiểm "Giảm hiệu ứng": công tắc + lưu localStorage + data-fx; lời khuyên theo mạng/máy (giả lập navigator.connection), không hiện khi đã chọn tay; vùng "Đang xảy ra" aria-live.
// Dùng: node scripts/fx-check.cjs http://127.0.0.1:4173 (sau vite build + preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9800 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'fx-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let fails = 0; const say = (ok, m) => { if (!ok) fails++; console.log((ok ? 'đạt  ' : 'LỖI  ') + m) };
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const W = `const w=ms=>new Promise(r=>setTimeout(r,ms));`;
    await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    const load = async (conn, reducedMedia) => {
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reducedMedia ? 'reduce' : 'no-preference' }] });
      await send('Page.navigate', { url: base + '/?3d=1' }); await sleep(300);
    };
    const setup = async (conn) => { // chạy trước mọi script trang
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: String(setup.last || 0) }).catch(() => {});
      const r = await send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(navigator,'connection',{configurable:true,get:()=>(${JSON.stringify(conn)})})` }); setup.last = r.result.identifier;
    };
    const state = `(()=>({fx:document.documentElement.dataset.fx,ls:localStorage.getItem('cq-fx'),advice:!![...document.querySelectorAll('[role=status]')].find(e=>e.textContent.includes('Giảm hiệu ứng?')),btn:[...document.querySelectorAll('header button')].find(b=>b.textContent.includes('Giảm hiệu ứng'))?.getAttribute('aria-pressed')}))()`;
    const fresh = async (conn, reduced) => { await send('Page.navigate', { url: base + '/?3d=1' }); await sleep(200); await ev('localStorage.clear();sessionStorage.clear();true'); await setup(conn); await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] }); await send('Page.navigate', { url: base + '/?3d=1' }); await sleep(1500); return ev(state) };
    let s = await fresh({ effectiveType: '4g', saveData: false }, false);
    say(s.fx === '2' && s.btn === 'false' && !s.advice, `mạng 4g, không giảm chuyển động: data-fx=${s.fx}, nút aria-pressed=${s.btn}, không có lời khuyên`);
    await ev(`[...document.querySelectorAll('header button')].find(b=>b.textContent.includes('Giảm hiệu ứng')).click()`); await sleep(300); s = await ev(state);
    say(s.fx === '0' && s.ls === '0' && s.btn === 'true', `bấm công tắc: data-fx=${s.fx}, localStorage=${s.ls}, aria-pressed=${s.btn}`);
    await send('Page.navigate', { url: base + '/?3d=1' }); await sleep(1200); s = await ev(state); say(s.fx === '0', `tải lại vẫn nhớ: data-fx=${s.fx}`);
    s = await fresh({ effectiveType: '4g', saveData: false }, true); say(s.fx === '0' && s.ls === null, `prefers-reduced-motion: tự mức 0 (data-fx=${s.fx}), chưa ghi localStorage (chưa chọn tay)`);
    s = await fresh({ effectiveType: '3g', saveData: false }, false); say(s.advice && s.fx === '2', `mạng 3g: có lời khuyên, KHÔNG tự đổi (data-fx=${s.fx})`);
    await ev(`[...document.querySelectorAll('[role=status] button')].find(b=>b.textContent==='Để sau').click()`); await sleep(300); s = await ev(state); say(!s.advice && s.fx === '2' && s.ls === null, 'bấm "Để sau": lời khuyên ẩn, không đổi gì, không ghi lựa chọn');
    await send('Page.navigate', { url: base + '/?3d=1' }); await sleep(1200); s = await ev(state); say(!s.advice, 'tải lại trong cùng phiên: vẫn ẩn (sessionStorage)');
    s = await fresh({ effectiveType: '4g', saveData: true }, false); say(s.advice, 'saveData: có lời khuyên');
    await ev(`[...document.querySelectorAll('[role=status] button')].find(b=>b.textContent==='Bật').click()`); await sleep(300); s = await ev(state); say(!s.advice && s.fx === '0' && s.ls === '0', `bấm "Bật": data-fx=${s.fx}, lưu ${s.ls}, lời khuyên ẩn`);
    s = await fresh({ effectiveType: '3g', saveData: true }, false);
    await ev(`[...document.querySelectorAll('header button')].find(b=>b.textContent.includes('Giảm hiệu ứng')).click()`); await sleep(100); await ev(`[...document.querySelectorAll('header button')].find(b=>b.textContent.includes('Giảm hiệu ứng')).click()`); await sleep(300); s = await ev(state);
    say(!s.advice && s.fx === '2' && s.ls === '2', `đã chọn tay (bật rồi tắt) thì không nhắc lại dù mạng chậm: advice=${s.advice}, data-fx=${s.fx}`);
    // vùng aria-live "Đang xảy ra": giả lập cảnh gọi onPhaseText bằng cách kiểm phần tử xuất hiện khi cảnh cấp chữ
    s = await fresh({ effectiveType: '4g' }, false);
    await send('Page.navigate', { url: base + '/?open=DH10-014&3d=1' }); await sleep(1500);
    await ev(`(async()=>{${W}document.querySelector('input[name=predict]').click();await w(80);document.querySelector('form button[type=submit]').click();await w(1500)})()`);
    const live = await ev(`(()=>{const p=[...document.querySelectorAll('.xobserve p[aria-live=polite]')].find(e=>e.textContent.includes('Đang xảy ra'));return p?p.textContent:null})()`);
    console.log(live ? `thông tin: vùng 'Đang xảy ra' đang hiện: "${live}"` : "thông tin: chưa có cảnh nào cấp onPhaseText (vùng 'Đang xảy ra' ẩn); chờ coder-2 gọi prop");
    console.log(fails ? `fx-check: ${fails} LỖI` : 'fx-check: đạt'); process.exitCode = fails ? 1 : 0;
  } finally { proc.kill() }
})();
