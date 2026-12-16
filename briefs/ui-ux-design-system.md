# Thiết kế UI/UX: "Nhà khám phá nguyên tố" (đề xuất, chờ chủ dự án duyệt)

Chủ dự án chọn (16/12): cốt truyện **Nhà khám phá nguyên tố**; phong cách **sáng, phòng lab sạch, nhấn màu theo nhóm chất**; phạm vi **hệ thống thiết kế + làm lại 3 màn chính** (Thư viện, khung 5 bước, bàn thí nghiệm); các tab còn lại hưởng theo hệ thống. **Cập nhật 16/12 theo chủ dự án:** màu dịu, không chói, dễ nhìn cho mọi người; **chỉ có hai theme: sáng và tối** (không có chế độ giọng "trang nghiêm" theo lớp; trình chiếu và in là tính năng riêng, không phải theme); đóng băng giao diện **10/01/2027** và nhắc chủ dự án vào ngày đó. Chưa ai viết mã. Công cụ dùng để dựng tài liệu: bộ dữ liệu của skill ui-ux-pro-max (kết quả `--design-system` gợi ý mẫu portfolio, không phù hợp, nên chỉ lấy phần kiểm chứng được: cặp chữ Be Vietnam Pro + Noto Sans, bảng màu nền trung tính, danh mục kiểm trước khi giao) và phép tính tương phản WCAG do research tự chạy.

## 1. Cốt truyện (chiều sâu, nhưng không đổi nội dung khoa học)
**Tiền đề.** Bạn là *nhà khám phá* trên **Hải đồ Nguyên tố**: mỗi thí nghiệm là một *điểm đến* trên bản đồ, mỗi nhóm chất là một *vùng đất*. Mục tiêu: lập "nhật ký khám phá" cho từng điểm đến và mở dần bản đồ.

| Thành phần sản phẩm hiện có | Hình ảnh cốt truyện |
|---|---|
| Thư viện 110 thí nghiệm, lọc theo lớp/chủ đề | **Hải đồ**: vùng đất theo nhóm chất (Kim loại, Axit, Bazơ, Muối, Khí, Hữu cơ); lớp 8–12 là các *chuyến thám hiểm* |
| Khung 5 bước | **Nhật ký khám phá**: Giả thuyết (dự đoán) → Thực địa (quan sát) → Ghi chép (giải thích) → Phát hiện (kết luận) → Thử thách (vận dụng) |
| Tab Tiến độ (IndexedDB) | Bản đồ mở dần; **huy hiệu** gắn khung năng lực GDPT 2018 đã có trong dữ liệu (không tạo điểm số mới) |
| Mức nguy hiểm SAFE_DEMO → HIGH_RISK | **Vùng quan sát**: thí nghiệm nguy hiểm chỉ "xem qua mô phỏng", biểu tượng + chữ, không lượng, không quy trình |
| Tab Giáo viên, phiếu in, trình chiếu | Giữ nguyên tính năng; trình chiếu tắt lời dẫn truyện và phóng chữ; phiếu in đen trắng (không phải theme) |
| Hỏi đáp (chatbot tầng 1) | **Sổ tay khám phá**: trả lời có dẫn nguồn; câu chưa đủ thông tin nói thẳng "chưa đủ thông tin" |

**Quy tắc cứng:** (1) lời dẫn truyện tách khỏi nội dung khoa học, tối đa 1 dòng mỗi màn, tắt được; (2) cốt truyện không bao giờ khuyến khích thử thí nghiệm nguy hiểm ngoài đời; không phần thưởng cho việc chọn mục nguy hiểm; (3) mọi số liệu, hiện tượng, phương trình vẫn do engine/dữ liệu tính, không do lời dẫn; (4) giọng văn: "bạn", thân thiện, không trẻ con; cùng một giọng cho mọi lớp (chủ dự án không chọn chế độ riêng theo lớp).

## 2. Hệ thống thiết kế

**Phong cách:** sáng, lưới rõ ràng (Swiss/Modernism nhẹ), khoảng trắng hào phóng; cảnh 2D/3D là điểm nhấn màu. Không dùng emoji làm biểu tượng; dùng SVG (bộ Lucide hoặc tương đương, kiểm giấy phép khi thêm).

**Chữ (hỗ trợ tiếng Việt, đã xác nhận trong bộ dữ liệu của skill):** tiêu đề *Be Vietnam Pro* 600–700, nội dung *Noto Sans* 400–500. Cỡ gốc 16px, dòng 1.5; chế độ trình chiếu ≥20px. **Phải nhúng sẵn (tự lưu tệp woff2 cắt tập tiếng Việt), không gọi CDN**, vì demo chạy offline; kiểm giấy phép và dung lượng khi thêm (giấy phép OFL: chưa xác minh, coder-2 kiểm trước).

**Hai theme, mặc định theo hệ điều hành (`prefers-color-scheme`), người dùng đổi tay và nhớ lựa chọn.** Màu dịu: nền không trắng tinh, không dùng màu bão hoà cao. Dùng biến CSS để đổi theme.

| | Theme sáng | Theme tối |
|---|---|---|
| Nền / thẻ | `#F7F8FA` / `#FFFFFF` | `#12161C` / `#1B212A` |
| Chữ / chữ phụ | `#1F2933` (13,9) / `#52606D` (6,1) | `#E6EAF0` (15,0) / `#A9B4C2` (8,6) |

**Màu nhóm chất (tương phản chữ cùng màu trên nền, tính bằng WCAG):**

