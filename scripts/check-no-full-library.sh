#!/usr/bin/env bash
# S3.26: sau `vite build`, báo lỗi nếu hồ sơ ĐẦY ĐỦ (trường doc dài của library.json) xuất hiện trong chunk JS không phải library-docs-*.js,
# tức là library.json đầy đủ bị kéo vào gói đầu/chunk khác. Chạy tay: npx vite build && bash scripts/check-no-full-library.sh   (CHƯA bật trong CI).
# Cách chọn dấu hiệu (đo thật): lấy 40 ký tự đầu của các trường cond/before/during/afterx/macro/symbol/redox/use/simdesc/question (dài ≥ 40)
# trong src/data/library-docs.json mà KHÔNG có trong src/data/library-lite.json (474 dấu hiệu ở bản hiện tại); build thật cho thấy mọi dấu hiệu này có ở chunk library-docs
# và 0 ở các chunk khác khi gói sạch (xem reports/coder-1.md). Lấy mẫu đều 25 dấu hiệu; chỉ cần 1 dấu hiệu lạc chunk là lỗi.
# Biến: DIST_DIR (mặc định dist), DOCS_JSON, LITE_JSON (cho self-test).
set -euo pipefail
D="${DIST_DIR:-dist}/assets"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -d "$D" ] || { echo "Không có $D: chạy vite build trước." >&2; exit 2; }
DOCS="${DOCS_JSON:-$ROOT/src/data/library-docs.json}"; LITE="${LITE_JSON:-$ROOT/src/data/library-lite.json}"
node - "$D" "$DOCS" "$LITE" <<'JS'
const fs = require('fs'), [dir, docsP, liteP] = process.argv.slice(2);
const docs = JSON.parse(fs.readFileSync(docsP, 'utf8')), lite = fs.readFileSync(liteP, 'utf8');
const F = ['cond', 'before', 'during', 'afterx', 'macro', 'symbol', 'redox', 'use', 'simdesc', 'question'], all = [];
for (const d of Object.values(docs)) for (const f of F) { const v = d[f]; if (typeof v === 'string' && v.length >= 40) { const s = v.slice(0, 40); if (!lite.includes(s)) all.push(s); } }
const sigs = [...new Set(all)]; if (sigs.length < 25) { console.error('Quá ít dấu hiệu phân biệt:', sigs.length); process.exit(2); }
const pick = Array.from({ length: 25 }, (_, i) => sigs[Math.floor((i * sigs.length) / 25)]);
const bad = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js') && !/^library-docs[-.]/.test(x))) {
  const t = fs.readFileSync(`${dir}/${f}`, 'utf8'), n = pick.filter((s) => t.includes(s)).length;
  if (n) bad.push(`${f}: ${n}/25 dấu hiệu của hồ sơ đầy đủ`);
}
if (bad.length) { bad.forEach((b) => console.error(`::error::${b}`)); console.error('check-no-full-library: KHÔNG đạt (library.json đầy đủ nằm ngoài chunk library-docs)'); process.exit(1); }
console.log(`check-no-full-library: đạt (${pick.length} dấu hiệu, không có ngoài library-docs)`);
JS
