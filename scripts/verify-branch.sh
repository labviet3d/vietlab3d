#!/usr/bin/env bash
# Kiểm toàn nhánh (dùng cho integration/ui-v2): bash scripts/verify-branch.sh [base-ref, mặc định origin/main]
# In một bảng kết quả THẬT (mỗi bước: đạt/KHÔNG đạt + số đo). Mã thoát 1 nếu bước nào trừ check-no-full-library không đạt.
cd "$(dirname "$0")/.." || exit 2
BASE="${1:-origin/main}"; fail=0; rows=()
run() { local name=$1; shift; local out; out=$("$@" 2>&1); local rc=$?; echo "$rc|$out"; }
step() { local name=$1 soft=$2; shift 2; local r rc out; r=$(run "$name" "$@"); rc=${r%%|*}; out=${r#*|}
  local info; info=$(echo "$out" | tail -2 | tr '\n' ' ' | cut -c1-150)
  if [ "$rc" -eq 0 ]; then rows+=("đạt        | $name | $info"); else rows+=("KHÔNG đạt  | $name | $info"); [ "$soft" = hard ] && fail=1; fi; }
step "tsc --noEmit" hard bash -c 'o=$(npx tsc --noEmit 2>&1); [ -z "$o" ] && echo "0 dòng lỗi" || { echo "$o" | head -5; exit 1; }'
step "npm test" hard bash -c 'npm test 2>&1 | grep -E "Test Files|Tests " ; npm test >/dev/null 2>&1'
step "vite build" hard bash -c 'rm -rf dist; npx vite build 2>&1 | grep -E "index-.*js|rror"; test -f dist/index.html'
step "size-guard dist (tổng)" hard bash scripts/ci-size-guard.sh dist
step "size-guard initial" hard env MAX_INITIAL_JS_BYTES="${MAX_INITIAL_JS_BYTES:-1100000}" bash scripts/ci-size-guard.sh initial
step "size-guard repo vs $BASE" hard bash scripts/ci-size-guard.sh repo "$BASE"
step "check-no-full-library (chưa chặn)" soft bash scripts/check-no-full-library.sh
printf '%s\n' "${rows[@]}"; [ "$fail" -eq 0 ] && echo "verify-branch: các bước bắt buộc đạt" || echo "verify-branch: CÓ bước bắt buộc KHÔNG đạt"; exit "$fail"
