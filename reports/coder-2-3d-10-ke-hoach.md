# coder-2: kế hoạch 3D-10, cảnh hậu quả mức 3–4 (CHỈ XEM, định tính) — BẢN NHÁP chờ research duyệt

Phạm vi: 40 thẻ mức ≥3 (L3 = 27, L4 = 13). 4 thẻ đã live từ trước (HAL-008, NS-013, IA-011, KLCT-013) giữ nguyên. 27 thẻ đã có cảnh 3D dựng sẵn sau cờ (READY_L34). 9 thẻ chưa có cảnh nền 3D: HAL-005, HAL-006, HAL-007, HC-016, NS-003, NS-014, ROH-022, CAB-003, NIT-004.
Quy tắc cứng: không số lượng, tỉ lệ, nồng độ, nhiệt độ, thứ tự thao tác, điều kiện tạo chất; không thanh trượt lượng/nhiệt độ; chỉ chỉnh CÁCH XEM (góc nhìn giới hạn, tốc độ phát, tua, bật/tắt lớp chú thích, 'xem lại'). Mọi khung có dải 'CHỈ MÔ PHỎNG – KHÔNG THỬ NGOÀI ĐỜI · tủ hút – giáo viên thực hiện'. Màu/hiện tượng chỉ lấy từ dữ liệu thẻ (`phen`, `hazard`, scenes.json); thiếu thì ghi du-lieu-thieu.csv, không tự bịa.

## Nhóm và cảnh (36 thẻ; 4 thẻ live nằm ngoài)
A. Bùng cháy/nổ (6): HAL-005 (H₂+Cl₂), CAB-003, NS-003, HC-016, NS-010, HC-017.
   Cảnh: chỉ HAL-005 (dữ liệu ghi 'có thể nổ'): lóe sáng ngắn + vòng sóng mờ, KHÔNG có mảnh vỡ/nắp văng. CAB-003 và HC-017 (chất dễ nổ khi khô): CHỈ chữ cảnh báo + cảnh chất rắn/kết tủa, KHÔNG vẽ nổ. NS-010 (S cháy), HC-016 (khí cháy được): lửa/khí theo dữ liệu. NS-003: tia lửa điện nhỏ, không nổ.
B. Khí/khói độc (13): HAL-001/002/003/004/009/010, NS-004/005/007/008/009/012, HC-019.
   Cảnh: cột khói/khí màu đúng dữ liệu (Cl₂ vàng lục, NO₂ nâu đỏ, I₂ tím, HBr/HCl sương trắng) bốc lên và bị tủ hút kéo lên; biểu tượng độc; khí không màu chỉ vệt mờ + nhãn. Không vẽ khí lan tới người.
C. Ăn mòn/phản ứng mãnh liệt (4): HAL-006 (F₂+nước), HAL-007 (HF ăn mòn thủy tinh), NS-014 (than hóa đường), HC-020 (nitro hóa).
   Cảnh: sôi/bắn tóe nhẹ TRONG phạm vi bình; mặt thủy tinh mờ dần; khối than đen phồng lên. Không có tia bắn ra ngoài tủ.
D. Sơ đồ công nghiệp (9): 6 reactor + 3 bình điện phân. Giữ cảnh sơ đồ hiện có + huy hiệu 'sơ đồ nhà máy, không thao tác'; không dựng cảnh hậu quả.
E. Nguy hiểm thấp/không cần cảnh hậu quả (4): CBHH-002, ROH-021, ROH-022, NIT-004: chỉ bật 3D thường + dải cảnh báo.

## Cần dựng (ước lượng của tôi, chưa đo)
- 3 hiệu ứng dùng chung: Flash (1 thẻ thật sự), Plume (13+), Etch/Spatter (4); + 1 dải cảnh báo 3D/2D dùng chung. JS tăng ước lượng 8–15 KB (chưa đo).
- Dựng cảnh nền cho 9 thẻ chưa có (jar/beaker/tube dùng lại); rồi bật theo TỪNG mã (cờ theo mã thay vì cờ toàn cục) để duyệt dần.
- Bảng 'loại hậu quả' mỗi thẻ (flash | plume | etch | none) là dữ liệu mới: đề xuất khóa `csq` trong scenes.json (vùng coder-1/dữ liệu), giáo viên duyệt; tôi chưa tự thêm.
- 'Giảm hiệu ứng': khung tĩnh + chữ; không hiệu ứng nhấp nháy mạnh (tránh >3 lần/giây).

## Tiến độ dự kiến: 6–7 ngày công đến trước 10/01 nếu bắt đầu 12/22 (chưa đo; gồm ảnh 4 pha sáng+tối, label3d-check, renderer.info).

## Cần research quyết
1. HAL-005 có được vẽ lóe nổ, hay chỉ chữ như CAB-003/HC-017? (mặc định của tôi: chỉ HAL-005 lóe, không mảnh vỡ trong khung.)
2. Có cần giáo viên duyệt bảng nhóm A–E trước khi bật live? (tôi đề nghị có.)
3. Bật theo từng mã (đề xuất) hay theo nhóm?
