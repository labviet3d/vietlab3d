# coder-1 · S3.13–S3.17 · 2026-12-17
Nhánh: coder-1/data-group (đã gộp origin/main, không rebase). Chưa push/PR, không đổi cài đặt GitHub.
## S3.13–S3.15 (từ nhánh coder-1/tests-ci, PR #10, tóm tắt)
- S3.13: test lưới 384 mô phỏng (chemistry.test.ts, visual.test.ts) vượt testTimeout 5 s khi CPU quá tải (150 tiến trình bận/12 lõi: 3/3 lần lỗi, chậm nhất 11,7 s). Sửa: vite.config.ts testTimeout=hookTimeout=30000; sau sửa 3/3 lần 0 lỗi (chậm nhất 9,7 s). Không nới kiểm tra.
- S3.14: ci-size-guard.sh repo: reports/ chỉ nhận coder-N[-tên].md, archive/**, *-shots/** (thêm mới không phải .md ≤ 307200 B); PNG chỉ ở public/, docs/, reports/*-shots/; ảnh thêm mới ≤ 512000 B; JS dist ≤ 2.097.152 B.
- S3.15: chỉ có Node 22.22.3; ma trận giữ nguyên, Node 24 CHƯA thử.
## S3.16 Nhóm chất cho 110 mục
- library.json (scripts/classify-groups.cjs, chạy sau export-library.cjs) + LibraryItem (chỉ thêm, tùy chọn): group (nhóm của chất tham gia đầu, không tính nước, phương trình đầu), groups (mọi nhóm chất tham gia), groupBasis 'eq'|'name', groupAmbiguous, groupReviewed. Test schema 110/110.
- group: Muối 28, Hữu cơ 36, Khí 16, Kim loại 16, Khác 9, Axit 4, Bazơ 1. groups: Muối 40, Hữu cơ 36, Khí 28, Axit 22, Kim loại 18, Bazơ 16, Khác 19.
- Mơ hồ 71/110 (64 chất tham gia ≥2 nhóm; 7 đoán theo tên vì không có phương trình). Tất cả groupReviewed:false.
- Khác bản đoán coder-2 (groups.ts, theo từ khóa tên): 46/110 group chính (khác tiêu chí). Không có trường tên thường gọi; không bịa.
- CHO UI (labviet-design): lọc bộ lọc nhóm bằng `item.groups.includes(nhóm)` (một mục hiện ở mọi nhóm của nó), KHÔNG dùng `item.group` (Zn + HCl thành Kim loại nên Axit chỉ 4 mục). Hiển thị nhãn nhóm thì dùng `group`. Vì groupReviewed:false, nếu hiển thị phải ghi "chờ giáo viên duyệt"; groupAmbiguous có thể dùng để thêm dấu "?".
- Giới hạn: phân loại bằng công thức, không phải hóa học có thẩm quyền; oxit → Khác; ion → Muối; polymer/cellulose → Hữu cơ.
## S3.17 Chọn cảnh 3D (node scripts/scene-table.cjs)
Kiểu bình → số thẻ: tube 69 · beaker 16 · jar 9 · reactor 6 · cell 5 · burner 3 · flask 2; 22 thẻ nhiều bình. Khóa nhiều nhất: lỏng (tube 64), rắn 24, bọt 24, kết tủa 21. Jar toàn mức 3–4.
Đề xuất 10 thẻ đơn bình mức 1–2: DH10-001, HH12-IIA-012, HH10-TDPU-014, HH10-NLH-012, HH10-NLH-013, DH11-010, DH12-012, HH12-EST-002, DH11-006, DH11-014 (phủ 21/41 cặp kiểu:khóa).
## Số liệu thật (chạy lại sau gộp)
tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 28 passed (28); Tests 168 passed (168); vite build: ✓ built in 959ms; size-guard dist: size-guard: đạt | repo: size-guard: đạt
## Chưa kiểm chứng
Nhóm chất chưa giáo viên duyệt; cảnh đề xuất chưa dựng 3D; tải giả lập cục bộ, chưa chạy workflow trên GitHub.
