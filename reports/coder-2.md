# coder-2 — báo cáo tổng hợp 2D + 3D (cuối đợt tích hợp)
Nhánh `design/scenes-2d` (gộp `integration/ui-v2`). Chi tiết: `reports/coder-2-2d.md` (2D), `reports/coder-2-engine3d.md` (3D). Không push. FPS: chưa đo (không có GPU).
## 2D (`src/scene/2d/`)
- SVG, tham số hóa từ `scenes.json`, phủ 110/110 cảnh (test dựng cả 110 × 5 mức tiến trình), AmountVisual, reducedMotion, token `--scene-*`, chữ đo thật ≥17 px (nhãn tên, nhãn hiện tượng từ `tags`, pH từ `state.phenomena`).
- Phân biệt không màu: vân (dung dịch), chấm (rắn/kết tủa trắng), khung nét đứt (khí), bọt rỗng vs hạt thoi đặc, khói nét lượn, nhãn "đục/trong". Màu nhạt CÓ sắc giữ đúng sắc (sửa lỗi pha xanh nước).
- 7 vòng chấm bằng subagent do tôi chạy (mô phỏng AI, KHÔNG phải người dùng thật); lưới 110 ô cuối + giữa, ảnh stage thật 390 (sáng/tối) cho ~45 thẻ, 1280 thật chỉ ~6 thẻ.
## 3D (`src/scene/3d/`)
- 39 cảnh 3D (mức 1–2: 36; mức 3 thêm lô 8: HH10-HAL-008, HH11-NS-013, HH12-KLCT-013, có tủ hút theo hồ sơ). Mỗi cảnh có dải cảnh báo (test whitelist), không lượng/quy trình. HC-016, ROH-022, NIT-004 thử và bỏ (chất nhạt trong 3D gần như bình trống).
- 3D chỉ dùng khi máy đủ mạnh/`?3d=1`; không GPU → tự về 2D (flow-check đạt).
## Kiểm tra (da26732 + lô sau): tsc 0 lỗi, test đạt, build, size-guard (tổng JS ~2,03 MB / 2,5 MB), flow-check, offline-check (110 thẻ ngoại tuyến) đạt; verify-branch.sh đạt ở SHA cuối.
## Lỗi còn lại (không giấu)
- Vòng 8 (AI mô phỏng, do tôi chạy): lỗi cao là kết tủa trắng vẽ tối (do tôi gây ở vòng 7) → đã sửa ở f60f2f1, lưới 110 ô cuối xem lại một lượt, không thấy tác dụng phụ. Chuyển sang dữ liệu (đã thêm vào CSV): DH10-016 thiếu tag, DH11-015 'Na tan hết' còn cục, DH11-014 'chén sứ' vẽ cốc, HAL-007, CBHH-002.
- Ống/bình giống nhau chỉ khác nhãn do dữ liệu (CSV `reports/coder-2-2d-shots/du-lieu-thieu.csv`); lớp thứ hai DH10-003, khí HAL-007 thiếu dữ liệu.
- Bọt/hạt rất nhỏ ở ô nhỏ; chữ "vào/Nguồn" đã sửa nhưng chưa chấm lại; DH12-004 gương bạc vẽ cách điệu.
- 3D: chất nhạt/trong suốt gần vô hình; 3D mức 4 chưa làm; THREE.Clock cảnh báo console (từ @react-three/fiber).
## CHƯA kiểm
FPS và 3D trên GPU thật; thiết bị thật/trình duyệt khác Chromium; người dùng thật (3–5 học sinh, 1 giáo viên); 1280 px thật cho phần lớn thẻ; vòng chấm sau các sửa cuối của lô 11–12.
