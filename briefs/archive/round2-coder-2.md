# Vòng 2, coder-2 (cảnh + giao diện). Vùng ghi: src/scene/**, src/ui/** và reports/coder-2.md
Vòng 1 đã xong: build và 7 test đạt, nhưng chưa ai xem bằng mắt. Đọc PLAN.md, reports/coder-B.md.
1. Giao diện: bố cục dùng được trên màn hình hẹp (điện thoại/laptop nhỏ), nhãn thanh trượt có đơn vị và giá trị hiện tại, nút "Làm lại" để chạy lại hoạt ảnh từ đầu.
2. Cảnh: cho Lab tải nhẹ hơn (ví dụ giới hạn số bọt tối đa, dùng dpr hợp lý); không đổi cách gọi `Lab({input})` và `Controls({input,onChange})`.
3. Nếu máy bạn mở được trình duyệt thì xem bằng mắt (ống nghiệm, bọt, màu); nếu không, ghi rõ "chưa xem bằng mắt".
Chạy `npx tsc --noEmit`, `npm test`, `npm run build`. Ghi reports/coder-2.md.
