# coder-2 · Sprint 3 · S3.3 vẽ nốt khóa 2D + đối chiếu legacy · 2026-12-16
Nhánh: coder-2/s3-ui (trên coder-1/s3-integration b6615af)   Commit mã: 607150e
## Đã làm
- Bảng đếm khóa (số thẻ dùng) → vẽ nốt: gz 11, ck/cc 6, flp 6, b1/b2 5, glc 4, tp 4, fs 2, mir 2, et/spk/st/mb/el(+bu)/vo/ac 1; cấp cảnh: hood 18, rc/rl 6, pin 1. Đã vẽ cả 44 khóa trừ `burette` (1 thẻ DH11-006): legacy scene.js cũng không vẽ khóa này nên bỏ.
- Viết lại bộ vẽ theo hình học legacy: 1 canvas 760×340 mỗi cảnh (như legacy), mọi kiểu bình, giá/kẹp, đèn cồn, nhiệt kế, bóng đèn dẫn điện, nguồn + điện cực, cầu muối + vôn kế, lò phản ứng có nhãn, tủ hút.
- Thẻ HH11-NS-008/009: vào khung 5 bước (có cảnh 2D) và nút "Mở bàn thí nghiệm 3D" ở bước Quan sát.
## Số liệu thật (chạy lại sau 607150e)
- `npx tsc --noEmit`: No errors found · `npm test`: 20 file, 100/100 · `npm run build`: đạt
- Chrome headless (CDP, swiftshader): 110/110 thẻ ra cảnh 2D ở 3 mốc, 0 lỗi console; nút bàn 3D của NS-008 mở đúng "cu-hno3-conc".
## Đối chiếu legacy (ảnh: reports/coder-2-shots/s0–s7.png, trái = legacy, phải = bản mới; 53 thẻ)
- Chạy legacy scene.js trong headless: chỉ **53/110** cảnh có trong `data-scenes.js`; 57 cảnh còn lại (DH*) legacy sinh lúc chạy nên **không có ảnh gốc để so** (chỉ tự duyệt, xem rare-keys.png).
- Khớp tốt: màu/mức chất lỏng, khí, kết tủa, khói, lửa, lò phản ứng, điện phân, nhiều bình, tủ hút.
- Khác biệt đã biết: (1) không có mặt thoáng/viền kính 3D mức cao, bóng đổ dưới bình; (2) ngọn lửa đèn khí/burner nhỏ hơn legacy; (3) kết tủa chỉ dạng sóng, không phân bông/vón cục/mịn; (4) không có hiệu ứng trộn hai dung dịch, rót/nhỏ giọt (thuộc ops); (5) bọt không đổi theo loại khí; (6) nền bàn có vân gỗ legacy không vẽ; (7) cảnh căn giữa canvas (legacy để chỗ cho nhãn bên phải, nhãn dùng danh sách HTML).
## Tự duyệt 110 thẻ × 3 mốc (reports/coder-2-shots/all-110/, 5 MB, không commit; commit: sheets + metrics ≈ 1,7 MB)
- Không có thẻ trống (ít điểm ảnh nhất 3040 px/ cảnh, là cảnh burner). 8 thẻ giống nhau giữa mốc 0 và 2: NLH-012, HC-015, DH12-017 (ngọn lửa chỉ ở mốc giữa), HAL-008, KLCT-013, DH11-009, DH12-006, DH12-018 (màu quay về ban đầu) — đúng theo dữ liệu, không phải lỗi.
- Mới xem tay bằng mắt: 53 cảnh (so legacy) + 7 cảnh khóa hiếm; **chưa xem tay từng ảnh** của ~50 cảnh DH còn lại.
## Thay đổi hợp đồng
không
## Chưa kiểm chứng
- FPS chưa đo; chưa thử GPU thật, máy yếu, trình duyệt khác Chrome. Vòng lặp vẽ chạy ở mọi khung hình khi đang phát (chưa tối ưu).
- Bàn phím/trình đọc màn hình: canvas có aria-label, chưa thử với trình đọc thật. Chưa in thật.
## Cần từ phiên khác / chủ dự án
- Giáo viên/chủ dự án xem s0–s7.png và duyệt độ giống; chọn có làm 7 khác biệt trên không.
- S3.6 (3D) chưa làm trước 01/01.
