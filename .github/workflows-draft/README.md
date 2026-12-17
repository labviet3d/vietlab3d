# Bản nháp CI (KHÔNG chạy: GitHub chỉ chạy `.github/workflows/`)

`ci-initial.patch`: thêm vào job `verify` một bước đo **JS tải ban đầu** (`scripts/ci-size-guard.sh initial`, các tệp .js mà `dist/index.html` tải ngay) và, dạng chú thích, bước `check-no-full-library.sh`. Ngưỡng tổng 2.097.152 B và bước `dist` không đổi.

Bật bằng MỘT thay đổi (cần chủ dự án chọn số; việc đặt biến Actions là cài đặt GitHub, do chủ dự án làm):
1. `git apply .github/workflows-draft/ci-initial.patch` (sửa `.github/workflows/ci.yml`).
2. Chủ dự án đặt biến Actions `MAX_INITIAL_JS_BYTES` = số byte (Settings → Secrets and variables → Actions → Variables). Chưa đặt hoặc để trống: bước chỉ IN số đo, không chặn. Hoặc thay `${{ vars.MAX_INITIAL_JS_BYTES }}` bằng số cố định trong ci.yml.
3. (scripts/check-no-full-library.sh nằm ở nhánh coder-1/lite-only, chưa vào main.) Sau khi giao diện hết import `library.json` đầy đủ (4 importer: ui/steps, ui/chat, ui/library-tab, scene/safety), bỏ dấu `#` ở bước `check-no-full-library.sh`.

Số tham chiếu (đo ở main 91114a8): initial = 719.195 B; ước lượng sau khi đổi 4 importer: 565.483 B. Chọn ngưỡng cao hơn số đo hiện tại một khoảng đệm (ví dụ +5%) rồi siết dần.
