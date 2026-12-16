# coder-2 · UI/UX U0 + U1 · 2026-12-16
Nhánh: coder-2/ui-u0 (từ origin/main 7b1a187)   Commit: U0 00b168d · U1 26670f0
## Đã làm
- U0 (00b168d): `ui/tokens.css` (màu 2 theme sáng/tối theo bảng brief, khoảng 4/8px, bo 8/12, bóng 2 mức, chuyển động 180 ms + `prefers-reduced-motion`; theme tối theo hệ điều hành, `data-theme` ghi đè — công tắc tay là U4). Phông nhúng `ui/fonts/*.woff2` (Be Vietnam Pro 600/700, Noto Sans 400/700; cắt tập Latin + tiếng Việt + ký hiệu hóa học; 128 KB; giấy phép **SIL OFL 1.1**, kèm tệp OFL-*.txt và README cách cắt). Bộ biểu tượng SVG tự vẽ `ui/icons.tsx` (không dependency): 6 nhóm chất + Khác, mức nguy hiểm, 3 trạng thái, tìm kiếm — mỗi nhóm một hình khác nhau. Favicon. `shell.css` dùng token (không đổi bố cục).
- U1 (26670f0): Thư viện kiểu Hải đồ. Chip lọc "vùng đất" (nhóm chất) + lọc lớp/mức/loại cũ; thẻ gom theo vùng (tiêu đề có biểu tượng + số lượng); thẻ có biểu tượng + chữ nhóm, tên, mã · lớp, mức nguy hiểm bằng CHỮ (mức ≥3 thêm biểu tượng cảnh báo), trạng thái Chưa khám phá/Đã xem/Hoàn thành (từ IndexedDB tiến độ); trạng thái rỗng có hướng dẫn + nút xóa lọc; lời dẫn 1 dòng, tắt được, nhớ lựa chọn (localStorage). Hợp đồng dữ liệu không đổi.
- Sửa sw.js (nhánh coder-2/sw-3d, d393d29, chưa vào main): quét thêm CSS để cache phông nhúng cho offline.
## Số liệu thật
- `tsc`: No errors found · `npm test`: 26 file, 131/131 (thêm tokens 7, groups 2) · `npm run build`: đạt. JS 1.710,8 kB (trước 1.705,1; ngưỡng size-guard 2,0 MB), CSS 10,7 kB (trước 6,0), phông 4 tệp ≈122 kB.
- Tương phản đo bằng công thức WCAG, **tính từ chính tokens.css trong test** (`ui/tokens.test.ts`): cả 2 theme đạt chữ chính ≥7, chữ phụ ≥4,5, 7 màu nhóm làm chữ trên nền/thẻ ≥4,5, chữ trên nền đặc ≥4,5, accent/focus ≥3 (khớp số trong brief). Chưa đo trên màn hình/máy chiếu thật.
- Chrome headless (preview): 111 thẻ, 7 vùng (Axit 17, Bazơ 7, Kim loại 14, Khí 15, Muối 8, Hữu cơ 41, Khác 8), lọc nhóm bằng phím Enter đúng, trạng thái rỗng + xóa lọc đúng, mở thẻ rồi quay lại → "Đã xem" 1, tắt lời dẫn được lưu, phông nhúng nạp (4 họ/trọng), 0 lỗi console, không tràn ngang ở 390/768/1280 px.
- Offline + service worker (cherry-pick f6dfc39 + d393d29 lên nhánh tạm, build, tắt server, tải lại): 6 tab có nội dung, phông nằm trong cache, 0 lỗi. Main hiện CHƯA có sw.js (nằm ở coder-2/sw-3d).
## Ảnh (nhỏ, jpg q55, tổng 540 KB): reports/coder-2-shots/ui/
- Trước: lib-before-light-{l,m,s}.jpg · Sau: lib-after-{light,dark}-{l,m,s}.jpg; l=1280×800, m=768×1024, s=390×844, theme ép bằng giả lập `prefers-color-scheme`.
## Thay đổi hợp đồng
không
## Chưa kiểm chứng
- Nhóm chất của thẻ do **đoán theo tên** (`ui/groups.ts`; dữ liệu chưa có trường nhóm) — chưa giáo viên duyệt, có thẻ xếp sai (vd "Hữu cơ" 41 thẻ hơi nhiều); đề xuất coder-1 thêm `group` vào library.json. "Hoàn thành" tạm định nghĩa = có dự đoán/luyện tập; "tên thường gọi" chưa có trong dữ liệu nên chưa hiện.
- Màn hình thật/máy chiếu, mù màu thật, trình đọc màn hình, trình duyệt khác, màn <390 px; phông hiển thị khi offline (mới thấy trong cache, chưa chụp). Mục khác ngoài Thư viện (khung 5 bước, bàn 3D, controls.css còn màu cứng nền sáng) chưa theo token — U2–U4. Chưa có công tắc theme tay.
## Cần từ phiên khác / chủ dự án
- Xem U1 rồi duyệt U2. Nhánh coder-2/sw-3d (SW + 3D 2 cảnh) cần vào main để offline có SW.
