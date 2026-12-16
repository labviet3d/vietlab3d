# Thiết kế CI/CD, ruleset, Dependabot (đề xuất, chờ chủ dự án duyệt)

Chưa áp dụng gì lên GitHub. Mọi tệp YAML dưới đây là **bản nháp**; chỉ coder-1 (vùng hạ tầng) viết vào `.github/` sau khi chủ dự án duyệt, và chỉ chủ dự án (hoặc research khi được phép bằng `gh api`) đổi cài đặt repo.

## Hiện trạng (kiểm 16/12/2026 bằng `gh`, chỉ đọc)
Repo công khai `labviet3d/vietlab3d`, quyền của người dùng hiện tại: ADMIN. Chưa có workflow, chưa có `dependabot.yml`, chưa có ruleset. Có branch protection cũ của `main`: 1 phê duyệt, bắt buộc code owner, huỷ phê duyệt cũ khi đẩy mới, `enforce_admins` tắt, cấm force-push. `CODEOWNERS`: một người dùng sở hữu tất cả. Scripts: `dev`, `build` (= `tsc --noEmit && vite build`), `test` (= `vitest run`).

## Quyết định của chủ dự án (16/12)
| # | Quyết định |
|---|---|
| D19 | Coder mở PR từ **tài khoản của chủ dự án**, chủ dự án tự ra quyết định merge |
| D20 | Demo chạy cục bộ trên laptop, **không triển khai** lên dịch vụ ngoài |
| D21 | Dependabot: hằng tuần, gom nhóm, `npm` và `github-actions`, không tự merge |
| D22 | Kiểm tra bắt buộc: tsc + test + build; CodeQL + dependency review; quét secret; giới hạn kích thước build/ảnh |

## Hệ quả cần nói thẳng
- GitHub **không cho tác giả tự phê duyệt PR của mình**. Với D19, quy tắc "1 phê duyệt + code owner" của branch protection cũ sẽ chặn mọi merge trừ khi admin bỏ qua. Đề xuất: **thay** branch protection cũ bằng một ruleset, đặt số phê duyệt bắt buộc = 0, bù bằng kiểm tra CI bắt buộc, PR bắt buộc, đóng luồng bình luận, cấm force-push và xoá nhánh. Chủ dự án vẫn phải đọc diff trước khi bấm merge; đây là kiểm soát bằng quy trình, không phải bằng máy.
- Khi có người thứ hai có quyền ghi, đổi số phê duyệt lên 1 và giữ `CODEOWNERS`; không cần viết lại workflow.
- Không triển khai nghĩa là không cần secret, không token ngoài `GITHUB_TOKEN`.

## Ruleset đề xuất cho `main` (nhánh mặc định)
- Chặn xoá nhánh, chặn force-push.
- Bắt buộc PR (0 phê duyệt, D19); bắt buộc đóng mọi luồng bình luận.
- Bắt buộc trạng thái kiểm tra `verify`, `codeql`, `dependency-review`, `size-guard` đạt, nhánh phải cập nhật với `main`.
- Danh sách bỏ qua: trống (không ai được bỏ qua, kể cả admin); nếu kẹt khẩn cấp, tắt tạm ruleset rồi bật lại và ghi vào `PLAN.md`.
- Bật secret scanning và push protection (cài đặt repo, miễn phí cho repo công khai).
Cần kiểm lại: tên kiểm tra bắt buộc phải khớp đúng tên job; kiểm bằng PR thử trước khi bật cưỡng chế (chế độ "Evaluate" nếu có).

## Workflow `ci.yml` (nháp)
```yaml
name: ci
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }
concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<SHA>          # ghim SHA, Dependabot cập nhật
      - uses: actions/setup-node@<SHA>
        with: { node-version-file: .nvmrc, cache: npm }   # .nvmrc: coder-1 xác nhận phiên bản đang chạy được
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm test
      - run: npx vite build
      - uses: actions/upload-artifact@<SHA>   # build dùng cho demo cục bộ
        with: { name: dist, path: dist, retention-days: 7 }
  size-guard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<SHA>
        with: { fetch-depth: 0 }
      - run: scripts/ci-size-guard.sh   # xem bên dưới
```
`size-guard` (đề xuất, ngưỡng là **giả định chưa đo**): tổng JS trong `dist/assets` ≤ 2,0 MB (hiện 1,6 MB, coder-2 báo); tệp ảnh thêm mới > 500 KB bị chặn; không commit `reports/` hay `*.png` ngoài `public/` và `docs/`. Ngưỡng chỉnh sau 2 tuần đo.

## `codeql.yml` và `dependency-review`
- CodeQL: ngôn ngữ `javascript-typescript`, chạy trên PR vào `main` và hằng tuần; `permissions: security-events: write`. Miễn phí cho repo công khai (cần xác minh gói hiện hành).
- `actions/dependency-review-action` trên PR, chặn khi có lỗ hổng mức cao hoặc giấy phép không cho phép (danh sách giấy phép: chủ dự án chốt, mặc định chặn GPL/AGPL).

## Quét secret
Dùng **secret scanning + push protection của GitHub** (cài đặt, không cần workflow). Cảnh báo: `gitleaks/gitleaks-action` có thể đòi giấy phép khi repo thuộc tổ chức (chưa xác minh); nếu cần chặn trong CI, chạy binary gitleaks bằng lệnh trong job thay vì action. Quy tắc cứng giữ nguyên: không đưa khóa vào repo hay bundle.

## `dependabot.yml` (nháp)
```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly, day: monday }
    open-pull-requests-limit: 5
    groups:
      minor-patch: { update-types: [minor, patch] }
    labels: [dependencies]
    commit-message: { prefix: "deps" }
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly, day: monday }
    groups:
      actions: { patterns: ["*"] }
    labels: [dependencies]
    commit-message: { prefix: "ci" }
```
Bản nâng **major** (React, three, vite, typescript, vitest) đến thành PR riêng, không gom; xử lý sau Demo Day. Trước Demo Day (23/01/2027): **đóng băng** nâng cấp, chỉ nhận bản vá bảo mật.

## Lộ trình áp dụng (mỗi bước cần duyệt)
1. Chủ dự án duyệt tài liệu này (D19–D22 và ruleset 0 phê duyệt).
2. coder-1 viết `ci.yml`, `codeql.yml`, `dependabot.yml`, `.nvmrc`, `scripts/ci-size-guard.sh` trên nhánh riêng; chạy thử tại máy bằng `act` hoặc lệnh tương đương nếu có; báo log thật. Không push khi chưa có phê duyệt.
3. Chủ dự án mở PR đầu tiên vào `main`; xem CI chạy thật; sửa tới khi xanh.
4. Chủ dự án (hoặc research, sau khi được cho phép bằng văn bản) tạo ruleset ở chế độ đánh giá, kiểm tên check, rồi bật cưỡng chế và gỡ branch protection cũ.
5. Bật secret scanning/push protection; kiểm tab Security.
6. Ghi kết quả vào `PLAN.md`.

## Rủi ro và điều chưa kiểm chứng
- Tên kiểm tra bắt buộc sai sẽ chặn mọi merge: kiểm trước bằng PR thử.
- Phiên bản Node phù hợp với vite 8 / typescript 7 chưa xác minh bởi research; coder-1 xác nhận.
- Giới hạn Actions và CodeQL cho repo công khai trong tổ chức: chưa đọc trang hiện hành.
- 0 phê duyệt giảm kiểm soát so với hiện tại; chấp nhận vì D19, ghi lại để xem lại khi có thêm người.
- Dependabot: chưa biết tần suất PR thực tế; theo dõi 2 tuần.
