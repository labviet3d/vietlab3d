# Kế hoạch tích hợp giao diện v2 (2D + 3D + khung giao diện + lượng chất)

Ngày 17/12/2026. Chủ dự án chọn (17/12): MỘT giao diện duy nhất, mã tách module; bộ máy 3D theo Bench, lấp dần; bộ vẽ 2D SVG mới tham số hóa cho 110 thẻ; tích hợp bằng nhánh chung + hợp đồng module; ưu tiên khi thiếu thời gian: giao diện > 2D > lượng chất > 3D. Mốc đóng băng giao diện 10/01/2027, Demo Day 23/01/2027.

## 1. Kiến trúc module (hợp đồng)
Mọi phần nhận CÙNG một trạng thái từ lõi tất định; không phần nào tự tính hóa học.
- **Lõi** (`src/core`, `src/data`, coder-1): `VisualState`, `AmountVisual` (cuối phản ứng), `adjustables/computeWith`, dữ liệu `library-lite` + docs tải trễ.
- **Sân khấu thí nghiệm** `ExperimentStage` (`src/ui`, labviet-design): chọn bộ vẽ, chứa dải cảnh báo an toàn, thanh thời gian, nút 2D/3D, bảng Lượng chất, ghi chú pha. Là MỘT thành phần; 2D và 3D chỉ là hai bộ vẽ cắm vào.
- **Bộ vẽ 2D** (`src/scene/2d/`, labviet-design-2D): thành phần `Scene2D`, SVG, dụng cụ + chất tham số hóa theo dữ liệu, màu từ token `--scene-*`.
- **Bộ máy 3D** (`src/scene/3d/`, coder-2): `Scene3D`, tổng quát hóa Bench (đèn cồn, kẹp, camera, hạt, bọt) đọc cấu hình từ dữ liệu cảnh; 19 cảnh hiện có chuyển sang bộ máy này trước, mở rộng dần.
- **Sổ đăng ký cảnh** (`src/scene/registry.ts`, coder-2 giữ, hai phiên Codex duyệt): ánh xạ mã thí nghiệm → {có 2D, có 3D + cấu hình}. Giao diện chỉ đọc sổ này để bật/tắt nút 3D.
- Giao diện chung của bộ vẽ (props tối thiểu, coder-2 viết `src/scene/contract.ts` chỉ chứa kiểu, 2 phiên Codex phản biện): `itemId`, `state` (VisualState hoặc AmountVisual), `progress 0..1`, `size`, `reducedMotion`, `onReady`. Màu và nét lấy từ token; không bộ vẽ nào import `src/ui`.
- Ranh giới cấm: `src/scene/**` không import `src/ui/**`; `src/ui/**` chỉ vào `src/scene` qua `contract.ts` + registry; `src/core` không biết gì về giao diện. Bộ vẽ 3D tải trễ (lazy).
- An toàn: dải cảnh báo do `ExperimentStage` hiển thị (một nơi duy nhất) đọc mức từ dữ liệu; không bộ vẽ nào được che hay bỏ. Lượng chất chỉ mức 1; mức ≥2 khóa.

## 2. Nhánh và quy trình
- Nhánh chung `integration/ui-v2` (từ `main`), research giữ. Mỗi phiên làm trên nhánh của mình, **gộp `origin/integration/ui-v2` vào nhánh mình (tự giải xung đột phần của mình)**, báo SHA; research đưa SHA đó vào nhánh chung (nhanh-tiến). Theo thứ tự đến; nhánh nào đến sau gộp lại bản mới của nhánh chung. Không ai sửa vùng của phiên khác khi giải xung đột; nghi ngờ thì hỏi research.
- Mỗi lần nhánh chung đổi, chạy `tsc`, test, build, `size-guard` (cả tổng lẫn JS tải ban đầu), 3 kích thước × 2 theme chụp ảnh. Một PR duy nhất vào `main` khi nhánh chung chạy ổn; chủ dự án tự duyệt và merge.
- Ngưỡng JS (chủ dự án duyệt hướng bật trần JS tải ban đầu và nới trần tổng; số do research đề xuất, chưa đo máy yếu): JS tải ban đầu ≤ 1.100.000 byte, tổng ≤ 2.500.000 byte; siết lại theo số đo thật sau khi giao diện ổn. `labviet-design` phải đạt ban đầu ≤ ngưỡng bằng tải trễ (React.lazy) và import từng linh kiện.

## 3. Mốc đề xuất (chưa ai cam kết; điều chỉnh theo tiến độ thật)
- M1 (21/12): nhánh chung v0 chạy: khung giao diện mới (thư viện, sân khấu, công tắc sáng/tối) + bộ vẽ 2D mới cho ~10 cảnh + 19 cảnh 3D hiện có qua sổ đăng ký + `library-lite` toàn bộ.
- M2 (28/12): bảng Lượng chất nối API thật (17-18 thẻ mức 1); 2D mới phủ 110 thẻ (tham số hóa); bộ máy 3D khung (Bench tổng quát) với 5 cảnh chuyển sang.
- M3 (05/01): 2D tinh chỉnh tay 20-30 cảnh phổ biến; 3D 12-19 cảnh trên bộ máy mới; vòng chấm khó tính toàn bộ; sửa lỗi.
- M4 (10/01): ĐÓNG BĂNG giao diện, PR duy nhất vào `main`; sau đó chỉ sửa lỗi; thử với 3-5 học sinh + 1 giáo viên trước 23/01.
Nếu trễ: cắt theo thứ tự ưu tiên ngược (3D trước, rồi lượng chất, rồi 2D tinh chỉnh tay); 2D tham số hóa 110 thẻ là đường lùi.

## 4. Chưa kiểm chứng / rủi ro
Bộ máy 3D tổng quát chưa ai dựng (rủi ro lớn nhất); khả năng 3D không phủ rộng trước 10/01; hiệu năng máy yếu và FPS 3D chưa đo; React Aria nặng chưa rõ nguồn byte; nhóm chất và khoảng/lượng mặc định và 6 hằng số hóa học chờ giáo viên; ba phiên song song dễ xung đột; chưa người thật nào dùng thử.
