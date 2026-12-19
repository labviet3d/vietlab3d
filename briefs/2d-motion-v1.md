# Brief: hiệu ứng động 2D theo hành động thật (chủ dự án yêu cầu 2026-12-19)

Trạng thái: ĐÃ GIAO coder-2 (2D) và coder-1 (giao diện). Ảnh phản hồi: Mg + nước nóng trên đèn cồn; hai ống acid/base kết tủa; Zn + CuSO₄.

## Vấn đề chủ dự án nêu
1. **Mg + nước nóng (đèn cồn):** lửa và kim loại chưa trực quan; đèn cồn đặt sát ống ngay từ đầu. Muốn **khoảng cách ban đầu giữa ống và đèn**, rồi đưa lửa vào khi bắt đầu.
2. **Hai ống kết tủa (acid, base):** hiện ra bột/hạt ngay. Muốn đúng thao tác: **acid nhỏ giọt, base nhỏ giọt**, kết tủa hình thành từ chỗ giọt rơi.
3. **Zn + CuSO₄:** muốn **thả kim loại từ trên xuống**, có **chuyển động của dung dịch** (gợn sóng, nước dâng, khuấy màu), "không giống AI".
Áp dụng nguyên tắc **hiệu ứng đơn giản nhưng đúng logic thực tế** cho toàn bộ 2D (110 thẻ).

## Mô hình thời gian (dùng chung 2D/3D qua `phaseAt`, kéo thanh trượt phải đúng)
Tiến độ `pa ∈ [0,1]` chia ba đoạn, mọi hiệu ứng là hàm tất định của `pa` (không dùng thời gian thực rời rạc, để tua được và "Làm lại" về trạng thái ban đầu):
- **Chuẩn bị (pa=0):** chưa thêm gì: chất rắn cầm/treo phía trên miệng ống (kẹp/thìa), pipet/burette ở phía trên miệng ống với giọt hình thành ở đầu, đèn cồn **cách ống** (khe ≥ 0,6 lần đường kính ống), chưa có lửa vào ống.
- **Thêm chất (0 < pa ≤ ~0,3):** thao tác vật lý, rồi chạm mặt chất lỏng.
- **Phản ứng (~0,3 → 1):** hiện tượng theo dữ liệu thẻ.

## Quy tắc từng loại thao tác (từ dữ liệu có sẵn, không bịa hóa học)
| Thao tác | Chuyển động bắt buộc |
|---|---|
| **Thả chất rắn** (kim loại, cục, bột) | rơi từ trên miệng ống theo trọng lực (tăng tốc, ease-in), chạm mặt: **gợn sóng tròn lan** + mực dâng nhẹ + vài giọt bắn nhỏ, rồi **chìm/nổi** theo dữ liệu (nổi nếu thẻ nói nổi), bọt bắt đầu **sau khi chạm**; bột: rắc thành vệt mảnh rơi chậm, không rơi cả cục |
| **Nhỏ giọt chất lỏng** (acid, base, thuốc thử) | giọt hình thành ở đầu pipet/burette (phình, thắt, rơi), rơi thẳng, gợn sóng; **mỗi giọt** để lại **dải màu lan** từ chỗ rơi xuống rồi hòa đều; số giọt hiển thị theo `pa` (không xả liên tục); mực chất lỏng dâng từng chút |
| **Rót chất lỏng** (thể tích lớn) | cốc nghiêng, **dòng chảy** mảnh vào ống, mực dâng, bọt khí nhỏ cuốn theo; kết thúc khi đủ thể tích |
| **Kết tủa** | KHÔNG có hạt ngay: **đục (mây) mờ hình thành quanh chỗ giọt rơi**, lan ra, dày dần; sau đó **bông/hạt mịn lắng xuống** đáy, lớp lắng dày lên; màu từ dữ liệu; kết tủa tan (dư base/acid) thì mây mỏng dần và trong lại |
| **Đun nóng** | đèn cồn **cách ống lúc đầu**; khi bắt đầu, **đèn trượt vào / ống hạ xuống** vùng lửa (hoặc lửa phóng to), ngọn lửa 3 lớp có dao động nhẹ; chất lỏng **nóng dần**: bọt nhỏ ở đáy → bọt lớn, **hơi nước bay** khi sôi, ánh nhiệt trên miệng ống; ống kẹp ở 2/3 |
| **Sủi khí** | bọt sinh **từ bề mặt chất rắn** (kim loại sủi mạnh nhỏ dần theo tiến độ), bay lên theo đường lệch nhẹ, tụ hàng bọt ở mặt, nổ vỡ; khí thoát ra miệng ống nếu dữ liệu nói |
| **Đổi màu** | màu lan từ chỗ chất mới vào (không đổi cả khối cùng lúc) rồi đồng đều; có thể tua |
| **Cháy/lửa/khói** | ngọn lửa 3 lớp dao động; khói/hơi có dải bay lên, mờ dần |
| **Chuẩn độ** | giọt từ burette, mực burette tụt theo giọt, màu chỉ thị lóe rồi mất khi lắc, đổi bền ở điểm tương đương |
| **Điện hóa/pin** | điện cực, chiều electron/ion bằng chấm chạy chậm theo chiều đúng (dữ liệu), số vôn lấy từ dữ liệu |

## Ràng buộc
- **Không bịa hóa học:** chỉ dựng chuyển động từ trường dữ liệu đã có của thẻ (chất, hiện tượng, pha). Thẻ chưa có thông tin cách thêm chất (rắn/giọt/rót) → ghi `reports/coder-2-2d-shots/du-lieu-thieu.csv` và dùng mặc định rõ ràng nhẹ nhất (ví dụ rót), không suy diễn.
- Hóa chất độc/nổ (mức 3–4): chuyển động chỉ minh họa, không đưa lượng/quy trình; giữ dải cảnh báo.
- Tất định theo `pa` (tua được); `prefers-reduced-motion`: bỏ chuyển động, hiện trạng thái đầu/cuối rõ; không vẽ khi ẩn/đứng yên; JS ≤20 KB mỗi lô.
- Không phá bố cục sân khấu của coder-1 (nút, HUD, chip).

## Lô làm việc (coder-2)
- **M1:** thư viện chuyển động dùng chung (rơi vật rắn + gợn sóng, giọt/pipet, rót, đục lan, lắng) trong `src/scene/2d`; thử 3 thẻ chủ dự án nêu: Mg + nước nóng (đèn cồn cách xa rồi vào), hai ống acid/base kết tủa (nhỏ giọt), Zn + CuSO₄ (thả từ trên xuống, dung dịch gợn). Ảnh 4 pha (0; 0,15; 0,5; 1) mỗi thẻ + video/gif ngắn hoặc chuỗi khung. **Chủ dự án duyệt hướng trước khi áp rộng.**
- **M2:** áp theo nhóm: kim loại + acid; kết tủa; khí/đốt/tủ hút; chuẩn độ/điện hóa. Đo lại 110 thẻ (vật/svg, chữ ≥14 px, nhãn trong khung, tương phản).
- **M3:** rà thẻ thiếu dữ liệu thao tác, danh sách cho giáo viên; đối chiếu 3D (cùng `pa`).
