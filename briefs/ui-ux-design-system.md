# Thiết kế UI/UX: "Nhà khám phá nguyên tố" (đề xuất, chờ chủ dự án duyệt)

Chủ dự án chọn (16/12): cốt truyện **Nhà khám phá nguyên tố**; phong cách **sáng, phòng lab sạch, nhấn màu theo nhóm chất**; phạm vi **hệ thống thiết kế + làm lại 3 màn chính** (Thư viện, khung 5 bước, bàn thí nghiệm); các tab còn lại hưởng theo hệ thống. Chưa ai viết mã. Công cụ dùng để dựng tài liệu: bộ dữ liệu của skill ui-ux-pro-max (kết quả `--design-system` gợi ý mẫu portfolio, không phù hợp, nên chỉ lấy phần kiểm chứng được: cặp chữ Be Vietnam Pro + Noto Sans, bảng màu nền trung tính, danh mục kiểm trước khi giao) và phép tính tương phản WCAG do research tự chạy.

## 1. Cốt truyện (chiều sâu, nhưng không đổi nội dung khoa học)
**Tiền đề.** Bạn là *nhà khám phá* trên **Hải đồ Nguyên tố**: mỗi thí nghiệm là một *điểm đến* trên bản đồ, mỗi nhóm chất là một *vùng đất*. Mục tiêu: lập "nhật ký khám phá" cho từng điểm đến và mở dần bản đồ.

| Thành phần sản phẩm hiện có | Hình ảnh cốt truyện |
|---|---|
| Thư viện 110 thí nghiệm, lọc theo lớp/chủ đề | **Hải đồ**: vùng đất theo nhóm chất (Kim loại, Axit, Bazơ, Muối, Khí, Hữu cơ); lớp 8–12 là các *chuyến thám hiểm* |
| Khung 5 bước | **Nhật ký khám phá**: Giả thuyết (dự đoán) → Thực địa (quan sát) → Ghi chép (giải thích) → Phát hiện (kết luận) → Thử thách (vận dụng) |
| Tab Tiến độ (IndexedDB) | Bản đồ mở dần; **huy hiệu** gắn khung năng lực GDPT 2018 đã có trong dữ liệu (không tạo điểm số mới) |
| Mức nguy hiểm SAFE_DEMO → HIGH_RISK | **Vùng quan sát**: thí nghiệm nguy hiểm chỉ "xem qua mô phỏng", biểu tượng + chữ, không lượng, không quy trình |
| Tab Giáo viên, phiếu in, trình chiếu | **Chế độ trang nghiêm**: tắt lời dẫn truyện, chữ lớn, nền trắng (dùng cho máy chiếu và in) |
| Hỏi đáp (chatbot tầng 1) | **Sổ tay khám phá**: trả lời có dẫn nguồn; câu chưa đủ thông tin nói thẳng "chưa đủ thông tin" |

**Quy tắc cứng:** (1) lời dẫn truyện tách khỏi nội dung khoa học, tối đa 1 dòng mỗi màn, tắt được; (2) cốt truyện không bao giờ khuyến khích thử thí nghiệm nguy hiểm ngoài đời; không phần thưởng cho việc chọn mục nguy hiểm; (3) mọi số liệu, hiện tượng, phương trình vẫn do engine/dữ liệu tính, không do lời dẫn; (4) giọng văn: "bạn", thân thiện, không trẻ con; lớp 11–12 mặc định trang nghiêm hơn (khuyến nghị, chủ dự án chốt).

## 2. Hệ thống thiết kế

**Phong cách:** sáng, lưới rõ ràng (Swiss/Modernism nhẹ), khoảng trắng hào phóng; cảnh 2D/3D là điểm nhấn màu. Không dùng emoji làm biểu tượng; dùng SVG (bộ Lucide hoặc tương đương, kiểm giấy phép khi thêm).

