# Vòng 3, coder-1 (engine): sửa tốc độ hoạt ảnh quá chậm. Vùng ghi: src/engine/** và reports/coder-1.md
Đọc AGENTS.md, PLAN.md, src/contract.ts, src/engine/index.ts, reports/coder-1.md.

VẤN ĐỀ (leader đã tính): rate = (cHCl/3)*2^((tempC-80)/10) chuẩn hóa theo mốc 3 mol/L, 80 °C; progressAt chạy xong sau 15/rate giây.
Hệ quả: mặc định (1 mol/L, 25 °C) rate = 0,007, xong sau ~34 phút, cảnh có 1 bọt, gần như đứng yên. 17 test hiện tại không bắt được.

YÊU CẦU
1. Giữ nguyên contract: `rate` vẫn 0-1, tăng đơn điệu theo cHCl và tempC (vẫn mô hình ĐỊNH TÍNH, giữ ghi chú shortcut). Không sửa contract.ts.
2. Đổi cách chuẩn hóa/ánh xạ để hoạt ảnh nhìn được ở mọi vị trí thanh trượt:
   - thời gian phản ứng xong (progressAt tới nH2Max) khoảng 5 giây ở mức nhanh nhất (3 mol/L, 80 °C), khoảng 20 giây ở mặc định (1 mol/L, 25 °C), không quá 60 giây ở mức chậm nhất (0,1 mol/L, 20 °C);
   - rate không nhỏ hơn khoảng 0,1 ở bất kỳ đầu vào hợp lệ nào (để cảnh luôn có vài bọt); gợi ý: ánh xạ log của hệ số tốc độ vào [0,1] hoặc dùng sàn.
   Thử công thức bạn chọn bằng số trước, ghi bảng 4 điểm (mặc định, nhanh nhất, chậm nhất, 1 mol/L 50 °C) vào báo cáo.
3. progressAt vẫn: đơn điệu, nH2(0)=0, nH2(rất lớn)=nH2Max, znRemainingFrac đúng như cũ (về 0 nếu Zn hết, về mức Zn dư nếu HCl hết).
4. Cảnh dùng `rate` để đặt số bọt (ceil(rate*24)) và tốc độ nổi. Đừng sửa src/scene; chỉ báo trong báo cáo nếu thấy cảnh cần chỉnh theo rate mới.
5. Thêm test: thời gian hoàn thành của 3 mốc trên nằm trong khoảng yêu cầu; rate >= 0,1 trên lưới các đầu vào hợp lệ; thứ tự tăng đơn điệu theo cHCl và tempC. Sửa test cũ nếu nó khẳng định công thức rate cũ (ví dụ `warm.rate = 2*cool.rate`), và nói rõ trong báo cáo test nào đã đổi và vì sao.
Chạy `npm test` và `npx tsc --noEmit`. Ghi reports/coder-1.md (mục "Vòng 3": công thức mới, bảng 4 điểm, test đã đổi, điều chưa kiểm tra).
