# coder-1 · báo cáo cuối M1 (giao diện + lõi dữ liệu) · 2026-12-17
Nhánh design/experiments-ui (đã gộp integration/ui-v2). Chi tiết S3.18–S3.28 và các lô giao diện: lịch sử git + reports/design.md. Chưa push/PR.
## Đã làm
- Lõi (S3.18–S3.28): tách library-lite/docs, tải trễ; chat tầng 1 đường lite; amounts.ts 18/18 thẻ mức 1 có thanh trượt (16 định lượng, 2 định tính), 92 thẻ mức ≥2 khóa; phiếu duyệt nhóm, tham số, tên chất (scripts/*-sheet.cjs); ngưỡng CI (initial ≤1,1 MB, tổng ≤2,5 MB, check-no-full-library BẮT BUỘC); verify-branch.sh.
- Giao diện (vai ex-labviet-design, I1–I14): ExperimentStage (một dải an toàn, 2D/3D theo registry, thanh thời gian, size thật, AmountVisual), khung 5 bước (tiến độ, Trước/Tiếp, tổng kết + Hoàn thành lưu practice), SafetyBlock ở MỌI bước, QuantityPanel nối API thật, tab Dụng cụ (33 mục từ apparatus.json), Thư viện 1 thẻ/1 lần + 'Cũng thuộc', nhãn Acid/Base, bàn 3D cũ có canUse3D + BenchGuard, bảng tên chất (reviewed:false), phenChoices (nhiễu cùng nhóm; legacy/golden giữ nguyên).
- Công cụ: scripts/shots.cjs (ảnh CDP), flow-check.cjs (toàn luồng + lỗi console), offline-check.cjs (service worker).
## Số đo (verify-branch vs origin/main, 54e305b+lô sau)
tsc 0 lỗi; npm test 51 file, 340 đạt + 1 skipped; build đạt; JS tổng 2.034.018 B (≤2.500.000); initial 750.209 B (≤1.100.000); repo, check-no-full-library đạt.
- Tương phản token ≥4,5:1 (sáng/tối); quét DOM 390 Thư viện + 5 bước: 0 phần tử <4,5:1; 0 nút <44 px; không tràn ngang ở 390/768/1280.
- flow-check: 110 thẻ, mở thẻ → 5 bước → Lượng chất đổi, 5 tab, theme giữ sau tải lại, 0 lỗi (ngoài WebGL do máy không GPU). offline-check: cache 17/17 tệp, tắt mạng tải lại và chạy 2D + Lượng chất + docs + chat.
## Chưa làm / sau M1
RadioGroup React Aria; chú thích Vĩ mô/Vi mô/oxi hóa–khử; fieldset tối; hai thanh bước trùng; cột phải 1280 (Tóm tắt phiếu); tông Hải đồ; nền cảnh tối; tên bài 3 dòng; nút Hỏi đáp nổi che nội dung; trên điện thoại không nhảy cóc giữa các bước (ẩn dải tab).
## Rủi ro / chưa kiểm chứng (nói thật)
- 3D thật, FPS, máy yếu và mạng trường CHƯA đo (không GPU). Ngưỡng JS do research đề xuất, chưa đo máy yếu.
- Mọi dữ liệu giáo viên chưa duyệt: nhóm chất, tham số/hằng số lượng chất, mức an toàn (tác giả đề xuất), tên chất (tách tự động từ trường hazard): reviewed:false; phiếu CSV sẵn, chưa cô nào điền.
- Chấm giao diện chỉ là subagent mô phỏng AI + tự đo; chưa người thật. Lần đầu tải khi mạng chập chờn và cập nhật phiên bản service worker chưa kiểm.
- Lỗi đã gặp: độ đặc hiệu CSS (.shell button) làm nút chính trắng; useRef sau return sớm làm trang trắng; cả hai chỉ lộ khi đo/chụp thật, không qua test SSR.
- Câu kết quả lõi chỉ đổi diễn đạt; chưa có tên chất trong câu (cần bảng tên đã duyệt).
