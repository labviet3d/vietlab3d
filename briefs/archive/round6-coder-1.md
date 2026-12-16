# Vòng 6, coder-1 (engine + mức vi mô). Vùng ghi: src/engine/** , src/micro/** và reports/coder-1.md
Làm SAU vòng 4. Đọc AGENTS.md, src/contract.ts (có thêm `form?`), src/data/metals.ts (FORM_FACTOR, CHỈ ĐỌC). Không thêm thư viện; không chép code từ repo tham khảo.

A. DIỆN TÍCH BỀ MẶT (góp ý: vụn kim loại, viên nhỏ có diện tích lớn nên phản ứng nhanh hơn)
 1. Engine dùng `input.form ?? 'granule'` và FORM_FACTOR: nhân hệ số bề mặt vào tốc độ (S ~ FORM_FACTOR[form] * m^(2/3), giữ dạng m^(2/3) của vòng 4). Cùng khối lượng và điều kiện: bột nhanh hơn hạt, hạt nhanh hơn miếng.
 2. Hiệu chỉnh để Zn dạng hạt mặc định (1 mol/L, 50 mL, 1 g, 25 °C) vẫn xong ~20 s; bột không nhanh quá mức vô lý (xong >= 2 s ở mức nhanh nhất), miếng không chậm quá 60 s ở mặc định Zn. Ghi bảng thời gian xong (3 dạng x Mg/Zn/Fe, mặc định) vào báo cáo.
 3. Test: thứ tự bột < hạt < miếng về thời gian xong; mol H₂ cuối KHÔNG đổi theo dạng (chỉ tốc độ đổi); ca Cu không đổi.
B. CẤP ĐỘ VI MÔ (góp ý: thêm cấp độ vi mô mà mắt thường không thấy) trong src/micro/index.tsx, thay stub, giữ `export function Micro({input}: {input: ReactionInput})`. Đây là CẢNH RIÊNG (không chung hệ tọa độ với cảnh bàn thí nghiệm) chạy trong <Canvas> ở main.tsx.
 1. Bề mặt kim loại: lưới nguyên tử (InstancedMesh, màu theo METALS[metal].solidColor) ở đáy cảnh; dung dịch phía trên: ion H⁺ và Cl⁻ chuyển động nhiệt ngẫu nhiên (số ion theo cHCl, tốc độ chuyển động theo tempC), tổng tối đa ~200 đối tượng.
 2. Phản ứng (theo state.rate và znRemainingFrac từ computeReaction): khi H⁺ va vào bề mặt, nguyên tử kim loại rời mạng thành ion M^z+ (hiện 2 hạt e⁻ nhỏ chuyển sang H⁺), hai H hợp thành phân tử H₂ bay lên. Tốc độ va chạm/phản ứng tỉ lệ rate; lưới thưa dần theo znRemainingFrac.
 3. Cu (reacts=false): H⁺ va vào bề mặt rồi bật ra, lưới không đổi; chú thích "Cu không nhường electron cho H⁺".
 4. Nhãn (HTML overlay hoặc drei <Html>) tiếng Việt: tên hạt (ion H⁺, ion Cl⁻, nguyên tử Zn...), thước tỉ lệ động ghi cỡ ~nm và dòng cố định: "Mô hình trực quan hóa để quan sát, không theo đúng tỉ lệ thật."
 5. Nhẹ cho máy yếu: không tạo đối tượng mới mỗi khung hình; cập nhật ma trận instance tại chỗ.
Chạy `npm test`, `npx tsc --noEmit`, `npm run build`. Ghi reports/coder-1.md mục "Vòng 6" (bảng thời gian, test đã đổi, điều chưa kiểm tra bằng mắt).
