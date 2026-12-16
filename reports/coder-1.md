# coder-1 · S3.7–S3.9, hợp nhất coder-2/s3-ui · 2026-12-16
## Hợp nhất coder-2/s3-ui
Merge cục bộ cb1478e + 0896ba0 vào coder-1/s3-integration, SHA merge 1607f09: không xung đột, không sửa vùng 2. Checkout sạch (worktree tạm): tsc 0 lỗi; test 24 file, 122/122 đạt; build đạt. Chưa service worker, chưa đổi vite base. Chưa push/PR.

Nhánh: coder-1/s3-integration   Commit cuối: 6176c28 (+ báo cáo). Chưa push/PR.
## Đã làm
- S3.7 7d9c531: src/core/nitric.ts (computeNitric) + adapter.computeReactionCore điều hướng experiment cu-hno3-* sang đó. Có state.gas, equation, limiting 'Cu'|'HNO3', excess, progressAt (nH2, solidRemainingFrac, solutionColor không màu→xanh lam, brownFrac: NO2 nâu ngay, NO nâu sau khi gặp không khí, phenomena). Không nhận nồng độ/nhiệt độ (cHCl, tempC bị bỏ qua, test); m Cu và V acid bị kẹp vào CU_RANGES; chỉ hiện tượng/sản phẩm. coder-2 có thể gọi computeReactionCore thay engine cho Cu + HNO₃ (src/scene/cases.ts).
  So legacy: KHÔNG so được mô phỏng vì legacy không có mô hình Cu + HNO₃ (chỉ hồ sơ HH11-NS-008/009). Đã so: 2 phương trình cân bằng nguyên tử + điện tích và cùng chất với hồ sơ; hợp thức theo hệ số; hiện tượng định tính. Vi mô Cu + HNO₃ (src/micro) chưa có, thuộc coder-2.
- S3.8: src/core/ops-s38.test.ts + vàng ops-s38-golden.json (legacy): hold() vượt max trên 99 quy trình có thao tác liên tục, rò khí trên 3 quy trình (3 s: chưa báo; 9 s và 20 s: báo, lỗi an toàn; giải xong thì không báo), tick 1e6/tạm dừng/tick trước giai đoạn work trên 30 quy trình. KHÔNG phát hiện khác biệt so với legacy. Chưa phủ: leak trên quy trình không thuộc 3 mục có leak (không có), tick nhỏ lặp nhiều.
- S3.9: src/chat/faq-loader.ts (loadTeacherCsv, parseCsv, splitOf, servableFaq, measureSet) + tier1.registerTeacherFaq. Kiểm: tiêu đề cột, id trống/trùng, nhãn a–d, nhãn b cần đáp án, mã thí nghiệm có trong thư viện, ngày YYYY-MM-DD, thừa cột, đáp án có dấu hiệu điều chế/tỉ lệ chất nguy hiểm bị từ chối. Chia 50/50 theo FNV(id) %2 (không phụ thuộc thứ tự dòng); chỉ nhãn b + đã duyệt (có nguoi_duyet và ngay hợp lệ) + nửa FAQ mới được phục vụ; chặn lần hai ở registerTeacherFaq. Chỉ dùng 5 dòng mẫu trong test (không có dữ liệu thật).
## Số liệu thật (chạy lại)
- tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 21 passed (21); Tests 109 passed (109); npm run build: ✓ built in 5.77s;
## Thay đổi hợp đồng
progressAt trả thêm kiểu ProgressExt (phenomena, solidRemainingFrac, gasMl, rate, heat — đã có từ S2.1, giờ gắn vào kiểu progressAt). Không đổi trường cũ.
## Chưa kiểm chứng
Hiện tượng/màu Cu + HNO₃ chưa được giáo viên duyệt; hằng số thời gian/độ mau chỉ định tính. FAQ giáo viên khớp bằng Jaccard ≥ 0,6 (chưa đo với dữ liệu thật). Chưa thử trong trình duyệt.