**Chữ (hỗ trợ tiếng Việt, đã xác nhận trong bộ dữ liệu của skill):** tiêu đề *Be Vietnam Pro* 600–700, nội dung *Noto Sans* 400–500. Cỡ gốc 16px, dòng 1.5; chế độ trình chiếu ≥20px. **Phải nhúng sẵn (tự lưu tệp woff2 cắt tập tiếng Việt), không gọi CDN**, vì demo chạy offline; kiểm giấy phép và dung lượng khi thêm (giấy phép OFL: chưa xác minh, coder-2 kiểm trước).

**Màu nền và chữ (đề xuất):** nền `#F8FAFC`, thẻ `#FFFFFF`, chữ `#0F172A`, chữ phụ `#475569`, viền `#CBD5E1`, chính `#1E3A5F`, nhấn `#A16207`.
**Màu nhóm chất** (mỗi màu có bản đặc để nút/huy hiệu và bản nền nhạt 10% để thẻ; chữ trên nền nhạt dùng bản đậm hơn):

| Nhóm | Đặc | Trắng trên đặc | Chữ cùng màu trên nền nhạt |
|---|---|---|---|
| Axit | `#C2410C` | 5,2 | 4,3 (dùng bản đậm `#9A3412`) |
| Bazơ | `#1D4ED8` | 6,7 | 5,5 |
| Kim loại | `#475569` | 7,6 | 6,3 |
| Muối | `#0F766E` | 5,5 | 4,6 |
| Khí | `#7E22CE` | 7,0 | 5,7 |
| Hữu cơ | `#15803D` | 5,0 | 4,2 (dùng bản đậm `#166534`) |
| Nguy hiểm | `#B91C1C` | 6,5 | 5,2 |
Tương phản tính bằng công thức WCAG của research (chưa đo trên màn hình/máy chiếu thật). **Màu không bao giờ là cách duy nhất**: mỗi nhóm có biểu tượng và nhãn chữ; mức nguy hiểm luôn có chữ.

**Khoảng cách:** thang 4/8px; bo góc 8/12px; bóng đổ 2 mức. **Chuyển động:** 150–250 ms, tôn trọng `prefers-reduced-motion`; chuyển động chỉ để chỉ ra thay đổi trạng thái (mở thẻ, sang bước kế), không trang trí.
**Truy cập:** tương phản chữ ≥4,5:1; vùng chạm ≥44px; focus rõ ràng; điều hướng bàn phím đầy đủ; nhãn cho nút chỉ có biểu tượng; không phụ thuộc hover.
**In và máy chiếu:** CSS in đen trắng, không dựa vào màu nền nhạt; chế độ trình chiếu chữ lớn, tương phản ≥7:1 cho nội dung chính.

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
| U4 | Chế độ trang nghiêm, in, tab còn lại theo token | in thử, trình chiếu |
Mỗi bước: ảnh chụp trước/sau, số test thật, không đổi hợp đồng dữ liệu, một PR nhỏ. Đóng băng tính năng giao diện **13/01/2027** để dành 10 ngày kiểm thử trước Demo Day (23/01).

## 5. Đánh giá và rủi ro
- Chưa có người dùng thật nào xem: đề xuất thử với 3–5 học sinh và 1 giáo viên sau U2; ghi lại số liệu thay vì cảm nhận.
- Rủi ro: làm giao diện lấn thời gian sửa lỗi lõi; cốt truyện làm nội dung khoa học bị hiểu sai; phông/ảnh làm bản build nặng (build hiện ≈1,7 MB JS, ngưỡng size-guard 2,0 MB, cần theo dõi); không có GPU nên hiệu năng 3D mới là cảm nhận.
- Chưa kiểm chứng: giấy phép phông và biểu tượng; tương phản thực trên máy chiếu; mức chấp nhận của giáo viên với cốt truyện; lớp 8–9 chưa có nội dung trong dữ liệu (thư viện chỉ có lớp 10–12), nên chuyến thám hiểm lớp 8–9 chưa dùng được.
