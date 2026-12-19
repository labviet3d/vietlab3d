# Brief: 3D đồng bộ với 2D (chủ dự án giao 2026-12-19: "tiến hành tiếp cho phần 3D")

Cố vấn thiết kế: `labviet-research`. Nền: 39 cảnh 3D mức 1–3 (tải trễ, rơi về 2D khi không WebGL/máy yếu, `?3d=1` ép bật), mức 4 chưa làm (Q14 mặc định: giữ 2D + chữ). Mục tiêu: 3D **kể cùng câu chuyện thao tác** như 2D (đã duyệt) và không nặng hơn máy yếu chịu được.

## Nguyên tắc
1. **Một dòng thời gian:** 3D dùng chung `phaseAt`/`pa` với 2D; mọi chuyển động là hàm tất định của `pa` (tua được, "Làm lại" về pa=0). Không dùng thời gian thực làm trạng thái.
2. **Cùng thao tác như 2D** (`planOf`): pa=0 chuẩn bị (chất rắn treo trên miệng, pipet/chai/thìa/kẹp trên miệng, đèn cồn xa), rồi thêm chất, rồi phản ứng.
3. **Rõ hơn đẹp:** một góc nhìn mặc định tốt (hơi chếch từ trên, thấy mặt thoáng + đáy), vật chính ≥60% khung, nhãn/chip của 2D dùng lại (không viết nhãn 3D riêng), tương phản nền–thủy tinh–chất lỏng ≥3:1 cho đường biên.
4. **Máy yếu:** `data-fx='0'` giảm instance/bọt/hạt, bỏ phản xạ/shadow, DPR ≤1,0; mức 2 mới bật Fresnel + shadow mềm. Tạm dừng render khi tab ẩn (đã có). Không GPU thật → báo `renderer.info` (calls, triangles) thay cho FPS và ghi "FPS chưa đo".

## Lô (thứ tự; mỗi lô verify-branch + ảnh 4 pha ≥6 cảnh sáng/tối + báo KB JS tăng ≤20 KB)
- **3D-1 Thả/rắc/rót/nhỏ giọt:** rắn thả (rơi gia tốc, gợn, chìm chậm), bột rắc (hạt InstancedMesh, chìm, lớp lắng dày dần), pipet nhỏ giọt, chai rót. Cùng `planOf` với 2D.
- **3D-2 Khí & kết tủa:** bọt theo bảng khí (`gas-map.json`, GASP), khói cuộn, sục khí ống chữ L; kết tủa 3 kiểu (bông/cục/mịn), hạt chỉ lắng khi lượng kết tủa đang đổi.
- **3D-3 Lửa & nhiệt:** đèn cồn/Bunsen vào từ xa, lửa giọt nước + lõi xanh, đáy ống trên chân lửa (không vào chất lỏng), hơi/nhiệt; kiềng cho cốc.
- **3D-4 Điện:** pin Zn–Cu, điện phân (electron/ion), cùng quy ước hướng đã ghi cho giáo viên.
- **3D-5 Chuẩn hóa & đo:** 39 cảnh dùng chung `quality` (0/1/2), `canUse3D`, rơi về 2D mượt (không nháy), bảng `renderer.info` mỗi cảnh, script ảnh chụp swiftshader (`?3d=1`), kiểm không rò bộ nhớ khi đổi thẻ 20 lần (geometry/texture dispose).

## Không làm (trừ khi chủ dự án đổi)
Mức 4 (Q14 mặc định 2D+chữ); 3D cho thí nghiệm tự do (D29); chữ/nhãn mới do AI viết; backend.

## Nghiệm thu
tsc/test/build/size-guard/check-no-full-library đạt; ảnh mỗi lô; ghi rõ FPS chưa đo nếu không GPU; danh sách cảnh 3D lệch với 2D (nếu còn). Q8 (chủ dự án mở trên máy thật) vẫn là cổng cuối.
