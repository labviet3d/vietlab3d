// Thanh Trước/Tiếp dính đáy trên điện thoại: có thấy được không và có che cảnh/nhãn/chip không? node scripts/nav-check.cjs <url> <mã,mã…> [WxH,…] — env MODE=3d để đo ở 3D (?3d=1, swiftshader).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, codes, sizes = '390x844,390x720'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9700 + Math.floor(Math.random() * 200), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'nv-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const M = `(()=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},I=(a,b)=>a&&b?Math.round(Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]))):0;
      const nav=document.querySelector('nav[aria-label="Chuyển bước"]'),mn=document.querySelector('nav[aria-label="Điều hướng chính"]'),sec=document.querySelector('.xobserve');
      const n=R(nav),targets={cảnh:R(sec.querySelector('.sc2box,canvas')),nhãn:R(sec.querySelector('.sc2cap,.sc3cap')),hud:R(sec.querySelector('dl[aria-label="Số liệu hiện tại"]')),chip:R(sec.querySelector('[data-eq-chip].block')),nútcảnh:R([...sec.querySelectorAll('button')].find(b=>/Bắt đầu|Tạm dừng|Tiếp tục/.test(b.textContent)))};
      const out={navTop:n&&Math.round(n[1]),navBottom:n&&Math.round(n[3]),mainNavTop:Math.round(mn.getBoundingClientRect().top),vh:innerHeight,navVisible:!!n&&n[3]<=innerHeight&&n[1]>=0,gapToMainNav:n&&Math.round(mn.getBoundingClientRect().top-n[3])};
      for(const k in targets)out['che_'+k]=I(n,targets[k]);out.che_navchinh=I(n,R(mn));return out})()`;
    let bad = 0, nn = 0;
    for (const sz of sizes.split(',')) for (const code of codes.split(',')) {
      const [w, h] = sz.split('x').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await send('Page.navigate', { url: `${base}/?3d=1&open=${code}` }); await sleep(1500);
      await ev(`localStorage.setItem('cq-3d','${process.env.MODE === '3d' ? '3d' : '2d'}');(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900)})()`); await sleep(1500);
      if (process.env.MODE === '3d') { await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3000) }
      for (const sy of [0, 300]) {
        await ev(`scrollTo(0,${sy})`); await sleep(500);
        const r = await ev(M); nn++;
        const covered = r && Object.entries(r).filter(([k, v]) => k.startsWith('che_') && k !== 'che_navchinh' && v > 0);
        const ok = r && r.navVisible && !covered.length && r.che_navchinh === 0; if (!ok) bad++;
        console.log(`${sz}\t${code}\tcuộn ${sy}\t${JSON.stringify(r)}\t${ok ? 'đạt' : 'LỖI'}`);
      }
    }
    console.log(`TỔNG ${nn} lượt, ${bad} lỗi`);
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
