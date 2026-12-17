#!/usr/bin/env bash
# Tự kiểm check-no-full-library.sh bằng dist giả. Chạy tay: bash scripts/check-no-full-library.selftest.sh
set -u
C="$(cd "$(dirname "$0")" && pwd)/check-no-full-library.sh"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/assets"
node -e "
const d=require('$(cd "$(dirname "$0")/.." && pwd)/src/data/library-docs.json'), l=require('fs').readFileSync('$(cd "$(dirname "$0")/.." && pwd)/src/data/library-lite.json','utf8');
const s=[];for(const x of Object.values(d))for(const f of ['cond','before','during','afterx','macro','symbol','redox','use','simdesc','question'])if((x[f]||'').length>=40&&!l.includes(x[f].slice(0,40)))s.push(x[f]);
require('fs').writeFileSync('$T/docs.js','export default '+JSON.stringify(s));
require('fs').writeFileSync('$T/one.js','x='+JSON.stringify(s.slice(0,Math.ceil(s.length/2))));"
ok=0; bad=0
t() { local want=$1 name=$2; shift 2; "$@" >/dev/null 2>&1; local got=$?; if [ "$got" -eq "$want" ]; then ok=$((ok+1)); echo "ok   $name"; else bad=$((bad+1)); echo "FAIL $name (mã $got, mong $want)"; fi; }
echo 'console.log(1)' > "$T/assets/index-a.js"; cp "$T/docs.js" "$T/assets/library-docs-b.js"; echo '[]' > "$T/assets/library-lite-c.js"
t 0 "dương: hồ sơ đầy đủ chỉ ở library-docs" env DIST_DIR="$T" bash "$C"
cp "$T/docs.js" "$T/assets/index-a.js"
t 1 "âm: hồ sơ đầy đủ lọt vào chunk entry" env DIST_DIR="$T" bash "$C"
cp "$T/one.js" "$T/assets/index-a.js"
t 1 "âm: một nửa hồ sơ lọt vào entry" env DIST_DIR="$T" bash "$C"
echo 'console.log(1)' > "$T/assets/index-a.js"; cp "$T/docs.js" "$T/assets/other-d.js"
t 1 "âm: hồ sơ ở chunk khác (không phải library-docs)" env DIST_DIR="$T" bash "$C"
rm "$T/assets/other-d.js"; head -c 50 /dev/null
t 2 "âm: không có thư mục dist" env DIST_DIR="$T/none" bash "$C"
echo "đạt $ok, lỗi $bad"; [ "$bad" -eq 0 ]
