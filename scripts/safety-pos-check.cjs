// Kiểm: (1) dải an toàn đứng CÙNG vị trí (y tài liệu, cao, rộng) ở cả 5 bước; (2) nền hộp cảnh cận cảnh đúng gradient của chính cảnh, kể cả sau khi đổi sáng/tối.
// Dùng: node scripts/safety-pos-check.cjs http://127.0.0.1:4173 (sau vite build + preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9600 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let fails = 0; const say = (ok, m) => { if (!ok) fails++; console.log((ok ? 'đạt  ' : 'LỖI  ') + m) };
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const W = `const w=ms=>new Promise(r=>setTimeout(r,ms));`;
    const safety = `(()=>{const e=[...document.querySelectorAll('.exp .kit-safety,.exp .xstage__safe')].find(x=>x.getBoundingClientRect().width>0);if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.top+scrollY),h:Math.round(r.height),w:Math.round(r.width)}})()`;
    for (const [w, h] of [[1280, 720], [390, 720]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      for (const code of ['DH10-014', 'DH11-006', 'HH10-HAL-005']) {
        await send('Page.navigate', { url: `${base}/?open=${code}` }); await sleep(1500);
        const pos = [await (async () => { await ev('scrollTo(0,0)'); return ev(safety) })()];
        await ev(`(async()=>{${W}document.querySelector('input[name=predict]').click();await w(80);document.querySelector('form button[type=submit]').click();await w(1200)})()`);
        for (let s = 1; s < 5; s++) { if (s > 1) await ev(`(async()=>{${W}[...document.querySelectorAll('nav[aria-label="Chuyển bước"] button')].find(b=>b.textContent.includes('Tiếp:')).click();await w(900)})()`); await ev('scrollTo(0,0)'); await sleep(150); pos.push(await ev(safety)) }
        const same = pos.every((p) => p && p.y === pos[0].y && p.h === pos[0].h && p.w === pos[0].w);
        say(same && pos.length === 5, `${code} ${w}px: dải an toàn 5 bước (y,cao,rộng) = ${pos.map((p) => p && `${p.y},${p.h},${p.w}`).join(' | ')}`);
      }
    }
    // nền cận cảnh theo giao diện (kể cả đổi sáng/tối khi đang mở)
    for (const [w, h] of [[1280, 720], [1440, 900]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      for (const first of ['light', 'dark']) {
        await send('Page.navigate', { url: `${base}/?open=DH12-011` }); await sleep(1500);
        await ev(`(async()=>{${W}localStorage.setItem('cq-theme','${first}');document.documentElement.dataset.theme='${first}';document.querySelector('input[name=predict]').click();await w(80);document.querySelector('form button[type=submit]').click();await w(1500)})()`);
        for (const theme of [first, first === 'light' ? 'dark' : 'light']) {
          await ev(`(async()=>{${W}document.documentElement.dataset.theme='${theme}';await w(500)})()`);
          const r = await ev(`(()=>{const box=document.querySelector('.xobserve .sc2box'),svg=box.querySelector('svg');const probe=document.createElement('i');probe.style.color='var(--cb1)';svg.appendChild(probe);const c1=getComputedStyle(probe).color;probe.style.color='var(--cb2)';const c2=getComputedStyle(probe).color;probe.remove();const bg=getComputedStyle(box).backgroundImage;return JSON.stringify({c1,c2,bg:bg.slice(0,110),ok:bg.includes(c1)&&bg.includes(c2)})})()`);
          const o = JSON.parse(r); say(o.ok, `${w}x${h} bắt đầu ${first} → ${theme}: nền hộp ${o.ok ? 'khớp' : 'KHÔNG khớp'} gradient cảnh (${o.c1} → ${o.c2})`);
        }
      }
    }
    console.log(fails ? `safety-pos-check: ${fails} LỖI` : 'safety-pos-check: đạt'); process.exitCode = fails ? 1 : 0;
  } finally { proc.kill() }
})();
