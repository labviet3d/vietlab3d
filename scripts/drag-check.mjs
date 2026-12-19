// Kiểm giới hạn xoay 3D bằng kéo chuột/chạm thật (CDP Input): góc phương vị/nghiêng không vượt giới hạn; cuộn trang ngoài canvas không bị chặn.
// Dùng: Chrome --remote-debugging-port=9333, preview :4174.  node scripts/drag-check.mjs <mã thẻ> [rộng]
const [code = 'DH12-011', width = '1280'] = process.argv.slice(2)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page')
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +width < 600 ? 844 : 720, deviceScaleFactor: 1, mobile: +width < 600 })
await send('Page.navigate', { url: `http://localhost:4174/?3d=1&r3info=1&open=${code}` }); await sleep(1800)
await ev(`document.querySelector('input[type=radio]')?.click()`); await sleep(150)
await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Khóa dự đoán'))?.click()`); await sleep(300)
await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.includes('2. Quan sát'))?.click()`); await sleep(700)
await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='3D')?.click()`)
for (let i = 0; i < 40 && !(await ev('!!window.__ctl')); i++) await sleep(300)
const ang = async () => JSON.parse(await ev(`JSON.stringify([window.__ctl.getAzimuthalAngle(),window.__ctl.getPolarAngle(),window.__ctl.getDistance()])`))
const box = JSON.parse(await ev(`JSON.stringify(document.querySelector('canvas').getBoundingClientRect())`))
const cx = box.x + box.width / 2, cy = box.y + box.height / 2, out = { code, width: +width, canvas: [Math.round(box.width), Math.round(box.height)], start: await ang() }
const drag = async (dx, dy, touch) => {
  const T = touch ? 'touch' : 'mouse'
  const ev1 = (type, x, y) => touch ? send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }) : send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 })
  await ev1(touch ? 'touchStart' : 'mousePressed', cx, cy)
  for (let k = 1; k <= 20; k++) { await ev1(touch ? 'touchMove' : 'mouseMoved', cx + (dx * k) / 20, cy + (dy * k) / 20); await sleep(16) }
  mid.push(await ang()); await ev1(touch ? 'touchEnd' : 'mouseReleased', cx + dx, cy + dy); await sleep(600); return ang()
}
const mid = [] // góc ngay trước khi nhả chuột (lúc đang kéo)
const lim = { az: 0.9, pMin: Math.PI / 2 - 0.55, pMax: Math.PI / 2 }, eps = 0.02
out.right = await drag(-600, 0); out.left = await drag(1200, 0); out.up = await drag(0, 600); out.down = await drag(0, -1200)
out.touch = width < 600 ? await drag(-400, -300, true) : null
out.mid = mid; out.ok = [...mid, out.right, out.left, out.up, out.down, out.touch].filter(Boolean).every(([a, p]) => Math.abs(a) <= lim.az + eps && p >= lim.pMin - eps && p <= lim.pMax + eps)
// cuộn trang bằng kéo/lăn ngoài canvas: scrollY phải đổi được
await ev('window.scrollTo(0,0)'); await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 10, y: Math.min(+width < 600 ? 800 : 700, 700), deltaX: 0, deltaY: 300 }); await sleep(400)
out.scrollY_after_wheel_outside = await ev('window.scrollY'); out.pageScrollable = await ev('document.documentElement.scrollHeight > innerHeight')
if (+width < 600) { // vuốt chạm NGOÀI canvas phải cuộn được trang
  await ev('window.scrollTo(0,0)'); const y0 = Math.min(box.y + box.height + 120, 780)
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: y0 }] })
  for (let k = 1; k <= 15; k++) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: y0 - k * 20 }] }); await sleep(16) }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500)
  out.scrollY_after_touch_swipe_outside = await ev('window.scrollY')
}
console.log(JSON.stringify(out)); ws.close()
