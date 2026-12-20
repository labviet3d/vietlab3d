// Kiểm nhãn 3D (dải nhãn dưới bình + chip pha): chữ ≥14 px, không bị cắt, nằm trong canvas, không chồng nhau, tương phản ≥4,5:1 (khi chip hiện đủ).
// Dùng: Chrome mở sẵn --remote-debugging-port=9333, preview :4174.  node scripts/label3d-check.mjs <out.csv> <mã,mã,…> [rộng,rộng…] [sáng,tối]
import { writeFileSync } from 'node:fs'
const [out, codes, ws = '390,1000,1280', themes = 'sáng,tối'] = process.argv.slice(2)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let tgt; for (let i = 0; i < 40; i++) { try { tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); if (tgt) break } catch {} await sleep(500) }
const ws_ = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => (ws_.onopen = r))
let id = 0; const pend = new Map()
ws_.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws_.send(JSON.stringify({ id: i, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value
await send('Runtime.enable'); await send('Page.enable')
const setP = (v) => ev(`(()=>{const el=document.querySelector('input[type=range]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'${v}');el.dispatchEvent(new Event('input',{bubbles:true}))})()`)
// cv = hộp .sc3box (khung 3D gồm cả dải chip của sân khấu), không phải riêng canvas
const PROBE = `(()=>{
  const box=document.querySelector('.sc3box'); if(!box) return null
  const cv=box.getBoundingClientRect(), R=(e)=>e.getBoundingClientRect()
  const num=(s)=>{const v=(s.match(/[\\d.]+/g)||[]).map(Number);return s.startsWith('color(')?[v[0]*255,v[1]*255,v[2]*255,v[3]??1]:v}
  const lum=(c)=>{const m=c.slice(0,3).map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4});return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2]}
  const bg0=num(getComputedStyle(box).getPropertyValue('--sc-bg').trim().startsWith('#')?(()=>{const h=getComputedStyle(box).getPropertyValue('--sc-bg').trim();return 'rgb('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')+')'})():getComputedStyle(box).getPropertyValue('--sc-bg'))
  const base=bg0.length>=3?bg0.slice(0,3):[226,237,240]
  const items=[...box.querySelectorAll('.sc3cap p,.sc3chip,.sc3warn')].filter(e=>e.textContent.trim()&&getComputedStyle(e).opacity>0.5)
  return items.map(e=>{const cs=getComputedStyle(e),r=R(e),fg=num(cs.color),bgc=num(cs.backgroundColor),a=bgc.length>3?bgc[3]:1
    const bg=[0,1,2].map(k=>(bgc[k]??255)*a+base[k]*(1-a)),L1=lum(fg),L2=lum(bg),cr=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05)
    return {k:e.className||'cap',font:parseFloat(cs.fontSize),cr:+cr.toFixed(1),clipped:e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2,l:r.left,t:r.top,r:r.right,b:r.bottom,inside:r.left>=cv.left-1&&r.right<=cv.right+1&&r.top>=cv.top-1&&r.bottom<=cv.bottom+1,text:e.textContent.slice(0,40)}})})()`
const rows = ['mã thẻ,rộng,giao diện,pa,số nhãn,chữ px tối thiểu,tương phản tối thiểu,bị cắt,ngoài canvas,chồng nhau,đạt']
let bad = 0, total = 0
for (const theme of themes.split(',')) for (const w of ws.split(',').map(Number)) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 844 : 720, deviceScaleFactor: 1, mobile: false })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme === 'tối' ? 'dark' : 'light' }] })
  for (const code of codes.split(',')) {
    await send('Page.navigate', { url: 'http://localhost:4174/?3d=1&open=' + code }); await sleep(1300)
    await ev(`document.documentElement.setAttribute('data-theme','${theme === 'tối' ? 'dark' : 'light'}')`)
    await ev(`document.querySelector('input[type=radio]')&&document.querySelector('input[type=radio]').click()`); await sleep(150)
    await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Khóa dự đoán'))?.click()`); await sleep(300)
    await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('2. Quan sát'))?.click()`); await sleep(600)
    await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='3D')?.click()`); await sleep(1500)
    for (const pa of [0.2, 0.5, 1]) {
      await setP(pa); await sleep(450); const r = await ev(PROBE); total++
      if (!r) { rows.push(`${code},${w},${theme},${pa},0,,,,,,KHÔNG CÓ 3D`); bad++; continue }
      let ov = false; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) ov = true }
      const font = Math.min(...r.map((x) => x.font)), cr = Math.min(...r.map((x) => x.cr)), cut = r.some((x) => x.clipped), outc = r.some((x) => !x.inside)
      const ok = r.length > 0 && font >= 14 && cr >= 4.5 && !cut && !outc && !ov
      if (!ok) bad++
      rows.push(`${code},${w},${theme},${pa},${r.length},${font},${cr},${cut ? 'CÓ' : 'không'},${outc ? 'CÓ' : 'không'},${ov ? 'CÓ' : 'không'},${ok ? 'đạt' : 'KHÔNG'}`)
    }
  }
}
writeFileSync(out, rows.join('\n') + '\n'); console.log(JSON.stringify({ rows: rows.length - 1, total, bad })); ws_.close()
