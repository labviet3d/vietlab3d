// Quét chip lượng chất (HUD) của sân khấu Quan sát: chữ bị cắt/tràn, ra ngoài hộp cảnh, đè dải nhãn .sc2cap hoặc cụm nút. Dùng: node scripts/hud-scan.cjs http://127.0.0.1:4173 "1280x720,1440x900,390x844"
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2], sizes = (process.argv[3] || '1280x720,1440x900,390x844').split(',').map((s) => s.split('x').map(Number));
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9300 + Math.floor(Math.random() * 90), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-'));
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
    const probe = `(()=>{const hud=document.querySelector('.xobserve dl[aria-label]');if(!hud)return null;const R=e=>e.getBoundingClientRect();const h=R(hud);const issues=[];
      for(const e of hud.querySelectorAll('dt,dd,div')){if(e.scrollWidth>e.clientWidth+1)issues.push('cắt:'+e.textContent.slice(0,14));const cs=getComputedStyle(e);if(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth)issues.push('…')}
      if(hud.scrollWidth>hud.clientWidth+1)issues.push('hud tràn');
      const box=hud.closest('.relative')||hud.parentElement;const b=R(box);if(h.left<b.left-1||h.right>b.right+1||h.top<b.top-1||h.bottom>b.bottom+1)issues.push('ngoài hộp');
      const ov=(a,c)=>!(a.right<=c.left||a.left>=c.right||a.bottom<=c.top||a.top>=c.bottom);
      const cap=document.querySelector('.xobserve .sc2cap');if(cap&&ov(h,R(cap)))issues.push('đè dải nhãn');
      const ctl=[...document.querySelectorAll('.xobserve button')].find(x=>x.textContent==='Bắt đầu');const cc=ctl&&ctl.parentElement;if(cc&&innerWidth>=1200&&ov(h,R(cc)))issues.push('đè cụm nút');
      const fs=Math.min(...[...hud.querySelectorAll('dt,dd')].map(e=>parseFloat(getComputedStyle(e).fontSize)));if(fs<14)issues.push('chữ '+fs+'px');
      return {n:hud.querySelectorAll('dt').length,rows:new Set([...hud.children].map(c=>Math.round(R(c).top))).size,issues}})()`;
    for (const [w, h] of sizes) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      let withHud = 0, bad = [], two = 0;
      for (const c of list) {
        await send('Page.navigate', { url: `${base}/?open=${c}` }); await sleep(1000);
        const r = await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(60);document.querySelector('form button[type=submit]')?.click();await w(1300);return JSON.stringify(${probe})})()`);
        const o = JSON.parse(r); if (!o) continue; withHud++; if (o.rows > 1) two++; if (o.issues.length) { bad.push(c); console.log(`LỖI ${c} ${w}x${h}: ${o.issues.join(', ')}`) }
      }
      console.log(`${w}x${h}: ${list.length} thẻ, ${withHud} thẻ có HUD, ${two} xếp nhiều hàng, ${bad.length} thẻ lỗi`);
    }
  } finally { proc.kill() }
})();
