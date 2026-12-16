#!/usr/bin/env bash
# Giới hạn kích thước và loại tệp (D22). Ngưỡng là GIẢ ĐỊNH, chỉnh sau 2 tuần đo.
#   scripts/ci-size-guard.sh dist            : tổng JS trong dist/assets <= MAX_JS_BYTES (chạy sau vite build)
#   scripts/ci-size-guard.sh repo <base-sha> : kiểm tệp thêm/sửa từ <base-sha> đến HEAD
set -euo pipefail
MAX_JS_BYTES="${MAX_JS_BYTES:-2097152}"      # 2,0 MiB
MAX_NEW_IMAGE_BYTES="${MAX_NEW_IMAGE_BYTES:-512000}" # 500 KB (ảnh thêm mới)
fail=0
err() { echo "::error::$*"; fail=1; }

mode="${1:-}"
case "$mode" in
  dist)
    [ -d dist/assets ] || { echo "Không có dist/assets: chạy vite build trước." >&2; exit 2; }
    total=$(find dist/assets -type f -name '*.js' -printf '%s\n' | awk '{s+=$1} END {print s+0}')
    echo "JS tổng: $total byte (ngưỡng $MAX_JS_BYTES)"
    [ "$total" -le "$MAX_JS_BYTES" ] || err "Tổng JS $total byte vượt ngưỡng $MAX_JS_BYTES."
    ;;
  repo)
    base="${2:-}"
    if [ -z "$base" ] || [[ "$base" =~ ^0+$ ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
      base="$(git rev-parse HEAD~1 2>/dev/null || git hash-object -t tree /dev/null)" # push đầu tiên/nhánh mới: so với commit trước
    fi
    echo "So sánh $base..HEAD"
    while IFS=$'\t' read -r status path rest; do
      [ -n "${path:-}" ] || continue
      [[ "$status" == R* ]] && path="$rest"
      case "$status" in D*) continue ;; esac
      # reports/ chứa báo cáo bàn giao của coder (AGENTS.md): chỉ cho reports/coder-<số>.md; mọi tệp khác trong reports/ bị chặn.
      if [[ "$path" == reports/* && ! "$path" =~ ^reports/coder-[0-9]+\.md$ ]]; then err "Không commit $path (reports/ chỉ nhận reports/coder-N.md)."; fi
      if [[ "$path" == *.png && "$path" != public/* && "$path" != docs/* ]]; then err "Ảnh PNG ngoài public/ và docs/: $path"; fi
      if [[ "$status" == A* && "$path" =~ \.(png|jpe?g|gif|webp|avif|bmp)$ ]]; then
        size=$(git cat-file -s "HEAD:$path")
        [ "$size" -le "$MAX_NEW_IMAGE_BYTES" ] || err "Ảnh thêm mới quá lớn ($size byte > $MAX_NEW_IMAGE_BYTES): $path"
      fi
    done < <(git diff --name-status -M "$base" HEAD)
    ;;
  *) echo "Cách dùng: $0 dist | repo <base-sha>" >&2; exit 2 ;;
esac
[ "$fail" -eq 0 ] && echo "size-guard: đạt" || { echo "size-guard: KHÔNG đạt" >&2; exit 1; }
