# Báo cáo vòng 2 · coder-1

## Thay đổi

- `src/engine/index.test.ts` thêm 10 ca Vitest. Các ca kiểm tra lượng H₂ tối đa theo `min(nZn, nHCl / 2)`, chất dư và số mol dư ở cả hai nhánh, hai mốc của `progressAt`, và tốc độ tăng đơn điệu theo từng biến `cHCl` và `tempC`. Mỗi trường đầu vào được thử riêng với `NaN`, `-Infinity` và `Infinity`, đối chiếu trạng thái và tiến trình với giá trị biên tương ứng.
- `reports/coder-1.md` ghi kết quả và đề xuất từ lần đọc mã tích hợp.

## Đối chiếu contract

- `src/ui/index.tsx` dùng đúng bốn trường và khoảng giá trị của `ReactionInput`. UI đọc kết quả từ engine và hiển thị “Zn và HCl” cùng “Không có” khi `excess.mol === 0`.
- `src/scene/index.tsx` dùng đúng các trường `solutionColor`, `rate`, `nH2Max` và kết quả `progressAt`. Cảnh tính tiến trình theo giây và đặt lại thời gian khi một trong bốn đầu vào thay đổi. Chiều cao dung dịch và kích thước Zn ban đầu dùng trực tiếp `input.vHCl` và `input.mZn`, nên có thể lệch với kết quả đã chặn biên của engine nếu sau này có nguồn đầu vào ngoài thanh trượt. Luồng hiện tại khởi tạo giá trị hợp lệ và giới hạn bằng thanh trượt.

## Trường hợp vừa đủ

Giữ contract hiện tại cho demo. Nên ghi rõ trong contract rằng `excess.mol === 0` biểu thị hai chất vừa đủ và khi đó `limiting: 'Zn'` cùng `excess.species: 'HCl'` là giá trị quy ước. Nếu sau này có consumer cần biểu diễn trạng thái này trực tiếp, cân nhắc thêm nhánh `limiting: 'both'` và `excess: null`, rồi cập nhật các consumer và test cùng lúc.

## Xác minh

- `npm test -- --no-cache` đạt 17/17 test trên 2 tệp. Cờ `--no-cache` tắt cache Vitest.
- `npx tsc --noEmit` thoát mã 0.
- Đối chiếu cảnh và UI qua mã nguồn. Phần hiển thị WebGL chưa được kiểm tra trong trình duyệt.

## Vòng 3

- `src/engine/index.ts` chuẩn hóa log cơ số 2 của hệ số tương đối. Sau khi chặn biên đầu vào, đặt `x = (log2(cHCl / 0.1) + (tempC - 20) / 10) / (log2(30) + 6)`. Dùng `rate = 0.1 + 0.9 * x ** 1.6` và thời lượng `5 / rate` giây. Số mũ 1,6 đưa điểm mặc định về gần 20 giây. Đây là tốc độ hoạt ảnh định tính. Tiến trình vẫn tuyến tính và cách tính mol, chất dư, phần Zn còn lại giữ theo contract hiện hành.

Kết quả thử công thức bằng Node trước khi sửa mã

| Mốc | cHCl (mol/L) | tempC (°C) | rate | Thời gian (giây) | Bọt khi đang chạy |
|---|---:|---:|---:|---:|---:|
| Mặc định | 1 | 25 | 0,2681 | 18,65 | 7 |
| Nhanh nhất | 3 | 80 | 1,0000 | 5,00 | 24 |
| Chậm nhất | 0,1 | 20 | 0,1000 | 50,00 | 3 |
| Mốc 50 °C | 1 | 50 | 0,4761 | 10,50 | 12 |

- `src/engine/index.test.ts` thay kiểm tra tốc độ tăng gấp đôi bằng kiểm tra tăng nghiêm ngặt, vì ánh xạ mới dùng log. Ca chặn biên so sánh tốc độ với đầu vào hợp lệ tại biên dưới. Hai ca đơn điệu cũ được gộp vào kiểm tra đủ 1.830 cặp nồng độ và nhiệt độ trên lưới thanh trượt, bao gồm giới hạn `rate` và so sánh từng cặp kề theo hai chiều. Ba ca mới kiểm tra thời lượng qua `progressAt` ở các khoảng 18–22, 4–6 và 45–60 giây.
- Cảnh dùng `ceil(rate * 24)`, tương ứng 3–24 bọt khi phản ứng đang chạy. Tốc độ nổi tăng theo `rate`. Qua đọc mã, giới hạn 24 bọt phù hợp với dải mới. Chưa xem nhịp bọt thực tế trong trình duyệt.
- `npm test -- --no-cache` đạt 19/19 test trên 2 tệp. Cờ `--no-cache` tắt cache Vitest. `npx tsc --noEmit` thoát mã 0.

## Vòng 4

