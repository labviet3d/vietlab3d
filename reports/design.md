# labviet-design · D0 · 2026-12-17
Nhánh: design/experiments-ui   SHA mã: ea3c766f880c2d7115baecb3d5b02444c0fd08a3

## Việc đã làm
- Merge origin/main (3249afb) vào nền origin/coder-2/ui-u0; U0–U1 được giữ nguyên.
- Thêm React Aria Components 1.23.0 (Apache-2.0); peer range chấp nhận React 19, npm i không báo peer warning. `npm ls` xác nhận React/React DOM 19.3.1 và Vite 8.4.2.
- Kit có nút (React Aria Button), tabs (React Aria Tabs), nhãn nhóm chất và dải an toàn hiện cố định từ level 2; mỗi linh kiện có test và README trạng thái.
- Thêm trang xem ở `/?kit`, dùng token hiện có; có trạng thái hover/focus/disabled/error/loading để xem.
- Chỉ thay package.json để thêm đúng dependency và package-lock.json để khóa cây phụ thuộc; không đổi script, dependency hiện có hay vùng 1 khác.

## Số liệu thật
- `npm ci`: thêm 118 package, audit 119 package, 0 lỗ hổng.
- `npx tsc --noEmit`: đạt.
- `npm test`: 32 file, 171/171 test đạt.
- `npm run build`: đạt; Vite 8.4.2, 1.951 modules; JS 1,832,831 byte (gzip 483.99 kB).
- Baseline cùng SHA và dependency nhưng trước khi kit được import: 1,719,020 byte; kit tăng 113,811 byte (~111.1 KiB), dưới ngưỡng 150 KB. Tổng vẫn dưới 2 MiB.
- `scripts/ci-size-guard.sh dist`: `JS tổng: 1832831 byte (ngưỡng 2097152)`; `size-guard: đạt`.
- Giấy phép trong cây mới: Apache-2.0 (React Aria và các gói `@internationalized/*`, `@react-types/shared`, `@swc/helpers`), MIT (`aria-hidden`, `client-only`, `clsx`), 0BSD (`tslib`).
- Commit mã: ea3c766 `Add React Aria UI kit foundation`.

## Chưa kiểm chứng
- Chưa kiểm tra bằng trình đọc màn hình, trình duyệt khác, thiết bị thật hoặc người dùng thật; chưa chụp ảnh các kích thước/theme.
- Build có cảnh báo chunk JS vượt 500 kB; tổng JS vẫn đạt size-guard 2 MiB.
- `tslib` transitive mang giấy phép 0BSD, không nằm trong danh sách ví dụ MIT/Apache/ISC/OFL của brief.

## HỎI
- coder-1/research: xác nhận 0BSD của `tslib` được chấp nhận trong dependency review theo chính sách giấy phép của dự án.
- Không cần đổi hợp đồng dữ liệu. Chờ phản hồi về license trước lô D1 nếu dependency review yêu cầu thay đổi.
