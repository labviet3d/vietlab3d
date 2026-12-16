# Thiết kế lại cảnh thí nghiệm 2D · lô đầu

Nhánh: `design/scenes-2d` · SHA mã: `2fad8c2` · Đã merge `origin/main` tại `a563902` · Cơ sở ban đầu `74075a7`

## Ranh giới tệp trong `src/scene/`
- 2D được phép sửa: `scene2d-draw.ts`, `scene2d-view.tsx`, `scene2d.ts`, `scene2d.test.ts`.
- 3D khóa: `scene3d.tsx`, `scene3d.test.tsx`, `capability.ts`, `capability.test.ts`.
- An toàn khóa: `safety.tsx`; giữ nguyên hiển thị cảnh báo nguy hiểm.
- Dùng chung/chưa phân ranh giới, không sửa: `index.tsx`, `compute.ts`, `cases.ts`, `cases.test.ts`, `playback.ts`, `playback.test.ts`, `replay.ts`, `grains.ts`, `grains.test.ts`, `alcohol-lamp.tsx`, `tube-clamp.tsx`.
- Ngoài phạm vi: `src/core`, `src/data`, `src/chat`, `public/sw.js`, `package.json`/lockfile, `src/ui`, hợp đồng cảnh.

## Lựa chọn và thay đổi
- Giữ Canvas 2D sẵn có: vẽ đủ 110 cảnh, không thêm dependency/JS hay giấy phép; SVG sẽ đòi viết lại renderer và chưa có lợi ích đủ lớn cho lô này. Giới hạn: bitmap 760×340 không sắc nét như SVG khi phóng/in.
- Nền gỗ nâu có gradient đổi thành bề mặt lab xám trung tính; nhãn dùng Noto Sans đã nhúng; tắt chuyển động trang trí theo `prefers-reduced-motion` (có unit test).
- Không đổi hình học, trạng thái hóa học, nhãn nguy hiểm, dữ liệu/hợp đồng cảnh. Thay đổi nền và font áp dụng chung cho 110/110 cảnh.
- Cảnh đại diện đã chọn để duyệt trực quan: `HH10-HAL-001` (bình khí), `HH10-HAL-006` (cốc), `HH10-HAL-007` (ống nghiệm), `HH10-HAL-010` (bình cầu), `HH10-NLH-012` (đèn cồn), `HH11-CBHH-001` (bình phản ứng), `HH12-DP-008` (pin điện hóa), `HH11-CBHH-002` (2 ống nghiệm), `DH10-004` (3 cốc), `HH10-HAL-003` (tủ hút).

## Số liệu thật
- `npm ci`: 106 packages added, 0 vulnerabilities.
- `npx tsc --noEmit`: đạt sau merge.
- `npm test`: sau merge 29 file, 201 test đạt.
- `npm run build`: đạt; JS tổng 1,735,037 byte, size-guard ngưỡng 2,097,152 byte: đạt. Chunk `scene` 950.61 kB (gzip 253.37 kB), `index` 718.81 kB (gzip 182.61 kB); Vite cảnh báo chunk trên 500 kB.
- Test hiện có vẽ 110/110 cảnh ở 5 điểm thời gian; không phải duyệt thủ công bằng ảnh.

## Chấm và chưa kiểm chứng
- Ảnh 2 theme × 390/1280 px chưa chụp: worktree không có Chromium/Firefox hay Playwright/Puppeteer; do đó chưa có vòng chấm ảnh AI độc lập, chưa so ảnh trước/sau hoặc HTML legacy. Không trình bày đây là kiểm thử người dùng.
- Chưa kiểm tra tương phản trên màn thật/máy chiếu, chất rắn trắng/dung dịch không màu trong mọi cảnh, máy yếu, offline trên thiết bị.
- Chưa đo lợi ích SVG hay hiệu năng Canvas thực tế; không thêm thư viện hoạt ảnh.

## HỎI
- Quy tắc `scripts/ci-size-guard.sh repo` trên nhánh này hiện chỉ cho phép `reports/coder-N.md`, `reports/archive/**` và `reports/*-shots/**`; nó sẽ chặn tệp báo cáo bắt buộc `reports/design-2d.md`. Cần research/coder-1 nới allowlist hoặc hướng dẫn cách giữ báo cáo mà không sửa file ngoài vùng.
- Muốn hoàn tất lô ảnh/chấm khó tính cần môi trường có trình duyệt headless; xin research cho biết runner/browser chuẩn của dự án nếu có.
