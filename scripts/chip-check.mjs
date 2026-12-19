// Kiểm chip chú thích pha (N5) trong trình duyệt: không giao bbox vật/chip khác/HUD/nút (cách ≥ 8 px), chữ ≥ 14 px, tương phản ≥ 4,5.
// Dùng: Chrome mở sẵn với --remote-debugging-port=9333, preview ở :4174.  node scripts/chip-check.mjs <out.csv> <width> [dark]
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
  const chips=[...svg.querySelectorAll('g[data-chip="phase"]')]
  const stage=document.querySelector('section.xobserve')||document
  const bbox=(g)=>{let l=1e9,t=1e9,r=-1e9,b=-1e9;for(const e of g.querySelectorAll('path,rect,ellipse,circle,polygon,line,text')){if(e.closest('defs,[data-shadow],[data-chip],[clip-path]'))continue;const q=e.getBoundingClientRect();if(q.width<1&&q.height<1)continue;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)}return {l,t,r,b}}
  const blockers=[...svg.querySelectorAll(':scope > g')].filter(g=>!g.hasAttribute('data-chip')).map(bbox).filter(o=>o.r>o.l)
    .concat([...stage.querySelectorAll('dl, [data-eq-chip], button')].filter(e=>e.getBoundingClientRect().width>0).map(R))
  const k=svg.getBoundingClientRect().width/svg.viewBox.baseVal.width
  const lum=(c)=>{const m=c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4});return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2]}
  const res=chips.map(c=>{const rect=c.querySelector('rect'),tx=c.querySelector('text'),b=R(rect)
    let gap=1e9;for(const o of blockers){if(o.r-o.l<1)continue;const dx=Math.max(o.l-b.r,b.l-o.r,0),dy=Math.max(o.t-b.b,b.t-o.b,0);gap=Math.min(gap,Math.hypot(dx,dy))}
    const fp=parseFloat(tx.getAttribute('font-size'))*k, fg=getComputedStyle(tx).fill, bg=getComputedStyle(rect).fill
    const L1=lum(fg),L2=lum(bg),cr=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05)
    return {gap:Math.round(gap),font:+fp.toFixed(1),cr:+cr.toFixed(1),op:+c.getAttribute('opacity')}})
  return res})()`
const codes = Object.keys(JSON.parse(readFileSync(new URL('../src/data/scenes.json', import.meta.url), 'utf8')))
const rows = ['mã thẻ,rộng,theme,pa,số chip,khoảng cách tối thiểu px,chữ px tối thiểu,tương phản tối thiểu,đạt']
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
    if (!r || !r.length) { rows.push(`${code},${width},${dark ? 'tối' : 'sáng'},${pa},0,,,,không có chip`); continue }
    withChips++
    const vis = r.filter((x) => x.op > 0.6)
    const gap = Math.min(...vis.map((x) => x.gap), 1e9), font = Math.min(...r.map((x) => x.font)), cr = Math.min(...r.map((x) => x.cr))
    const ok = gap >= 8 && font >= 14 && cr >= 4.5
    if (!ok) bad++
    rows.push(`${code},${width},${dark ? 'tối' : 'sáng'},${pa},${r.length},${gap === 1e9 ? '' : gap},${font},${cr},${ok ? 'đạt' : 'KHÔNG'}`)
  }
}
writeFileSync(out, rows.join('\n') + '\n')
console.log(JSON.stringify({ rows: rows.length - 1, withChips, bad }))
ws.close()
