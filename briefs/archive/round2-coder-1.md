# Vòng 2, coder-1 (engine). Vùng ghi: src/engine/** và reports/coder-1.md
Vòng 1 đã xong: engine có 6 test đạt. Đọc PLAN.md, src/contract.ts, reports/coder-A.md.
1. Thêm test: bảo toàn (nH2Max = min(nZn, nHCl/2)), excess đúng chất và đúng mol, rate tăng đơn điệu theo cHCl và tempC, progressAt(0) = 0 và progressAt(rất lớn) = nH2Max, NaN/Infinity ở mọi trường đầu vào bị chặn.
2. Đọc src/scene và src/ui (CHỈ ĐỌC) xem chúng dùng engine có đúng contract không; ghi phát hiện vào báo cáo, không sửa.
3. Đề xuất trong báo cáo: cách biểu diễn trường hợp "vừa đủ" (hiện trả limiting='Zn', excess 0) có cần đổi contract không. Không tự đổi contract.
Chạy `npm test` và `npx tsc --noEmit`. Ghi reports/coder-1.md.
