#!/usr/bin/env bash
# Tự kiểm chế độ `repo` của ci-size-guard.sh (allowlist reports/) trong một repo git tạm. Chạy tay: bash scripts/ci-size-guard.repo.selftest.sh
set -u
G="$(cd "$(dirname "$0")" && pwd)/ci-size-guard.sh"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cd "$T" && git init -q && git config user.email t@t && git config user.name t && git commit -q --allow-empty -m base && BASE=$(git rev-parse HEAD)
mkdir reports; ok=0; bad=0
# t <mong đợi 0|1> <tên> <đường dẫn>: thêm tệp mới (nhỏ), commit, chạy guard, rồi gỡ commit đó.
t() { local want=$1 name=$2 f=$3; mkdir -p "$(dirname "$f")"; echo x > "$f"; git add -A; git commit -q -m c
  bash "$G" repo "$BASE" >/dev/null 2>&1; local got=$?
  if [ "$got" -eq "$want" ]; then ok=$((ok+1)); echo "ok   $name"; else bad=$((bad+1)); echo "FAIL $name (mã $got, mong $want)"; fi
  git reset -q --hard "$BASE"; }
t 0 "dương: reports/design.md" reports/design.md
t 0 "dương: reports/design-2d.md" reports/design-2d.md
t 0 "dương: reports/coder-1.md (luật cũ còn)" reports/coder-1.md
t 1 "âm: reports/design-3.md (chỉ đúng hai tên)" reports/design-3.md
t 1 "âm: reports/design.txt" reports/design.txt
t 1 "âm: reports/design-2d.md.bak" reports/design-2d.md.bak
t 1 "âm: reports/sub/design.md" reports/sub/design.md
t 1 "âm: reports/notes.md (luật cũ còn)" reports/notes.md
t 1 "âm: PNG ngoài vùng cho phép (luật cũ còn)" stray.png
echo "đạt $ok, lỗi $bad"; [ "$bad" -eq 0 ]
