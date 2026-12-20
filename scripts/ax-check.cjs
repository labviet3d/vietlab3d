// Cây accessibility của Chrome (CDP Accessibility.getFullAXTree) cho sân khấu: node scripts/ax-check.cjs <url> <mã,mã…> [W×H]; env MODE=3d, FX=0 (Giảm hiệu ứng). In tên/vai trò của các phần tử chính; thoát 1 nếu thiếu.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, codes, size = '1280x720'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9700 + Math.floor(Math.random() * 200), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ax-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let bad = 0;
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const [w, h] = size.split('x').map(Number);
    await send('Accessibility.enable');
    for (const code of codes.split(',')) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: `${base}/?3d=1&open=${code}` }); await sleep(1500);
      await ev(`localStorage.setItem('cq-3d','2d');localStorage.setItem('cq-fx','${process.env.FX ?? '2'}');(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900)})()`); await sleep(1400);
      if (process.env.MODE === '3d') { await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3000) }
      await ev(`document.querySelector('.xobserve button')?.click?.call&&0`);
      const { nodes } = (await send('Accessibility.getFullAXTree')).result;
      const find = (pred) => nodes.filter((n) => !n.ignored && pred(n));
      const name = (n) => n.name?.value ?? '', role = (n) => n.role?.value;
      const hasName = (re) => find((n) => re.test(name(n)));
      const rep = {
        'Số liệu hiện tại': hasName(/Số liệu hiện tại/).map((n) => role(n)),
        'dải cảnh báo (note)': find((n) => /CHỈ MÔ PHỎNG/.test(name(n)) || /CHỈ MÔ PHỎNG/.test(JSON.stringify(n.description ?? ''))).slice(0, 1).map((n) => role(n)),
        'nút Xem 2D': find((n) => role(n) === 'button' && /Xem 2D/.test(name(n))).length,
        'nút Xem 3D': find((n) => role(n) === 'button' && /Xem 3D/.test(name(n))).length,
        'nút Đặt lại góc nhìn': find((n) => role(n) === 'button' && /Đặt lại góc nhìn/.test(name(n))).length,
        'Đang xảy ra (live)': find((n) => /Đang xảy ra/.test(name(n))).length,
        'nút không tên': find((n) => ['button', 'slider', 'textbox', 'radio', 'tab'].includes(role(n)) && !name(n).trim()).length,
        'hộp phương trình': hasName(/Phương trình phản ứng/).length,
      };
      const live = await ev(`[...document.querySelectorAll('[aria-live]')].map(e=>e.getAttribute('aria-live')+':'+(e.textContent||'').slice(0,30)).join(' | ')`);
      const warnDom = await ev(`(()=>{const e=document.querySelector('[data-warn]');return e?e.getAttribute('role')+':'+e.textContent.slice(0,20):null})()`);
      const need = size && (process.env.MODE === '3d'); if (rep['nút không tên']) bad++;
      console.log(`${code}\t${process.env.MODE || '2d'}\tFX=${process.env.FX ?? '2'}\t${JSON.stringify(rep)}\tlive=[${live}]\twarn=${warnDom}`);
    }
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
  process.exit(bad ? 1 : 0);
})();
