// Đo thời gian tải ban đầu (cache lạnh) trong Chromium headless với giới hạn CPU/mạng. KHÔNG phải đo trên máy yếu thật.
// Dùng: node scripts/perf-check.cjs http://127.0.0.1:4173 [số lần=3]   (sau vite build + preview)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const base = process.argv[2], RUNS = Number(process.argv[3] || 3);
const chrome = path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CONFIGS = [
  { name: 'không giới hạn', cpu: 1, net: null },
  { name: 'CPU 4x + 4G chậm (1,6 Mb/s, 150 ms)', cpu: 4, net: { latency: 150, down: 1.6e6 / 8, up: 0.75e6 / 8 } },
  { name: 'CPU 6x + 3G nhanh (0,75 Mb/s, 300 ms)', cpu: 6, net: { latency: 300, down: 0.75e6 / 8, up: 0.25e6 / 8 } },
];
async function once(cfg, port) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(); let bytes = 0;
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } else if (d.method === 'Network.loadingFinished') bytes += d.params.encodedDataLength };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Network.enable'); await send('Page.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    if (cfg.net) await send('Network.emulateNetworkConditions', { offline: false, latency: cfg.net.latency, downloadThroughput: cfg.net.down, uploadThroughput: cfg.net.up });
    if (cfg.cpu > 1) await send('Emulation.setCPUThrottlingRate', { rate: cfg.cpu });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});` });
    const t0 = Date.now(); await send('Page.navigate', { url: base + '/' });
    let content = null; for (let i = 0; i < 600; i++) { if (await ev(`!!document.querySelector('h2')&&document.body.innerText.includes('Lộ trình học')`)) { content = Date.now() - t0; break } await sleep(50) }
    await sleep(500);
    const nav = await ev(`(()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=performance.getEntriesByName('first-contentful-paint')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:fcp?Math.round(fcp.startTime):null,lcp:Math.round(window.__lcp)}})()`);
    // mở một thẻ tới bước Quan sát (cảnh 2D) — thời gian từ lúc bấm
    const t1 = Date.now();
    await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));[...document.querySelectorAll('nav button,[role=tab]')].find(b=>b.textContent.includes('Thư viện')&&b.getBoundingClientRect().width>0)?.click();for(let i=0;i<200&&!document.querySelector('main section ul > li > button');i++)await w(50);document.querySelector('main section ul > li > button').click()})()`);
    let obs = null; for (let i = 0; i < 400; i++) { if (await ev(`!!document.querySelector('input[name=predict]')`)) break; await sleep(50) }
    await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]').click();await w(50);document.querySelector('form button[type=submit]').click()})()`);
    for (let i = 0; i < 600; i++) { if (await ev(`!!document.querySelector('.xobserve svg')`)) { obs = Date.now() - t1; break } await sleep(50) }
    sock.close(); return { ...nav, content, kb: Math.round(bytes / 1024), obs };
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
}
const med = (a) => { const v = a.filter((x) => x != null).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null };
(async () => {
  let port = 9100 + Math.floor(Math.random() * 300);
  console.log(`Khung 390x844 di động, cache lạnh, ${RUNS} lần mỗi cấu hình (trung vị, ms). Chromium headless trên máy dev, không phải điện thoại thật.`);
  for (const cfg of CONFIGS) {
    const rs = []; for (let i = 0; i < RUNS; i++) rs.push(await once(cfg, port++));
    const m = (k) => med(rs.map((r) => r[k]));
    console.log(`${cfg.name}: FCP ${m('fcp')} | LCP ${m('lcp')} | nội dung 'Lộ trình học' hiện ${m('content')} | DOMContentLoaded ${m('dcl')} | load ${m('load')} | tải ${m('kb')} KB | mở thẻ → cảnh Quan sát ${m('obs')} ms`);
  }
})();
