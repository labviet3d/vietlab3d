# Thiết kế lại cảnh thí nghiệm 2D · lô 1

Nhánh: `design/scenes-2d` · SHA mã: `5fce41b56b08373780bb0d0c49176a04008d66e9` · đã merge `origin/main` tại `a563902` (bao gồm #14, #15, #18) · kiểm kê gốc `74075a7`

## Ranh giới trong `src/scene/`
- 2D được phép sửa: `scene2d-draw.ts`, `scene2d-view.tsx`, `scene2d.ts`, `scene2d.test.ts`.
- 3D khóa: `scene3d.tsx`, `scene3d.test.tsx`, `capability.ts`, `capability.test.ts`.
- An toàn khóa: `safety.tsx`; giữ nguyên hiển thị cảnh báo an toàn.
- Tệp dùng chung không sửa: `index.tsx`, `compute.ts`, `cases.ts`, `playback.ts`, `replay.ts`, `grains.ts`, `alcohol-lamp.tsx`, `tube-clamp.tsx`.
- Ngoài phạm vi/không sửa: `src/core`, `src/data`, `src/chat`, `public/sw.js`, `package.json`/lockfile, `src/ui`, hợp đồng cảnh, mã 3D.

## Đo hiện trạng và lựa chọn
- Trước đổi: renderer Canvas 346 dòng / 27,427 byte, 18 hàm vẽ, 43 màu hex cứng; `scene2d.ts` 52/2,739 byte; `scene2d-view.tsx` 86/4,562 byte.
- Chọn SVG React + token CSS sẵn có cho nền/kết cấu; giữ màu dung dịch/chất từ VisualState. Không thêm gói. SVG co giãn sắc nét, đổi theme theo token.
- Renderer sau đổi: 311 dòng / 26,775 byte, 19 khai báo hàm/hàm xuất, 0 màu hex cứng. Đo cô lập bằng Rolldown: minified 18,356 byte / gzip 6,205, so với Canvas 18,157 / 6,396 (raw +199, gzip −191). Đây không phải phép đo riêng chunk production.
- Giữ điều khiển, cảnh báo an toàn, dữ liệu/hợp đồng, 3D lazy-load và hỗ trợ `prefers-reduced-motion`; bổ sung SVG title/desc và nhãn chữ cho bóng đèn dẫn điện. Không đổi API.

## Lô cảnh và ảnh
- 10 cảnh đại diện: `HH10-HAL-001` (bình khí), `HH10-HAL-006` (cốc), `HH10-HAL-007` (ống nghiệm), `HH10-HAL-010` (bình cầu), `HH10-NLH-012` (đèn cồn), `HH11-CBHH-001` (bình phản ứng), `HH12-DP-008` (pin điện hóa), `HH11-CBHH-002` (hai ống nghiệm), `DH10-004` (ba cốc), `HH10-HAL-003` (tủ hút).
- Chụp đủ 40 trang riêng biệt: 2 theme × 390/1280 px × 10 cảnh; Playwright Chromium, không có lỗi pageerror. Bốn contact sheet trong `reports/design-2d-shots/round2-{light,dark}-{390,1280}.jpg`, mỗi file <82 KB (giới hạn 300 KB). Ảnh từng trang ở `/tmp/vietlab2d-captures/`.
- Chấm ảnh: vòng đầu nhầm montage thành bố cục trang; bỏ qua nhận xét đó. Vòng độc lập trên ảnh riêng ghi chữ nhỏ ở mobile, cảnh báo tủ hút chồng viền, bóng đèn chỉ phân biệt bằng màu. Đã tăng cỡ và đặt nền nhãn cảnh báo; thêm nhãn “Sáng/Tắt”. Ảnh cập nhật xác nhận hai chỉnh sửa hiển thị rõ ở 390 px. Khi rà soát console sau vòng ảnh, sửa key SVG trùng ở dây dẫn; chụp lại 40 ảnh sau sửa, không có pageerror hay console warning/error. Ảnh tĩnh không xác minh được thao tác/focus bàn phím.

## Số liệu thật
- `npm ci`: 106 packages added, 0 vulnerabilities.
- `npx tsc --noEmit`: đạt; `npm test`: 29 file, 201 test đạt.
- `npm run build`: đạt; tổng JS 1,735,283 byte, tăng 246 byte so với Canvas 1,735,037; size guard `dist` ngưỡng 2,097,152 byte: đạt. Mức tăng 246 byte, dưới trần 30 KB. Chunk scene 950.61 kB gzip 253.37 kB; index 719.05 kB gzip 182.29 kB. Vite còn cảnh báo chunk >500 kB (đã có ở nền trước đổi).

## Chưa kiểm chứng / HỎI
- Chưa thử thiết bị thật/máy chiếu, focus bàn phím, reduced-motion trên trình duyệt thật, máy yếu/offline, mọi màu chất rắn/dung dịch.
- Chưa kiểm thử người dùng; vòng ảnh không thay thế việc quan sát học sinh thao tác.
- `scripts/ci-size-guard.sh repo` không allowlist `reports/design-2d.md`, dù brief yêu cầu báo cáo này; chưa sửa script ngoài vùng. Xin research/coder-1 cập nhật allowlist hoặc hướng dẫn lưu báo cáo.
