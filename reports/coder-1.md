# coder-1 · CI/CD (nhánh coder-1/ci, từ coder-1/s3-integration) · 2026-12-16
Nhánh: coder-1/ci   Commit: ba2fbe0 (+ báo cáo). Chưa push, chưa PR, chưa đổi cài đặt GitHub.
## Đã làm
- .github/workflows/ci.yml (jobs verify, size-guard), codeql.yml (job codeql, PR vào main + thứ Hai hằng tuần), dependency-review.yml (job dependency-review, fail-on-severity high, chặn GPL/AGPL), .github/dependabot.yml (npm + github-actions, hằng tuần, minor/patch gom, major PR riêng), .nvmrc (22.22.3), scripts/ci-size-guard.sh. Tên job khớp tên check bắt buộc trong thiết kế.
- permissions mặc định contents: read; chỉ job codeql có security-events: write.
- SHA action tra thật bằng gh api (tag → commit, kiểm lại bằng /commits): checkout v7.0.1 3d3c42e5aac5ba805825da76410c181273ba90b1; setup-node v7.2.0 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce; upload-artifact v7.0.2 cf430e030ddbb5b0abf93d22962f4752f3646cd9; dependency-review-action v5.0.1 bbc44d14a204704ccc493733616cd1e93a0321ec; codeql-action v4.39.7 536ab0cf61cdc964bbc218ac93b5274e7c297b2c. Không có TODO.
## Node
engines trong node_modules: vite 8.4.0 ^20.19||>=22.12; vitest 5.1.2 ^22.12||^24||>=26; typescript 7.0.2 >=16.20; giao nhau: 22.12+, 24, 26+. CHỈ đã chạy thật trên 22.22.3 (máy này): tsc 0 lỗi, test 24 file 122/122, vite build đạt. Node 24/26 chưa chạy thử (không có sẵn).
## Chạy thử cục bộ (checkout sạch, npm ci từ lockfile: 0 lỗ hổng)
tsc --noEmit sạch; npm test 122/122; vite build đạt, JS tổng 1.706.318 byte (1,63 MiB; ngưỡng giả định 2.097.152); ci-size-guard.sh dist đạt; thử ngưỡng 1000 → báo lỗi, exit 1. Chế độ repo: thử âm tính (PNG ngoài public/, ảnh 600 KB thêm mới, reports/notes.md) bị chặn, reports/coder-1.md và public/*.png đúng quy tắc; base SHA toàn số 0 rơi về HEAD~1. YAML của 4 tệp hợp lệ (PyYAML). actionlint không có trên máy: chưa chạy (cần tải công cụ ngoài, chưa hỏi).
## PHÁT HIỆN QUAN TRỌNG
Chạy size-guard repo với base = merge-base với main trên nhánh hiện tại thì KHÔNG đạt: reports/ đang có tệp ngoài reports/coder-N.md (reports/archive/*, coder-2-demo.md, coder-2-shots/*.png, metrics.json). PR đầu tiên sẽ đỏ. Cần chủ dự án/research quyết: (a) coder-2 bỏ ảnh/tệp phụ khỏi git (hoặc chuyển ra ngoài repo), (b) nới quy tắc cho reports/archive/** và reports/*-shots/, hoặc (c) chỉ chặn tệp MỚI thêm lớn. Tôi giữ đúng quy tắc trong thiết kế và chưa nới.
## Chưa kiểm chứng
Chưa chạy trên GitHub thật (CodeQL, dependency-review, cache setup-node, build-mode: none, deny-licenses cần dependency graph bật). Ngưỡng size là giả định. size-guard chỉ kiểm tệp thêm/sửa, không quét lịch sử.
