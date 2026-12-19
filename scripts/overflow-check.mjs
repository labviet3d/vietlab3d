// Kiểm TRÀN lòng bình (2D): chất rắn rơi/rắc/bọt chìm (g[data-sub], KHÔNG bị cắt) không vượt bbox lòng bình quá 2 px; ngọn lửa trong bình (cùng cha với vùng cắt) không vượt miệng và cao ≤ ½ lòng bình. Mọi thẻ × pa 0,02/0,3/0,6/1.
// Dùng: Chrome mở sẵn với --remote-debugging-port=9333, preview ở :4174.  node scripts/overflow-check.mjs <out.csv> <width> [dark]  (phần chất lỏng/kết tủa/đục nằm trong clipPath lòng bình nên không thể tràn)
import { readFileSync, writeFileSync } from 'node:fs'
const [out, width, dark] = [process.argv[2], Number(process.argv[3] || 1280), process.argv[4] === 'dark']
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let tgt; for (let i = 0; i < 40; i++) { try { tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); if (tgt) break } catch {} await sleep(500) }
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width, height: width < 600 ? 844 : width > 1300 ? 900 : 720, deviceScaleFactor: 1, mobile: false })
if (dark) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] })
const wait = async (c, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(c)) return true; await sleep(300) } return false }
const setP = (v) => ev(`(()=>{const el=document.querySelector('input[type=range]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'${v}');el.dispatchEvent(new Event('input',{bubbles:true}))})()`)
const PROBE = `(()=>{
  const svg=document.querySelector('svg.sc2'); if(!svg) return null
  const R=(e)=>{const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom}}
  const uni=(g)=>{let l=1e9,t=1e9,r=-1e9,b=-1e9;for(const e of g.querySelectorAll('path,rect,ellipse,circle,polygon,line')){const x=R(e);if(x.r-x.l<0.5&&x.b-x.t<0.5)continue;l=Math.min(l,x.l);t=Math.min(t,x.t);r=Math.max(r,x.r);b=Math.max(b,x.b)}return {l,t,r,b}}
  const lumenOf=(clipG)=>{const id=(clipG.getAttribute('clip-path')||'').replace(/^url\\(#|\\)$/g,'').replace(')','');const cp=document.getElementById(id);const p=cp&&cp.querySelector('path');if(!p)return null
    const c=document.createElementNS('http://www.w3.org/2000/svg','path');c.setAttribute('d',p.getAttribute('d'));c.setAttribute('fill','none');clipG.parentElement.appendChild(c);const b=R(c);c.remove();return b}
  const out=[]
  for(const clipG of svg.querySelectorAll('g[clip-path]')){const par=clipG.parentElement;const L=lumenOf(clipG);if(!L)continue
    for(const sub of par.querySelectorAll(':scope > g[data-sub]')){const u=uni(sub);if(u.r<u.l)continue;out.push({k:'rắn/hạt',over:Math.round(Math.max(L.l-u.l,u.r-L.r,0)*10)/10})}
    for(const f of par.querySelectorAll(':scope > g > g.a-flick, :scope > g.a-flick')){const u=uni(f);if(u.r<u.l)continue;out.push({k:'lửa',over:Math.round(Math.max(L.t-u.t,0)*10)/10,ratio:Math.round((u.b-u.t)/(L.b-L.t)*100)/100})}}
  return out})()`
const codes = Object.keys(JSON.parse(readFileSync(new URL('../src/data/scenes.json', import.meta.url), 'utf8')))
const rows = ['mã thẻ,rộng,theme,pa,loại,vượt lòng/miệng px,tỉ lệ cao lửa/lòng,đạt']
let bad = 0, withChips = 0
for (const code of codes) {
  await send('Page.navigate', { url: 'http://localhost:4174/?open=' + code }); await sleep(1200)
  if (dark) await ev(`document.documentElement.setAttribute('data-theme','dark')`)
  await ev(`document.querySelector('input[type=radio]')&&document.querySelector('input[type=radio]').click()`); await sleep(150)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Khóa dự đoán'))?.click()`); await sleep(300)
  await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('2. Quan sát'))?.click()`); await sleep(600)
  if (!(await wait(`!!document.querySelector('svg.sc2')`))) { rows.push(`${code},${width},${dark ? 'tối' : 'sáng'},-,-,-,-,-,KHÔNG MỞ ĐƯỢC`); bad++; continue }
  for (const pa of [0.02, 0.3, 0.6, 1]) {
    await setP(pa); await sleep(350)
    const r = await ev(PROBE)
    for (const x of r ?? []) {
      const ok = x.k === 'lửa' ? x.over <= 2 && x.ratio <= 0.5 : x.over <= 2
      if (!ok) bad++
      rows.push(`${code},${width},${dark ? 'tối' : 'sáng'},${pa},${x.k},${x.over},${x.ratio ?? ''},${ok ? 'đạt' : 'KHÔNG'}`)
    }
  }
}
writeFileSync(out, rows.join('\n') + '\n')
console.log(JSON.stringify({ rows: rows.length - 1, withChips, bad }))
ws.close()
