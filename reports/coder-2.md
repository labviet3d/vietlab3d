# coder-2 · S3.6 bước 2 (3D, lô 2–4) · 2026-12-16
Nhánh: coder-2/3d-step2 (từ coder-2/sw-3d d393d29 + bb15cab; chưa rebase main vì #8 chưa merge)
## Đã làm
- Lô 3 (b6f484c, kết tủa): DH11-007, DH10-016, DH11-011, DH10-002, DH12-020 — kết tủa lắng ở đáy (pc/pa) + độ đục.
- Lô 4 (đèn cồn/nhiệt/cốc): DH10-001 (Mg + nước nóng), HH12-IA-011 (Na + nước, **tủ hút không vẽ**), DH11-002 (nước có gas + quỳ). Thêm: đèn cồn + ngọn lửa, ống nâng lên khi hơ (lamp), quầng nhiệt (ht), cốc beaker, vật rắn nổi trên mặt nước. Tổng **15 cảnh 3D**.
- Lô 2 (7 cảnh 3D tính đến đó: lô 1 DH10-005, DH10-012; lô 2 DH12-015, DH10-006, DH10-014, DH11-019, DH12-014). Thêm vào `scene3d.tsx`: lớp bám trên dây (ck/cc: đồng bám đinh Fe, bạc bám dây Cu), độ đục (ta/tc), bột (đống dẹt), dây/dải kim loại treo hoặc nằm giữa dung dịch; chất rắn trắng bị hạ độ sáng để thấy trên nền sáng. Mặc định vẫn 2D + nút "Xem 3D (thử nghiệm)"; máy yếu → 2D (tiêu chí ở capability.ts: ≤2 nhân, ≤2 GB RAM, không WebGL, WebGL phần mềm).
- Test `scene3d.test.ts`: mỗi cảnh trong SCENES_3D chỉ dùng kiểu bình/khóa trạng thái/kiểu vật rắn mà bản 3D vẽ được (chống nhận cảnh vẽ thiếu).
## Cảnh báo an toàn trên cảnh 3D (theo yêu cầu research)
- `scene/safety.tsx`: dải chữ cố định phía TRÊN cảnh (khối thường, không popup/che cảnh), đọc mức từ library.json: mức ≥2 hiện "Cảnh báo an toàn: Mức N – … Chỉ xem qua mô phỏng, không thử ngoài đời; làm thật chỉ khi có giáo viên giám sát." (mức 3–4: "CHỈ MÔ PHỎNG: không thử ngoài đời."). Hiện cho mọi thẻ có 3D, cả khi đang xem 2D. Test (`scene3d.test.tsx`, mỗi cảnh trong SCENES_3D): mức ≥2 phải có dải + chữ mức; mức 1 không.
- Mức của 15 cảnh (library.json): mức 1 SAFE_DEMO: DH10-005, DH10-014, DH11-019, DH12-015, DH12-020 · mức 2 SUPERVISED: DH10-001, DH10-002, DH10-006, DH10-012, DH10-016, DH11-002, DH11-007, DH11-011, DH12-014 · mức 3 VIRTUAL_ONLY: HH12-IA-011 · mức 4: không có.
- Chưa chụp được dải trong ảnh (ảnh cuộn tới cảnh); đã kiểm bằng test render, chưa nhìn bằng mắt trên trình duyệt.
## Bảng đếm (nguồn: scenes.json, 85/110 cảnh chỉ gồm ống nghiệm/cốc; số = tổng cảnh mở khóa được cộng dồn, tính cả 7 cảnh đã làm)
| Thêm vẽ | Tổng | Cảnh mới mở khóa |
|---|---|---|
| Nền: lq lv sk(lump/wire/powder…) sa sp bb bc (+ bỏ qua tủ hút) | 24 | (23 + DH10-012…) |
| kết tủa pc,pa | 30 | DH11-013 DH11-017 DH12-003 DH12-005 DH12-020 DH12-021 |
| đục ta,tc | 46 | HH11-HC-016/017 HH11-ROH-022 HH12-NIT-004 HH12-KLCT-015 DH10-002/016 DH11-007/011/016 DH12-002/009/010/018/019/022 |
| bám ck,cc | 49 | DH10-006 DH12-014 DH12-015 (đã làm) |
| khí đầu ống ga,gc | 51 | HH11-CBHH-002 HH11-NS-008 |
| đèn + nhiệt lamp,ht | 54 | HH12-IA-011 DH10-001 DH11-002 |
| nhiệt kế tp | 58 | DH10-009/010/011/013 |
| khói sm,smc | 63 | HH10-HAL-008/009 HH11-NS-006/014 HH11-HC-019 |
| gz | 70 | 7 cảnh (NS-009/012/013…) |
| lớp 2 l2 | 74 | HH11-HC-020 HH12-EST-001/002 DH12-001 |
| gl,mir,et,fs,st… | 84 | 10 cảnh |
- Chưa vẽ ở bản nền: sk dạng foam/paper/strip/plate, bình jar/flask/cell/burner/reactor (25 cảnh), tủ hút (bỏ qua, không vẽ). Đề xuất: lô 3 = kết tủa + đục (DH11-007, DH10-016, DH11-011, DH10-002, DH12-020: +22 cảnh với 2 nhóm khóa), lô 4 = đèn (DH10-001…) rồi khí đầu ống.
## Số liệu thật
- (sau lô 4) `tsc`: No errors found · `npm test`: 26 file, 157/157 · `npm run build`: đạt. JS 1.713,3 kB (≤ 2,0 MB; thêm 3D không đổi đáng kể vì three đã có).
- Chrome headless + swiftshader (`?3d=1` ép bật): 5 cảnh lô 2 vào 3D, 3 giai đoạn, 0 lỗi console. Ảnh jpg ≤60 KB: reports/coder-2-shots/s36-<mã>-p1|p2.jpg (lô 3–4: p1).
- FPS: chưa đo (không GPU thật). Offline/SW: lô này không đổi sw.js; SW của lô 1 đã kiểm (xem commit f6dfc39/d393d29).
## Thay đổi hợp đồng
không
## Lỗi hình đã biết (xếp việc sửa sau)
- CaCO₃/chất rắn trắng mờ (cục ống 1 DH10-014); đáy dung dịch/kết tủa là hình trụ nên không ôm đáy tròn của ống; mực dung dịch = lv×1,6 khác 2D; Mg "nằm giữa" là thanh nghiêng; tủ hút (HH12-IA-011) không vẽ; đèn cồn đặt ngay dưới ống (không có kẹp gỗ); quầng nhiệt ht chỉ là ellipsoid ấm mờ; ống nâng lên 0,4 đơn vị khi lamp>0; camera cố định theo OrbitControls, chưa kiểm cảnh 3 ống ở màn nhỏ.
## Chưa kiểm chứng
- Chất rắn trắng/nhạt (CaCO₃) ít tương phản trong 3D (đã hạ độ sáng; cục CaCO₃ ống 1 DH10-014 vẫn mờ). Dung dịch dùng hình trụ (đáy không tròn); mực = lv×1,6 khác 2D; dây Mg "nằm giữa" chỉ là thanh nghiêng, không phải dải xoắn như 2D. Chưa đối chiếu từng cảnh với 2D/legacy bằng mắt sát từng chi tiết; chưa thử GPU thật, máy yếu thật, trình duyệt khác.
## Cần từ phiên khác / chủ dự án
- Xem lô 2 (ảnh) rồi chọn lô 3. Rebase lên main sau khi #8 merge.

## Phần U0 + U1 (nhánh coder-2/ui-u0, gộp main) · 2026-12-16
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
- Nhóm chất của thẻ do **đoán theo tên** (`ui/groups.ts`; dữ liệu chưa có trường nhóm) — chưa giáo viên duyệt, có thẻ xếp sai (vd "Hữu cơ" 41 thẻ hơi nhiều); đề xuất coder-1 thêm `group` vào library.json. "Hoàn thành" tạm định nghĩa = có dự đoán/luyện tập; "tên thường gọi" chưa có trong dữ liệu nên chưa hiện.
- Màn hình thật/máy chiếu, mù màu thật, trình đọc màn hình, trình duyệt khác, màn <390 px; phông hiển thị khi offline (mới thấy trong cache, chưa chụp). Mục khác ngoài Thư viện (khung 5 bước, bàn 3D, controls.css còn màu cứng nền sáng) chưa theo token — U2–U4. Chưa có công tắc theme tay.
## Cần từ phiên khác / chủ dự án
- Xem U1 rồi duyệt U2. Nhánh coder-2/sw-3d (SW + 3D 2 cảnh) cần vào main để offline có SW.
