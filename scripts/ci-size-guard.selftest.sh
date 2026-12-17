#!/usr/bin/env bash
# Tự kiểm chế độ `initial` và `dist` (trần tổng mặc định 2.500.000 B) của ci-size-guard.sh bằng dist giả trong thư mục tạm. Chạy tay: bash scripts/ci-size-guard.selftest.sh
set -u
G="$(cd "$(dirname "$0")" && pwd)/ci-size-guard.sh"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/assets"; head -c 1000 /dev/zero > "$T/assets/index-a.js"; head -c 300 /dev/zero > "$T/assets/vendor-b.js"; head -c 5000 /dev/zero > "$T/assets/lazy-c.js"
cat > "$T/index.html" <<H
<html><head><script type="module" crossorigin src="/assets/index-a.js"></script>
<link rel="modulepreload" crossorigin href="/assets/vendor-b.js"><link rel="stylesheet" href="/assets/x.css"></head></html>
H
ok=0; bad=0
t() { local want=$1 name=$2; shift 2; "$@" >/dev/null 2>&1; local got=$?; if [ "$got" -eq "$want" ]; then ok=$((ok+1)); echo "ok   $name"; else bad=$((bad+1)); echo "FAIL $name (mã $got, mong $want)"; fi; }
export DIST_DIR="$T"
t 0 "chỉ đo khi chưa đặt ngưỡng (lazy-c 5000 B không tính)" bash "$G" initial
[ "$(bash "$G" initial | grep -oE 'ban đầu: [0-9]+' | tail -1)" = "ban đầu: 1300" ] && { ok=$((ok+1)); echo "ok   tổng = 1000 + 300"; } || { bad=$((bad+1)); echo "FAIL tổng khác 1300"; }
t 0 "dương: ngưỡng 1300 đúng bằng" env MAX_INITIAL_JS_BYTES=1300 bash "$G" initial
t 1 "âm: ngưỡng 1299 bị chặn" env MAX_INITIAL_JS_BYTES=1299 bash "$G" initial
sed -i 's#vendor-b.js#thieu.js#' "$T/index.html"
t 1 "âm: index.html trỏ tới tệp không có" bash "$G" initial
t 2 "âm: không có index.html" env DIST_DIR="$T/none" bash "$G" initial
# trần tổng mặc định 2.500.000: đúng bằng → đạt; hơn 1 byte → lỗi; MAX_JS_BYTES ghi đè được
D2=$(mktemp -d); mkdir -p "$D2/assets"; head -c 2500000 /dev/zero > "$D2/assets/a.js"
t 0 "dist dương: tổng đúng 2.500.000 B" env DIST_DIR="$D2" bash "$G" dist
head -c 1 /dev/zero > "$D2/assets/b.js"
t 1 "dist âm: tổng 2.500.001 B" env DIST_DIR="$D2" bash "$G" dist
t 0 "dist: MAX_JS_BYTES ghi đè (3.000.000)" env DIST_DIR="$D2" MAX_JS_BYTES=3000000 bash "$G" dist
t 2 "dist âm: không có dist/assets" env DIST_DIR="$D2/none" bash "$G" dist
rm -rf "$D2"
echo "đạt $ok, lỗi $bad"; [ "$bad" -eq 0 ]
