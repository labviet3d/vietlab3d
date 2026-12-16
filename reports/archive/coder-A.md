# Báo cáo Coder A

- `src/engine/index.ts` thay stub bằng `computeReaction`, giữ nguyên chữ ký. Engine chặn đầu vào, cân bằng mol, tính chất dư và cập nhật lượng H₂ cùng phần Zn còn lại theo thời gian mô phỏng.
- `src/engine/index.test.ts` kiểm tra Zn dư, HCl dư, hai chất vừa đủ, ảnh hưởng của nhiệt độ, chặn hai biên và tiến trình đơn điệu.
- `reports/coder-A.md` ghi kết quả kiểm tra và các quy ước.

## Kiểm tra

- `npm test -- --no-cache` chạy thành công, 6/6 ca đạt. Cờ `--no-cache` tắt cache Vitest.
- `npx --no-install tsc --noEmit` chạy thành công, mã thoát 0.

## Quy ước và phần chưa kiểm tra

- Khi hai chất vừa đủ trong sai số dấu phẩy động, engine trả `limiting: 'Zn'` và lượng HCl dư bằng 0 vì kiểu dữ liệu yêu cầu chọn một chất giới hạn. Đầu vào `NaN` được đưa về biên dưới.
- Tốc độ được chuẩn hóa theo biên trên của nồng độ và nhiệt độ. Tiến trình tuyến tính kết thúc sau 15 giây mô phỏng ở tốc độ tối đa. Đây là mô hình định tính. Cần xem nhịp hoạt ảnh trong cảnh 3D khi tích hợp.
