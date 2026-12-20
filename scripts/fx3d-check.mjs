// Đo ảnh hưởng data-fx (0/1/2) lên renderer.info (calls, triangles, DPR) ở pha 0,6. Dùng: node scripts/fx3d-check.mjs <out.csv> mã1,mã2 (khung giống scripts/r3-info.mjs).
// Không GPU thật → không đo FPS.
import { readFileSync, writeFileSync } from 'node:fs'
const out = process.argv[2], sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const codes = process.argv[3] ? process.argv[3].split(',') : [...readFileSync('src/scene/scene3d-list.ts', 'utf8').matchAll(/'((?:DH|HH)[0-9A-Z-]+)'/g)].map((m) => m[1])
const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page')
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value
const click = (t) => ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()===${JSON.stringify(t)})?.click()`)
const setP = (v) => ev(`(()=>{const el=document.querySelector('input[type=range]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'${v}');el.dispatchEvent(new Event('input',{bubbles:true}))})()`)
await send('Runtime.enable'); await send('Page.enable'); await send('Performance.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false })
const open = async (code) => {
  await send('Page.navigate', { url: `http://localhost:4174/?3d=1&r3info=1&open=${code}` }); await sleep(1800)
  await ev(`document.querySelector('input[type=radio]')?.click()`); await sleep(150)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Khóa dự đoán'))?.click()`); await sleep(300)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('2. Quan sát'))?.click()`); await sleep(700)
  await click('3D')
  for (let i = 0; i < 40 && !(await ev('!!window.__gl')); i++) await sleep(300)
}
const rows = [['mã', 'data-fx', 'calls', 'triangles', 'dpr']]
for (const code of codes) {
  await open(code); await setP(0.6)
  for (const q of [0, 1, 2]) {
    await ev(`document.querySelectorAll('[data-fx]').forEach(e=>e.setAttribute('data-fx','${q}'));document.documentElement.dataset.fx='${q}'`); await sleep(900)
    const r = await ev(`(()=>{const i=window.__gl.info;return JSON.stringify([i.render.calls,i.render.triangles,window.__gl.getPixelRatio()])})()`)
    rows.push([code, q, ...JSON.parse(r)])
  }
}
writeFileSync(out, rows.map((r) => r.join(',')).join('\n') + '\n'); console.log(rows.map((r) => r.join(' ')).join('\n')); ws.close()
