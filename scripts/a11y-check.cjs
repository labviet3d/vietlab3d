// Kiểm tra trợ năng bằng DOM thật (không cần axe): tên truy cập, id trùng, tabindex>0, tiêu đề, landmark, vòng focus khi Tab (sáng/tối), skip-link.
// Dùng: node scripts/a11y-check.cjs http://127.0.0.1:4173 (sau vite build + preview).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9990 + Math.floor(Math.random() * 9), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'a1-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let fails = 0; const say = (ok, m) => { if (!ok) fails++; console.log((ok ? 'đạt   ' : 'LỖI   ') + m) };
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map();
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    const key = (k, code, vk) => send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }).then(() => send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }));
    const W = `const w=ms=>new Promise(r=>setTimeout(r,ms));`;
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    const screens = [
      ['Lộ trình', `(async()=>{${W}await w(300)})()`],
      ['Thư viện', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Thư viện')).click();await w(700)})()`],
      ['Luyện tập', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Luyện tập')).click();await w(700)})()`],
      ['Bài tính', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Bài tính')).click();await w(700)})()`],
      ['Tiến độ', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Tiến độ')).click();await w(700)})()`],
      ['Giáo viên', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Giáo viên')).click();await w(700)})()`],
      ['Dụng cụ', `(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('Dụng cụ')).click();await w(900)})()`],
    ];
    const audit = `(()=>{const out=[];const name=e=>(e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')&&e.getAttribute('aria-labelledby').split(' ').map(i=>(document.getElementById(i)?.getAttribute('aria-label')||document.getElementById(i)?.textContent||'')).join(' '))||(e.labels&&[...e.labels].map(l=>l.textContent).join(' '))||e.textContent||e.getAttribute('title')||'').trim();
      const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
      for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[role=tab],[role=button],[role=slider]')) if(vis(e)&&!name(e)) out.push('không tên: '+e.tagName+'.'+String(e.className).slice(0,30));
      const ids={};for(const e of document.querySelectorAll('[id]')){ids[e.id]=(ids[e.id]||0)+1}for(const k in ids)if(ids[k]>1)out.push('id trùng: '+k);
      for(const e of document.querySelectorAll('[tabindex]'))if(Number(e.getAttribute('tabindex'))>0)out.push('tabindex>0');
      const h=[...document.querySelectorAll('h1,h2,h3,h4')].filter(vis).map(e=>Number(e.tagName[1]));if(h.filter(x=>x===1).length!==1)out.push('số h1='+h.filter(x=>x===1).length);for(let i=1;i<h.length;i++)if(h[i]-h[i-1]>1)out.push('nhảy tiêu đề h'+h[i-1]+'→h'+h[i]);
      if(!document.querySelector('main'))out.push('thiếu main');if(!document.querySelector('header'))out.push('thiếu header');
      for(const n of document.querySelectorAll('nav'))if(vis(n)&&!n.getAttribute('aria-label'))out.push('nav thiếu nhãn');
      for(const e of document.querySelectorAll('svg[role=img]'))if(!e.getAttribute('aria-label'))out.push('svg role=img thiếu nhãn');
      return out})()`;
    for (const theme of ['light', 'dark']) {
      await send('Page.navigate', { url: base + '/' }); await sleep(1500);
      await ev(`localStorage.setItem('cq-theme','${theme}'); document.documentElement.dataset.theme='${theme}'; true`);
      for (const [name, js] of screens) { await ev(js); const r = await ev(audit); say(r.length === 0, `${theme} · ${name}: ${r.length ? r.join('; ') : 'DOM trợ năng sạch'}`); }
      // Khung 5 bước của một thẻ (mức 1, có thanh trượt) và một thẻ mức 3
      for (const code of ['DH10-014', 'HH10-HAL-004']) {
        await send('Page.navigate', { url: base + '/?open=' + code }); await sleep(1800);
        await ev(`localStorage.setItem('cq-theme','${theme}'); document.documentElement.dataset.theme='${theme}'; true`);
        const r0 = await ev(audit); say(r0.length === 0, `${theme} · ${code} · Dự đoán: ${r0.length ? r0.join('; ') : 'DOM trợ năng sạch'}`);
        await ev(`(async()=>{${W}document.querySelector('input[name=predict]').click();await w(80);document.querySelector('form button[type=submit]').click();await w(1200)})()`);
        const r1 = await ev(audit); say(r1.length === 0, `${theme} · ${code} · Quan sát: ${r1.length ? r1.join('; ') : 'DOM trợ năng sạch'}`);
        for (const st of ['Giải thích', 'Kết nối', 'Vận dụng']) { await ev(`(async()=>{${W}[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.includes('${st}')).click();await w(600)})()`); const r = await ev(audit); say(r.length === 0, `${theme} · ${code} · ${st}: ${r.length ? r.join('; ') : 'DOM trợ năng sạch'}`); }
      }
      // Tab walk trên Thư viện: mọi điểm dừng có vòng focus >=2px và tương phản >=3:1 với nền
      await ev(screens[1][1]);
      await ev(`document.activeElement.blur();document.body.focus();true`);
      const stops = []; for (let i = 0; i < 35; i++) { await key('Tab', 'Tab', 9); await sleep(40); stops.push(await ev(`(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const c=getComputedStyle(e);const lum=s=>{const m=s.match(/[\\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};let bg=null,p=e;while(p&&!bg){const b=getComputedStyle(p).backgroundColor;if(b&&!/rgba\\(0, 0, 0, 0\\)/.test(b))bg=b;p=p.parentElement}bg=bg||'rgb(255,255,255)';const a=lum(c.outlineColor),b=lum(bg);const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return {tag:e.tagName,name:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,22),w:parseFloat(c.outlineWidth),style:c.outlineStyle,ratio:Math.round(ratio*10)/10}})()`)); }
      const real = stops.filter(Boolean); const bad = real.filter((s) => !(s.w >= 2 && s.style !== 'none' && s.ratio >= 3));
      say(real.length >= 20 && bad.length === 0, `${theme} · vòng focus: ${real.length} điểm dừng Tab, ${bad.length} thiếu/yếu${bad.length ? ' → ' + bad.slice(0, 4).map((s) => `${s.tag} "${s.name}" w=${s.w} ${s.style} ${s.ratio}:1`).join('; ') : ''}`);
      // skip-link: Tab đầu tiên là liên kết nhảy tới nội dung
      await send('Page.navigate', { url: base + '/' }); await sleep(1200); await key('Tab', 'Tab', 9); await sleep(100);
      const first = await ev(`(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return {t:e.textContent.trim().slice(0,30),visible:r.width>0&&r.top>=0}})()`);
      say(/Bỏ qua/.test(first.t) && first.visible, `${theme} · skip-link là điểm Tab đầu và hiện khi focus ("${first.t}")`);
      await key('Enter', 'Enter', 13); await sleep(200);
      say(await ev(`document.activeElement?.id==='panel'||document.getElementById('panel').contains(document.activeElement)`), `${theme} · Enter ở skip-link chuyển focus vào vùng nội dung`);
    }
    console.log(fails ? `a11y-check: ${fails} LỖI` : 'a11y-check: đạt'); process.exitCode = fails ? 1 : 0;
  } finally { proc.kill() }
})();
