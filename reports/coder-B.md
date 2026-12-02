# Coder B — Cảnh 3D và giao diện

## Tệp đã sửa

- `src/scene/index.tsx` dựng bàn, ống nghiệm thủy tinh, cột dung dịch theo thể tích, mảnh Zn thu nhỏ theo tiến độ và bọt khí bằng `InstancedMesh`. Dùng ánh sáng, `OrbitControls` và khởi động lại tiến độ khi một trong bốn giá trị đầu vào đổi.
- `src/ui/index.tsx` và `src/ui/controls.css` hiển thị bốn thanh trượt theo hợp đồng, bảng kết quả từ `computeReaction` và phương trình. Khi hai chất vừa đủ, bảng hiển thị cả hai chất hết và không có chất dư.
- `src/ui/controls.test.tsx` kiểm tra bốn khoảng giá trị và phương trình khi kết xuất giao diện.
- `reports/coder-B.md` ghi kết quả bàn giao.

## Kiểm tra

- `npx tsc --noEmit` thành công sau khi thêm khai báo kiểu Vite cho import CSS.
- `npm run build -- --outDir /tmp/chemquest-coder-b-dist --emptyOutDir` thành công. Dùng thư mục tạm để tránh ghi vào `dist/` của dự án. Vite cảnh báo gói JavaScript vượt 500 kB sau khi rút gọn.
- `npm test` thành công với 7 kiểm thử trên 2 tệp.
- `npm run dev -- --host 127.0.0.1 --strictPort` gặp `listen EPERM`. Chromium headless cũng bị sandbox chặn khi thử mở bản build từ tệp tạm.

Chưa xác minh bằng mắt độ trong của ống nghiệm, hoạt ảnh bọt, thao tác xoay và bố cục trên màn hình hẹp.