- `src/engine/index.ts` dùng khối lượng mol, hóa trị, màu và hệ số định tính từ danh mục kim loại. Tiến trình bảo toàn lượng chất theo giới hạn `ξ = min(nM, nHCl/z)` và `nH2Max = ξ*z/2`. Quy ước vừa đủ trong 2% áp dụng cho nhãn chất giới hạn và chất dư. Tiến trình vẫn dùng số mol thực tính được. Cu giữ nguyên kim loại và bỏ qua tích phân.
- Tốc độ thô ĐỊNH TÍNH là `κ · m_còn^(2/3) · [H⁺]_còn · 2^((T−25)/10)`. Tích phân `dt = dξ/r` bằng 128 đoạn theo điểm giữa, giữ tốc độ ở đoạn đuôi khoảng 2% để mô phỏng có điểm kết thúc hữu hạn. Nội suy bảng thời gian bằng tìm kiếm nhị phân. Đồng hồ hoạt ảnh nén thời gian thô thành `2 + 17 · (t_thô/0.071)^0.75` giây. `rate = 0.1 + 0.9 · r₀/(r₀+4)` dùng cho hiệu ứng bọt.

Thời lượng hoạt ảnh (giây), cùng 50 mL và 1 g trong cấu hình mô phỏng

| Kim loại | Mặc định | 3 mol/L, 80 °C | 0,1 mol/L, 20 °C |
|---|---:|---:|---:|
| Mg | 15,05 | 2,30 | 14,12 |
| Zn | 19,01 | 2,30 | 37,89 |
| Fe | 46,16 | 2,68 | 72,56 |

- `src/engine/index.test.ts` giữ ca mặc định 18–22 giây và đổi hai khoảng của vòng 3 thành 2–3 giây và 30–45 giây theo mô hình mới. Ca chặn biên trên so với đầu vào hợp lệ tương ứng vì ánh xạ tốc độ có thể nhỏ hơn 1 ở biên trên. Bổ sung cân bằng mol, Cu, thứ tự thời gian mặc định, tác động của nhiệt độ và nồng độ, và mức sinh khí giảm theo tiến trình. Tổng thời gian còn phụ thuộc lượng chất phải tiêu thụ. Ở Mg, mốc nồng độ thấp hoàn thành sớm hơn mặc định dù tốc độ ban đầu thấp hơn.
- `npm test -- --no-cache` đạt 30/30 test. `npx tsc --noEmit` thoát mã 0. Chưa xem hoạt ảnh bằng mắt.

## Vòng 6

- `src/engine/index.ts` nhân tốc độ thô với `FORM_FACTOR[form] / FORM_FACTOR.granule`. Hệ số này giữ nguyên hiệu chỉnh mặc định của hạt Zn. Sàn 2 giây thuộc đồng hồ hoạt ảnh và cũng áp dụng cho bột ở mức nhanh nhất. Điểm cuối H₂ chỉ phụ thuộc số mol và hóa trị.
- `src/engine/index.test.ts` thêm 7 ca cho thứ tự bột → hạt → miếng, H₂ cuối bằng nhau, các mốc thời lượng và Cu ở cả ba dạng. Các kỳ vọng vòng 4 tiếp tục áp dụng cho dạng hạt mặc định.

Thời lượng hoạt ảnh ở cấu hình mặc định (giây)

| Kim loại | Bột | Hạt | Miếng |
|---|---:|---:|---:|
| Mg | 7,29 | 15,05 | 31,74 |
| Zn | 8,89 | 19,01 | 40,76 |
| Fe | 19,90 | 46,16 | 102,66 |

- `src/micro/index.tsx` thêm cảnh riêng với lưới kim loại, ion chuyển động và minh họa va chạm, chuyển hai electron, ion kim loại rời mạng và cặp H₂ bay lên. Cu bật lại mà không làm giảm lưới. Cảnh dùng tối đa 193 instance, tái sử dụng ma trận và chỉ cập nhật chữ trên thước khi giá trị làm tròn thay đổi. Nhãn thước là ước lượng trực quan theo mức zoom. Va chạm là minh họa lấy mẫu, còn tổng tiến trình lấy từ engine.
- Lần kiểm tra cuối, `npm test -- --no-cache` đạt 41/41 test trên 4 tệp, `npx tsc --noEmit` thoát mã 0 và `npm run build -- --outDir src/micro/.build-check` thành công. Vite cảnh báo có chunk lớn hơn 500 kB. Thư mục build tạm trong vùng coder-1 đã được dọn. Lỗi kiểu `TrainingStatus` ở UI trong lần chạy trước đã biến mất ở lần cuối.
- Playwright không khởi động được Chromium trong sandbox vì lỗi `Operation not permitted`. Chưa xác minh bằng mắt phần chuyển electron, thước khi zoom hay độ mượt trên máy yếu.
