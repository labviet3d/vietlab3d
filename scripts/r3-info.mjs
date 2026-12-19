// Đo renderer.info từng cảnh 3D (calls, triangles, geometries, textures) + kiểm rò bộ nhớ khi bật/tắt 3D 20 lần. Cần Chrome CDP :9333 và preview :4174 (xem CLAUDE.md).
// Dùng: node scripts/r3-info.mjs <out.csv> [danh-sách-mã,phân,cách,dấu,phẩy] — mặc định: mọi mã trong src/scene/scene3d-list.ts. Không GPU thật → KHÔNG đo FPS.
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
const rows = [['mã', 'pa', 'calls', 'triangles', 'geometries', 'textures']]
for (const code of codes) {
  await open(code)
  for (const pa of [0.1, 0.5, 0.9]) {
    await setP(pa); await sleep(700)
    const r = await ev(`(()=>{const i=window.__gl?.info;return i?JSON.stringify([i.render.calls,i.render.triangles,i.memory.geometries,i.memory.textures]):null})()`)
    rows.push([code, pa, ...(r ? JSON.parse(r) : ['không dựng được 3D', '', '', ''])])
  }
}
// rò bộ nhớ: bật/tắt 3D 20 lần trên một thẻ, đo JSHeapUsedSize sau GC mỗi lần
await open(codes[0]); const heap = []
const memB = await ev(`(()=>{const i=window.__gl?.info;return i?JSON.stringify([i.memory.geometries,i.memory.textures,i.programs?.length??0]):null})()`) // trước vòng bật/tắt
const metric = async () => { await send('HeapProfiler.collectGarbage'); const m = (await send('Performance.getMetrics')).result.metrics; return Math.round(m.find((x) => x.name === 'JSHeapUsedSize').value / 1024) }
const N = Number(process.env.N || 20), STEP = Number(process.env.STEP || 5) // N lần bật/tắt, đo mỗi STEP lần
for (let k = 0; k < N; k++) { await click('2D'); await sleep(250); await click('3D'); await sleep(900); if (k % STEP === STEP - 1) heap.push(await metric()) }
const mem0 = await ev(`(()=>{const i=window.__gl?.info;return i?JSON.stringify([i.memory.geometries,i.memory.textures,i.programs?.length??0]):null})()`)
const live = await ev(`(()=>{const g=window.__gls||[];return JSON.stringify([g.length,g.filter(x=>{const r=x.deref();return r&&!r.getContext().isContextLost()}).length])})()`) // [số renderer đã tạo, số còn sống]
const canv = await ev('document.querySelectorAll("canvas").length')
rows.push([], ['rò bộ nhớ (' + N + ' lần bật/tắt 3D)', 'JSHeapUsedSize KB sau mỗi ' + STEP + ' lần:', ...heap, 'canvas còn lại:', canv], ['renderer.info.memory [geometries, textures, programs] trước:', memB, 'sau:', mem0, 'renderer đã tạo/còn sống:', live])
writeFileSync(out, rows.map((r) => r.join(',')).join('\n') + '\n'); console.log(rows.slice(-2).map((r) => r.join(' ')).join('\n')); ws.close()
