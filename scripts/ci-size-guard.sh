#!/usr/bin/env bash
# Giới hạn kích thước và loại tệp (D22). Ngưỡng là GIẢ ĐỊNH, chỉnh sau 2 tuần đo (chưa đo máy yếu).
# 2026-12-17: chủ dự án duyệt nới trần TỔNG 2.097.152 → 2.500.000 B (tổng gồm cả chunk tải trễ) và bật trần JS TẢI BAN ĐẦU 1.100.000 B (đặt trong ci.yml).
#   scripts/ci-size-guard.sh dist            : tổng JS trong dist/assets <= MAX_JS_BYTES (chạy sau vite build)
#   scripts/ci-size-guard.sh initial         : JS TẢI BAN ĐẦU (script + modulepreload trong dist/index.html).
#       Không đặt MAX_INITIAL_JS_BYTES → chỉ in số đo, luôn đạt. Đặt MAX_INITIAL_JS_BYTES=<byte> → vượt thì lỗi (ci.yml đặt 1100000).
#   scripts/ci-size-guard.sh repo <base-sha> : kiểm tệp thêm/sửa từ <base-sha> đến HEAD
set -euo pipefail
MAX_JS_BYTES="${MAX_JS_BYTES:-2500000}"      # tổng JS trong dist/assets (cả chunk lazy); trước 2.097.152 (2,0 MiB)
MAX_NEW_IMAGE_BYTES="${MAX_NEW_IMAGE_BYTES:-512000}" # 500 KB (ảnh thêm mới, mọi nơi)
MAX_REPORT_ASSET_BYTES="${MAX_REPORT_ASSET_BYTES:-307200}" # 300 KB (tệp thêm mới trong reports/archive/** và reports/*-shots/**)
fail=0
err() { echo "::error::$*"; fail=1; }

mode="${1:-}"
case "$mode" in
  dist)
    [ -d "${DIST_DIR:-dist}/assets" ] || { echo "Không có ${DIST_DIR:-dist}/assets: chạy vite build trước." >&2; exit 2; }
    total=$(find "${DIST_DIR:-dist}/assets" -type f -name '*.js' -printf '%s\n' | awk '{s+=$1} END {print s+0}')
    echo "JS tổng: $total byte (ngưỡng $MAX_JS_BYTES)"
    [ "$total" -le "$MAX_JS_BYTES" ] || err "Tổng JS $total byte vượt ngưỡng $MAX_JS_BYTES."
    ;;
  initial)
    # Chỉ tính tệp .js được trang tham chiếu khi tải (thẻ <script src> và <link rel=modulepreload>); chunk import() động không tính.
    html="${DIST_DIR:-dist}/index.html"
    [ -f "$html" ] || { echo "Không có $html: chạy vite build trước." >&2; exit 2; }
    files=$(grep -oE '<(script|link)[^>]*>' "$html" | grep -E '<script|modulepreload' | grep -oE '(src|href)="[^"]+\.js"' | sed -E 's/^(src|href)="//; s/"$//' | sort -u)
    total=0
    for f in $files; do
      path="${DIST_DIR:-dist}/${f#/}"
      [ -f "$path" ] || { err "index.html tham chiếu $f nhưng không có tệp $path."; continue; }
      size=$(stat -c %s "$path"); total=$((total + size)); echo "  tải ban đầu: $f $size"
    done
    if [ -n "${MAX_INITIAL_JS_BYTES:-}" ]; then
      echo "JS tải ban đầu: $total byte (ngưỡng $MAX_INITIAL_JS_BYTES)"
      [ "$total" -le "$MAX_INITIAL_JS_BYTES" ] || err "JS tải ban đầu $total byte vượt ngưỡng $MAX_INITIAL_JS_BYTES."
    else
      echo "JS tải ban đầu: $total byte (chưa đặt MAX_INITIAL_JS_BYTES: chỉ đo)"
    fi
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
      # reports/: cho reports/coder-<số>[-tên].md, reports/archive/** và reports/*-shots/** (ảnh chụp báo cáo, kể cả PNG) với
      # điều kiện tệp THÊM MỚI <= MAX_REPORT_ASSET_BYTES; tệp đã có trong lịch sử không bị kiểm lại khi chỉ sửa. Mọi tệp khác trong reports/ bị chặn.
      allowed_report=0
      if [[ "$path" == reports/* ]]; then
        if [[ "$path" =~ ^reports/coder-[0-9]+(-[A-Za-z0-9_-]+)?\.md$ || "$path" =~ ^reports/design(-2d)?\.md$ || "$path" == reports/archive/* || "$path" =~ ^reports/[^/]*-shots/ ]]; then
          allowed_report=1
          if [[ "$status" == A* && "$path" != *.md ]]; then
            size=$(git cat-file -s "HEAD:$path")
            [ "$size" -le "$MAX_REPORT_ASSET_BYTES" ] || err "Tệp thêm mới trong reports/ quá lớn ($size byte > $MAX_REPORT_ASSET_BYTES): $path"
          fi
        else
          err "Không commit $path (reports/ chỉ nhận reports/coder-N[-tên].md, reports/design.md, reports/design-2d.md, reports/archive/** và reports/*-shots/**)."
        fi
      fi
      if [[ "$path" == *.png && "$path" != public/* && "$path" != docs/* && "$allowed_report" -eq 0 ]]; then err "Ảnh PNG ngoài public/, docs/ và reports/*-shots/: $path"; fi
      if [[ "$status" == A* && "$path" =~ \.(png|jpe?g|gif|webp|avif|bmp)$ ]]; then
        size=$(git cat-file -s "HEAD:$path")
        [ "$size" -le "$MAX_NEW_IMAGE_BYTES" ] || err "Ảnh thêm mới quá lớn ($size byte > $MAX_NEW_IMAGE_BYTES): $path"
      fi
    done < <(git diff --name-status -M "$base" HEAD)
    ;;
  *) echo "Cách dùng: $0 dist | initial | repo <base-sha>" >&2; exit 2 ;;
esac
[ "$fail" -eq 0 ] && echo "size-guard: đạt" || { echo "size-guard: KHÔNG đạt" >&2; exit 1; }
