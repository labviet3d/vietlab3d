// Quay video bước "2. Quan sát" (2D, theme sáng, 1280×720) cho giáo viên kiểm. Cần Node ≥22, ffmpeg, Chromium của ms-playwright, và vite build + vite preview đang chạy.
//   node scripts/record-observe.cjs <url gốc> [--out <thư-mục>] [--lop 10|11|12] [--tu N --den M] [--ma <mã>]… [--csv]
//   Thứ tự = lớp rồi mã (110 thẻ). --tu/--den: chỉ số 1-based, gồm cả hai đầu (lớp 10 = 1–30, lớp 11 = 31–72, lớp 12 = 73–110). Không chọn gì = cả 110 thẻ.
//   --csv: thêm --base-build <sha> (bản dựng mặc định của các dòng) và --build <sha>=<mã,mã…> (lặp được) để ghi bản dựng từng dòng.
//   --out mặc định exports/2d-quan-sat/ (gốc repo). --csv: chỉ ghi phiếu phieu-gop-y-2D.csv (110 dòng, không quay).
// Ra: <mã>_<tên-ngắn-không-dấu>.mp4 (H.264 yuv420p 25 fps, chỉ khung thí nghiệm + cột "Hiện tượng", 1 s tiêu đề cuối) và phieu-gop-y-2D.csv (UTF-8 BOM, cột "Bản dựng" = SHA git).
// Thư mục ra phải NẰM NGOÀI git (ví dụ exports/, đã .gitignore). Không nhập dữ liệu cá nhân: chỉ chọn đáp án dự đoán đầu tiên để sang bước 2.
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const argv = process.argv.slice(2), base = argv[0], flag = (n) => argv.flatMap((a, i) => (a === n ? [argv[i + 1]] : []));
if (!base || base.startsWith('--')) { console.error('Dùng: node scripts/record-observe.cjs <url> [--out dir] [--lop 10|11|12] [--tu N --den M] [--ma mã] [--csv]'); process.exit(2); }
const out = path.resolve(flag('--out')[0] || path.join(__dirname, '../exports/2d-quan-sat'));
const chrome = process.env.CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1259/chrome-linux64/chrome');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lib = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/library-lite.json'), 'utf8')).sort((a, b) => a.grade - b.grade || a.code.localeCompare(b.code, 'en'));
const ascii = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const sub = (s) => s.replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080));
function shortName(it) { // chất tham gia (vế trái các phương trình), trùng thì bỏ; quá dài/không có thì dùng tên thí nghiệm
  const r = []; for (const e of it.eqs || []) for (const t of e.split('->')[0].split(' + ')) { const f = t.trim().replace(/^\d+\s*/, '').split(/\s/)[0]; if (f && !r.includes(f)) r.push(f) }
  const s = r.join('-'); if (s && s.length <= 48 && r.length <= 5) return s.replace(/[^A-Za-z0-9()+-]/g, '');
  return ascii(sub(it.name)).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
}
const sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: __dirname }).toString().trim() + (execFileSync('git', ['status', '--porcelain', '--', 'src'], { cwd: __dirname }).toString().trim() ? '+sửa-chưa-commit' : '');
const sup = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' }, subs = '₀₁₂₃₄₅₆₇₈₉';
const pretty = (e) => e.replace(/\^([0-9]*[+-])/g, (_, c) => [...c].map((x) => sup[x]).join('')).replace(/([A-Za-z)\]])(\d+)/g, (_, a, n) => a + [...n].map((d) => subs[d]).join('')).replace('<=>', '⇌').replace('->', '→');
const fileOf = (it) => `${it.code}_${shortName(it)}.mp4`;

