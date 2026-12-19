// Chạy thử toàn luồng bằng Chromium headless (CDP, không thêm gói). Dùng: node scripts/flow-check.cjs http://127.0.0.1:4173 (sau vite build + vite preview). Cần Node >= 22.
// Chạy thử toàn luồng bằng CDP; in lỗi console/mạng. Dùng: node flow.cjs <baseUrl>
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2];
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const PORT = 9800 + Math.floor(Math.random() * 100), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  const log = [], bad = [];
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); let step = 'init';
    sock.onmessage = (m) => { const d = JSON.parse(m.data);
      if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) }
      else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) bad.push(`[${step}] console.${d.params.type}: ${d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)}`);
      else if (d.method === 'Runtime.exceptionThrown') bad.push(`[${step}] exception: ${(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200)}`);
      else if (d.method === 'Network.loadingFailed' && !d.params.canceled) bad.push(`[${step}] net fail: ${d.params.errorText} ${d.params.requestId}`);
      else if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) bad.push(`[${step}] HTTP ${d.params.response.status} ${d.params.response.url}`); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result?.result?.value };
    for (const d of ['Runtime', 'Network', 'Page']) await send(d + '.enable');
    const out = (k, v) => log.push(`${k}: ${v}`);
    const W = `const wait=(ms)=>new Promise(r=>setTimeout(r,ms));`;
    const click = (txt, sel = 'button,a,summary,[role=tab]') => ev(`(async()=>{${W}const e=[...document.querySelectorAll('${sel}')].find(x=>x.textContent.trim().includes(${JSON.stringify(txt)})&&!x.disabled);if(!e)return false;e.click();await wait(500);return true})()`);
    const go = async (name, url) => { step = name; await send('Page.navigate', { url }); await sleep(2000) };
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    // 1 thư viện
    await go('thu-vien', base + '/');
    out('Lộ trình là màn vào', await ev(`document.querySelector('h2')?.textContent`));
    out('Lộ trình: có nút chính + số n trên N', await ev(`JSON.stringify({primary:[...document.querySelectorAll('main button')].some(b=>/Bắt đầu|Tiếp tục/.test(b.textContent)),count:document.body.innerText.match(/\\d+ trên \\d+/)?.[0]})`));
    await click('Thư viện', '[role=tab]'); await sleep(800);
    out('thẻ trong Thư viện', await ev(`document.querySelectorAll('main section ul > li > button').length`));
    out('đếm "x / y thí nghiệm"', await ev(`[...document.querySelectorAll('main p')].map(p=>p.textContent).find(t=>/ thí nghiệm$/.test(t))`));
    // 2 mở thẻ
    step = 'mo-the'; out('bấm thẻ đầu', await ev(`(async()=>{${W}const b=document.querySelector('main section ul > li > button');if(!b)return 'không có nút';b.click();await wait(1000);return document.querySelector('h2')?.textContent})()`));
    // 3 dự đoán -> khóa -> quan sát
    step = 'du-doan'; out('chọn đáp án', await ev(`(async()=>{${W}const r=document.querySelector('input[name=predict]');if(!r)return 'không có radio';r.click();await wait(200);return true})()`));
    out('khóa dự đoán', await click('Khóa dự đoán'));
    out('sang Quan sát', await click('2. Quan sát'));
    step = 'quan-sat'; await sleep(1500);
    out('Stage có SVG/canvas', await ev(`!!document.querySelector('.xobserve svg, .xobserve canvas')`));
    out('bấm Bắt đầu', await click('Bắt đầu')); await sleep(1500);
    out('thanh thời gian sau 1,5 s', await ev(`document.querySelector('.xobserve input[type=range][aria-label="Thanh thời gian"]')?.value`));
    await go('amounts', base + '/?open=DH10-005'); await ev(`(async()=>{${W}document.querySelector('input[name=predict]')?.click();await wait(100)})()`); await click('Khóa dự đoán'); await click('2. Quan sát'); await sleep(1200);
    out('ứng dụng không trắng trang (gốc có nội dung)', await ev(`document.getElementById('root').innerText.length > 200`));
    // 4 lượng chất
    step = 'luong-chat'; const before = await ev(`document.querySelector('.quantity-panel__results')?.textContent`);
    await ev(`(async()=>{${W}const i=document.querySelector('.quantity-panel input[inputmode=decimal]');if(!i)return;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,String(Number(i.dataset.max)));i.dispatchEvent(new Event('input',{bubbles:true}));await wait(500)})()`);
    const after = await ev(`document.querySelector('.quantity-panel__results')?.textContent`);
    out('Lượng chất: kết quả đổi khi chỉnh ô số', before !== after && !!after);
    // 5 3D
    step = '2d-3d'; out('Xem 3D (bình thường, máy GPU-less)', (await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.getAttribute('aria-disabled')==='true'`)) ? 'nút khóa (máy yếu), đúng thiết kế' : 'nút bật');
    await go('3d-ep-bat', base + '/?3d=1&open=DH10-005'); await ev(`(async()=>{${W}const r=document.querySelector('input[name=predict]');r?.click();await wait(100)})()`); await click('Khóa dự đoán'); await click('2. Quan sát'); await sleep(1200);
    out('?3d=1: nút Xem 3D', (await ev(`document.querySelector('button[aria-label="Xem 3D"]')?.getAttribute('aria-disabled')==='true'`)) ? 'khóa' : 'bật');
    out('bấm Xem 3D', await ev(`(()=>{const b=document.querySelector('button[aria-label="Xem 3D"]');b?.click();return !!b})()`)); await sleep(5000);
    out('sau 5 s: có canvas 3D / báo lỗi', await ev(`JSON.stringify({canvas:!!document.querySelector('.xobserve canvas'),alert:document.querySelector('[role=alert]')?.textContent||null,loading:document.querySelector('.xobserve [role=status][aria-label]')?.getAttribute('aria-label')||null})`));
    // 6 bàn thí nghiệm cũ
    await go('ban-3d', base + '/?open=HH11-NS-008'); await ev(`(async()=>{${W}document.querySelector('input[name=predict]')?.click();await wait(100)})()`); await click('Khóa dự đoán'); await click('2. Quan sát'); await sleep(800);
    out('có nút mở bàn 3D', await click('Mở bàn thí nghiệm 3D')); await sleep(4000);
    out('bàn 3D', await ev(`JSON.stringify({canvas:!!document.querySelector('canvas'),alert:document.querySelector('[role=alert]')?.textContent||null,appBlank:document.getElementById('root').children.length===0})`));
    // 7 tab khác
    for (const t of ['Dụng cụ', 'Luyện tập', 'Bài tính', 'Tiến độ', 'Giáo viên']) { step = 'tab-' + t; await go(step, base + '/'); out('tab ' + t, (await click(t, '[role=tab]')) ? await ev(`document.querySelector('main h2, main h3')?.textContent`) : 'không bấm được'); }
    // 8 theme tối + tải lại
    step = 'theme'; await go(step, base + '/?open=DH10-005'); await ev(`[...document.querySelectorAll('button')].find(b=>/giao diện tối/.test(b.getAttribute('aria-label')||''))?.click()`); await sleep(500);
    const th1 = await ev(`document.documentElement.dataset.theme + '|' + localStorage.getItem('cq-theme')`); await send('Page.reload'); await sleep(2000);
    out('theme sau khi chuyển / tải lại', th1 + ' -> ' + await ev(`document.documentElement.dataset.theme`));
    sock.close();
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
  console.log(log.join('\n')); console.log('--- lỗi console/mạng (' + bad.length + ') ---'); console.log([...new Set(bad)].join('\n'));
})().catch((e) => { console.error(e.message); process.exit(1) });