| Nhóm | Sáng | Tr. phản | Tối | Tr. phản |
|---|---|---|---|---|
| Axit | `#B5532B` | 4,7 | `#E08A5E` | 6,9 |
| Bazơ | `#3F63B8` | 5,4 | `#8AA7E8` | 7,6 |
| Kim loại | `#5B6B7B` | 5,2 | `#A3B0BE` | 8,2 |
| Muối | `#1F7A74` | 4,8 | `#5FC2B8` | 8,6 |
| Khí | `#7A55B5` | 5,2 | `#B79CE8` | 7,7 |
| Hữu cơ | `#3F7D4E` | 4,6 | `#7FC08F` | 8,5 |
| Nguy hiểm | `#B3362F` | 5,7 | `#F08A84` | 7,5 |

Trong theme sáng: chữ trắng trên nền màu đặc đạt 4,9–6,0; trong theme tối: chữ `#12161C` trên màu đặc đạt 6,9–8,6.

**Giới hạn thật của màu (phải tuân thủ):** mô phỏng mù màu (Machado) cho thấy một số cặp màu gần như không phân biệt được: theme sáng khoảng cách màu (CIE76) thấp nhất là 1 (Bazơ/Khí, protanopia), 3 (Muối/Hữu cơ, tritanopia), 5 (Kim loại/Muối, deuteranopia); theme tối thấp nhất 4–8. Vì vậy **màu chỉ là tín hiệu phụ**: mỗi nhóm có biểu tượng khác hình và nhãn chữ, mức nguy hiểm luôn có chữ; không dùng màu làm cách duy nhất phân biệt. Các số trên là tính toán của research, chưa kiểm trên màn hình hay máy chiếu thật, chưa thử với người mù màu.

**Khoảng cách:** thang 4/8px; bo góc 8/12px; bóng đổ 2 mức. **Chuyển động:** 150–250 ms, tôn trọng `prefers-reduced-motion`; chuyển động chỉ để chỉ ra thay đổi trạng thái (mở thẻ, sang bước kế), không trang trí.
**Truy cập:** tương phản chữ ≥4,5:1; vùng chạm ≥44px; focus rõ ràng; điều hướng bàn phím đầy đủ; nhãn cho nút chỉ có biểu tượng; không phụ thuộc hover.
**In và máy chiếu:** CSS in đen trắng, không dựa vào màu nền nhạt; trình chiếu chữ lớn, dùng theme sáng hoặc tối đều phải giữ tương phản chữ chính ≥7:1 (đã đạt: sáng 13,9, tối 15,0).

## 3. Ba màn chính

1. **Thư viện (Hải đồ).** Lưới thẻ theo vùng đất; lọc lớp/nhóm chất/mức nguy hiểm; thẻ hiển thị tên IUPAC + tên thường gọi, biểu tượng nhóm, trạng thái (chưa khám phá / đã xem / hoàn thành), cảnh báo mức nguy hiểm bằng chữ. Trạng thái rỗng và lỗi có lời hướng dẫn.
2. **Khung 5 bước (Nhật ký khám phá).** Thanh tiến trình 5 chặng dạng hành trình, mỗi chặng một câu hỏi dẫn dắt; bước Quan sát chiếm phần lớn màn hình; phản hồi đúng/sai nói rõ vì sao, không chấm điểm hù dọa.
3. **Bàn thí nghiệm (2D/3D).** Cảnh là trung tâm, điều khiển gọn (thời gian, tốc độ, làm lại); nhãn chất và hiện tượng đọc được; chuyển 2D/3D rõ ràng, máy yếu tự rơi về 2D kèm giải thích; cảnh báo an toàn là dải chữ cố định, không popup che cảnh.

## 4. Kế hoạch triển khai cho coder-2 (chỉ khi chủ dự án duyệt; vùng 2)
| Bước | Việc | Xong khi |
|---|---|---|
| U0 | Token CSS (màu, chữ, khoảng, bo, bóng), nhúng phông, bộ biểu tượng SVG | không đổi bố cục; test/build giữ nguyên |
| U1 | Thư viện (Hải đồ) + thẻ | ảnh chụp 3 cỡ màn; bàn phím; chạy offline |
| U2 | Khung 5 bước (Nhật ký) | luồng 5 bước chạy; đọc được trên máy chiếu |
| U3 | Bàn thí nghiệm + dải an toàn | 2D/3D chuyển đổi; không che cảnh |
| U4 | Công tắc theme sáng/tối (nhớ lựa chọn), in, tab còn lại theo token | cả hai theme đạt tương phản; in thử, trình chiếu |
Mỗi bước: ảnh chụp trước/sau, số test thật, không đổi hợp đồng dữ liệu, một PR nhỏ. Đóng băng tính năng giao diện **10/01/2027** (chủ dự án chọn) để dành 13 ngày kiểm thử trước Demo Day (23/01). **Nhắc chủ dự án vào 10/01/2027** (xem `PLAN.md`).

## 5. Đánh giá và rủi ro
- Chưa có người dùng thật nào xem: đề xuất thử với 3–5 học sinh và 1 giáo viên sau U2; ghi lại số liệu thay vì cảm nhận.
- Rủi ro: làm giao diện lấn thời gian sửa lỗi lõi; cốt truyện làm nội dung khoa học bị hiểu sai; phông/ảnh làm bản build nặng (build hiện ≈1,7 MB JS, ngưỡng size-guard 2,0 MB, cần theo dõi); không có GPU nên hiệu năng 3D mới là cảm nhận.
- Chưa kiểm chứng: giấy phép phông và biểu tượng; tương phản thực trên máy chiếu; mức chấp nhận của giáo viên với cốt truyện; lớp 8–9 chưa có nội dung trong dữ liệu (thư viện chỉ có lớp 10–12), nên chuyến thám hiểm lớp 8–9 chưa dùng được.
