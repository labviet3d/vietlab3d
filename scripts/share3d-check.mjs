// Tỉ lệ chiều cao khung do bình kính 3D chiếm (hộp bao 3D → màn hình, không đọc điểm ảnh). Dùng: node scripts/share3d-check.mjs <out.csv> <mã,mã…> [rộng=1280]
import { writeFileSync } from 'node:fs'
const [out, codes, width = '1280'] = process.argv.slice(2)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page')
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +width < 600 ? 844 : 720, deviceScaleFactor: 1, mobile: false })
const setP = (v) => ev(`(()=>{const el=document.querySelector('input[type=range]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'${v}');el.dispatchEvent(new Event('input',{bubbles:true}))})()`)
const rows = ['mã thẻ,rộng,pa,vật/khung %,số bình']
for (const code of codes.split(',')) {
  await send('Page.navigate', { url: `http://localhost:4174/?3d=1&r3info=1&open=${code}` }); await sleep(1500)
  await ev(`document.querySelector('input[type=radio]')?.click()`); await sleep(150)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Khóa dự đoán'))?.click()`); await sleep(300)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('2. Quan sát'))?.click()`); await sleep(600)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='3D')?.click()`)
  for (let i = 0; i < 40 && !(await ev('!!window.__share')); i++) await sleep(300)
  for (const pa of [0.1, 0.5, 0.9]) { await setP(pa); await sleep(900); const v = await ev('window.__share ? window.__share() : -1'); rows.push(`${code},${width},${pa},${Math.round(v * 100)},`) }
}
writeFileSync(out, rows.join('\n') + '\n'); console.log(rows.slice(1).join('\n')); ws.close()