async function record(page, it, file) {
  const { send, ev, frames } = page;
  await send('Page.navigate', { url: `${base}/?open=${it.code}` }); await sleep(1800);
  await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('input[name=predict]')?.click();await w(100);document.querySelector('form button[type=submit]')?.click();await w(1000);return 1})()`);
  await ev(`localStorage.setItem('cq-3d','2d');document.head.append(Object.assign(document.createElement('style'),{textContent:'nav[aria-label="Chuyển bước"],[role=group][aria-label="Kiểu xem cảnh"]{visibility:hidden!important}'}));[...document.querySelectorAll('.xobserve p')].filter(p=>/Dự đoán của em/.test(p.textContent)).forEach(p=>p.style.visibility='hidden')`);
  const rect = await ev(`(()=>{const s=document.querySelector('.xobserve');if(!s)return null;s.scrollIntoView();const h=document.querySelector('header');window.scrollBy(0,-((h?h.getBoundingClientRect().bottom:0)+4));const r=s.getBoundingClientRect();return {x:r.left,y:Math.max(r.top,0),w:r.width,h:Math.min(r.height,innerHeight-Math.max(r.top,0))}})()`);
  if (!rect) throw new Error('không thấy sân khấu Quan sát');
  const ev2 = (n) => n - (n % 2), crop = `crop=${ev2(Math.round(rect.w))}:${ev2(Math.round(rect.h))}:${ev2(Math.round(rect.x))}:${ev2(Math.round(rect.y))}`;
  frames.length = 0; await send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 }); await sleep(1000); // 1 s cảnh trước khi bấm
  await ev(`[...document.querySelectorAll('.xobserve button')].find(b=>b.textContent.trim()==='Bắt đầu')?.click()`);
  const t0 = Date.now(); let done = false;
  while (Date.now() - t0 < 40000 && !done) { await sleep(300); done = Date.now() - t0 > 1500 && await ev(`!![...document.querySelectorAll('.xobserve button')].find(b=>b.textContent.trim()==='Bắt đầu')`) }
  const secs = (Date.now() - t0) / 1000; await sleep(2000);
  await ev(`(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;color:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:16px;font:600 32px/1.3 sans-serif;padding:40px 60px';d.innerHTML='<div style="font-size:56px">'+${JSON.stringify(it.code)}+'</div><div style="max-width:820px">'+${JSON.stringify(it.name)}+'</div>';document.body.append(d)})()`);
  await sleep(1300); const endTs = Date.now(); await send('Page.stopScreencast');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-')), list = [];
  frames.forEach((f, i) => { const p = path.join(dir, `${i}.jpg`); fs.writeFileSync(p, Buffer.from(f.data, 'base64')); const next = frames[i + 1]; list.push(`file '${p}'`, `duration ${i === frames.length - 1 ? 1 : Math.max(0.01, next.ts - f.ts).toFixed(3)}`) });
  list.push(`file '${path.join(dir, `${frames.length - 1}.jpg`)}'`);
  fs.writeFileSync(path.join(dir, 'l.txt'), list.join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'l.txt'), '-vf', `${crop},fps=25,format=yuv420p`, '-c:v', 'libx264', '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart', file]);
  fs.rmSync(dir, { recursive: true, force: true });
  return { secs, frames: frames.length, crop }
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  if (argv.includes('--csv')) return writeCsv();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-prof-')), PORT = 9800 + Math.floor(Math.random() * 150);
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!ws) await sleep(250) }
    const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
    let id = 0; const pend = new Map(), frames = [];
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })) });
    sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } else if (d.method === 'Page.screencastFrame') { frames.push({ data: d.params.data, ts: d.params.metadata.timestamp }); send('Page.screencastFrameAck', { sessionId: d.params.sessionId }) } };
    const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: base + '/' }); await sleep(1200);
    await ev(`localStorage.setItem('cq-theme','light');localStorage.setItem('cq-fx','2');document.documentElement.dataset.theme='light';true`);
    const [lop, tu, den] = [flag('--lop')[0], Number(flag('--tu')[0] || 1), Number(flag('--den')[0] || lib.length)], ma = flag('--ma');
    const todo = lib.filter((i, k) => (ma.length ? ma.includes(i.code) : (!lop || String(i.grade) === lop) && k + 1 >= tu && k + 1 <= den));
    if (!todo.length) throw new Error('không có thẻ nào khớp tham số');
    console.log(`Quay ${todo.length} thẻ → ${out}`);
    for (const it of todo) {
      const file = path.join(out, fileOf(it)), r = await record({ send, ev, frames }, it, file);
      const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
      console.log(`${fileOf(it)}  phản ứng ${r.secs.toFixed(1)} s, video ${Number(dur).toFixed(1)} s, ${(fs.statSync(file).size / 1048576).toFixed(2)} MB, ${r.frames} khung, ${r.crop}`);
    }
  } finally { proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }) } catch {} }
})().catch((e) => { console.error(e); process.exit(1) });
function writeCsv() {
  const baseB = flag('--base-build')[0] || sha, per = {};
  for (const b of flag('--build')) { const [h, list] = b.split('='); for (const c of (list || '').split(',')) per[c] = h }
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const head = ['Mã thẻ', 'Lớp', 'Tên thí nghiệm', 'Tên file video', 'Mức nguy hiểm', 'Đúng hiện tượng? (Đúng/Sai/Cần sửa)', 'Điểm cần sửa cụ thể (màu, thao tác, dụng cụ, thứ tự, khí, kết tủa…)', 'Ghi chú giáo viên', 'Bản dựng', 'Phương trình (viết đầy đủ)'];
  const rows = lib.map((i) => [i.code, i.grade, i.name, fileOf(i), i.label, '', '', '', per[i.code] || baseB, (i.eqs || []).map(pretty).join(' ; ')]);
  fs.writeFileSync(path.join(out, 'phieu-gop-y-2D.csv'), '\ufeff' + [head, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n');
  console.log(`CSV ${rows.length} dòng; bản dựng mặc định ${baseB}, riêng ${Object.keys(per).length} thẻ`);
}
