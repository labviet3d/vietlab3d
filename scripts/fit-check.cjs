// Cảnh + dải nhãn có nằm trọn trong màn hình không (mặc định 1280×720)? node scripts/fit-check.cjs <url> <mã,mã…> [WxH]; env MODE=3d, THEME. In: bottom của header, dải an toàn, tiêu đề, stepper, cảnh, dải nhãn, banner FxAdvice (px, toạ độ màn hình, cuộn 0).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [base, codes, size = '1280x720'] = process.argv.slice(2);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9300 + Math.floor(Math.random() * 300), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let wsu; for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!wsu) await sleep(250) }
    const sock = new WebSocket(wsu); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const [w, h] = size.split('x').map(Number);
    const M = `(()=>{const B=e=>e?Math.round(e.getBoundingClientRect().bottom):null,T=e=>e?Math.round(e.getBoundingClientRect().top):null,sec=document.querySelector('.xobserve');
      const cap=sec.querySelector('.sc2cap,.sc3cap'),adv=[...document.querySelectorAll('[role=status],[role=region],div')].find(e=>/đang chậm/.test(e.textContent)&&e.children.length<6&&e.textContent.length<200);
      const hdr=document.querySelector('header'),sf=sec.querySelector('.kit-safety'),h1=document.querySelector('main h1,main h2'),stepper=document.querySelector('[role=tablist][aria-label*="ước"],[role=tablist]:not([aria-label*="Chế"])');
      const box=sec.querySelector('.sc2box,canvas'),hud=sec.querySelector('dl[aria-label="Số liệu hiện tại"]'),phen=[...sec.querySelectorAll('h3')].find(e=>/Hiện tượng/.test(e.textContent)),ph=[...sec.querySelectorAll('p')].find(e=>/Đang xảy ra/.test(e.textContent));
      const cv=sec.querySelector('canvas'),row=sec.querySelector('[data-r3row]'),btn=[...sec.querySelectorAll('button')].find(b=>/^(Bắt đầu|Tạm dừng|Tiếp tục)$/.test(b.textContent.trim()));
      const fr=sec.querySelector('.rounded-3xl');const tl=[...sec.querySelectorAll('div')].find(e=>/^TrướcTrongSau$/.test(e.textContent.replace(/\s/g,''))&&e.children.length===3);
      return {timeBottom:B(tl),vars:fr?[fr.style.getPropertyValue('--r3-top'),fr.style.getPropertyValue('--r3-warn'),fr.style.getPropertyValue('--r3-bot')].join('/'):null,frameTop:T(fr),canvasBottom:B(cv),rowBottom:row&&row.offsetHeight?B(row):null,startBtnBottom:B(btn),header:B(hdr),advBanner:adv?B(adv)-T(adv):0,safetyTop:T(sf),safetyBottom:B(sf),title:B(h1),stepper:B(stepper),sceneTop:T(box),sceneBottom:B(box),capBottom:B(cap),hudBottom:B(hud),phenTop:T(phen),phaseTop:T(ph),vh:innerHeight}})()`;
    for (const code of codes.split(',')) {
      if (process.env.REDUCED) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      await send('Page.navigate', { url: `${base}/${process.env.PLAIN ? '?' : '?3d=1&'}open=${code}` }); await sleep(1500);
      await ev(`localStorage.setItem('cq-3d','${process.env.MODE === '3d' ? '3d' : '2d'}');${process.env.FX ? `localStorage.setItem('cq-fx','${process.env.FX}');` : ''}localStorage.setItem('cq-theme','${process.env.THEME || 'light'}');document.documentElement.dataset.theme='${process.env.THEME || 'light'}';(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(900)})()`); await sleep(1500);
      if (process.env.MODE === '3d') { await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.click()`); await sleep(3000) }
      await ev('scrollTo(0,0)'); await sleep(300);
      console.log(`${size}\t${code}\t${JSON.stringify(await ev(M))}`);
    }
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})();
