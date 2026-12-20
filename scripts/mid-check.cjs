// Dải 640–1199 px, 2D và 3D: tràn ngang, nút/chip/HUD/nhãn đè cảnh, chữ bị cắt, Trước/Tiếp. node scripts/mid-check.cjs <url> <mã,mã…> [WxH,…] (mặc định 800x600,1024x768,1100x720)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, codes, sizes = '800x600,1024x768,1100x720'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9400 + Math.floor(Math.random() * 300), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'md-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const M = `(()=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},I=(a,b)=>a&&b?Math.round(Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]))):0,vis=e=>e&&e.offsetWidth>0&&e.offsetHeight>0&&getComputedStyle(e).visibility!=='hidden';
      const sec=document.querySelector('.xobserve'),sc=R(sec.querySelector('canvas')||sec.querySelector('.sc2box svg'));
      const frame=R(sec.querySelector('.rounded-3xl')),btns=[...sec.querySelectorAll('button')].filter(b=>/Bắt đầu|Tạm dừng|Tiếp tục|Làm lại|Xem 2D|Xem 3D|Đặt lại góc nhìn/.test(b.getAttribute('aria-label')||b.textContent)&&vis(b)).map(R);
      const chips=[...sec.querySelectorAll('[data-eq-chip]')].filter(vis).map(R),hud=sec.querySelector('dl[aria-label="Số liệu hiện tại"]'),hr=hud&&vis(hud)?R(hud):null,warn=sec.querySelector('[data-warn]'),wr=warn&&vis(warn)?R(warn):null;
      const nav=document.querySelector('nav[aria-label="Chuyển bước"]'),nr=R(nav);
      const clipped=[...sec.querySelectorAll('p,span,dt,dd,button,h3')].filter(e=>vis(e)&&e.clientWidth>2&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='visible'&&getComputedStyle(e).textOverflow!=='ellipsis').length;
      const out=r=>r&&frame&&(r[0]<frame[0]-1||r[2]>frame[2]+1);
      return {over:document.documentElement.scrollWidth-innerWidth,btnScene:btns.reduce((a,b)=>a+I(b,sc),0),dbg:JSON.stringify({chips:chips.map(r=>r.map(Math.round)),sc:sc&&sc.map(Math.round)}),chipScene:chips.reduce((a,b)=>a+I(b,sc),0),hudScene:I(hr,sc),warnScene:I(wr,sc),chipHud:hr?chips.reduce((a,b)=>a+I(b,hr),0):0,btnBtn:btns.reduce((a,b,i)=>a+btns.slice(i+1).reduce((c,d)=>c+I(b,d),0),0),outFrame:[...chips,hr,wr,...btns].filter(out).length,outWho:[...chips.map(r=>['chip',r]),['hud',hr],['warn',wr],...btns.map(r=>['btn',r])].filter(x=>x[1]&&out(x[1])).map(x=>x[0]+JSON.stringify(x[1].map(Math.round))).join(';')+' frame'+JSON.stringify((frame||[]).map(Math.round)),clipped,navTop:nr&&Math.round(nr[1]),navBottom:nr&&Math.round(nr[3]),vh:innerHeight,navVisible:!!nr&&nr[3]<=innerHeight+1,sceneH:sc&&Math.round(sc[3]-sc[1]),sceneW:sc&&Math.round(sc[2]-sc[0])}})()`;
    let bad = 0, n = 0;
    for (const sz of sizes.split(',')) for (const code of codes.split(',')) for (const mode of ['2d', '3d']) {
      const [w, h] = sz.split('x').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      let r; for (let t = 0; t < 3 && !r; t++) {
        await send('Page.navigate', { url: `${base}/?3d=1&open=${code}` }); await sleep(1400);
        await ev(`localStorage.setItem('cq-3d','2d');localStorage.setItem('cq-theme','${process.env.THEME || 'light'}');document.documentElement.dataset.theme='${process.env.THEME || 'light'}';(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900)})()`); await sleep(1400);
        if (mode === '3d') { await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3000) }
        r = await ev(M);
      }
      n++; if (!r) { bad++; console.log(sz, code, mode, 'ev lỗi'); continue }
      const ok = r.over <= 0 && r.btnScene === 0 && r.chipScene === 0 && r.hudScene === 0 && r.warnScene === 0 && r.chipHud === 0 && r.btnBtn === 0 && r.outFrame === 0 && r.clipped === 0; if (!ok) bad++;
      console.log(`${sz}\t${code}\t${mode}\t${JSON.stringify(r)}\t${ok ? 'đạt' : 'LỖI'}`);
    }
    console.log(`TỔNG ${n} lượt, ${bad} lỗi`);
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
