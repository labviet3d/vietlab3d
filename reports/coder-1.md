# coder-1 · S3.16, S3.17 (nhánh coder-1/data-group, từ origin/main e4b5c75) · 2026-12-16
Nhánh: coder-1/data-group   Commit: 2a5e26c (+ báo cáo). Chưa push/PR.
## S3.16 Nhóm chất cho 110 mục
- Thêm vào src/data/library.json (sinh bởi scripts/classify-groups.cjs, chạy sau export-library.cjs) và kiểu tùy chọn trong LibraryItem: group (nhóm chính = chất tham gia đầu tiên không tính nước, của phương trình phản ứng đầu tiên), groups (mọi nhóm chất tham gia, cho bộ lọc nhiều nhãn), groupBasis 'eq'|'name', groupAmbiguous, groupReviewed. Không đổi trường cũ. Test schema 110/110 (library.test.ts).
- Chính: Muối 28, Hữu cơ 36, Khí 16, Kim loại 16, Khác 9, Axit 4, Bazơ 1. Theo mọi nhóm của chất tham gia (groups): Muối 40, Hữu cơ 36, Khí 28, Axit 22, Kim loại 18, Bazơ 16, Khác 19. Lưu ý: nhóm chính theo "chất đầu tiên" cho Axit/Bazơ rất ít (Zn + HCl → Kim loại); bộ lọc giao diện nên dùng groups.
- Mơ hồ (groupAmbiguous): 71/110 (chất tham gia thuộc ≥2 nhóm: 64; đoán theo tên vì không có phương trình phản ứng đọc được: 7). Tất cả groupReviewed:false, cần giáo viên duyệt.
- Khác coder-2 (groups.ts đoán theo tên, ui-u0): 46/110 mục có group chính khác bản đoán. Phần lớn do khác tiêu chí (coder-2 theo từ khóa trong tên: "acid", "hydroxide", "điện phân" → Axit/Bazơ/Kim loại; tôi theo chất tham gia đầu). Ví dụ HCl + NaOH: tôi Axit, coder-2 Axit; Cu + HNO₃: tôi Kim loại, c2 Axit; Điện phân NaCl: Muối vs Kim loại. Danh sách đầy đủ in bởi scripts/classify-groups.cjs.
- Tên thường gọi: dữ liệu KHÔNG có trường tên thường gọi riêng (name trộn tiếng Việt + IUPAC; doc.chem có "(IUPAC: …)" ở một số mục). Không bịa; muốn có thì cần giáo viên cung cấp.
- Giới hạn: phân loại bằng công thức trong phương trình (không bằng hóa học có thẩm quyền); oxit xếp "Khác"; ion Fe²⁺… xếp "Muối"; polymer/cellulose xếp "Hữu cơ".
## S3.17 Chọn cảnh 3D (node scripts/scene-table.cjs)
Kiểu bình → số thẻ (khóa trạng thái dùng nhiều nhất): tube 69 (lỏng 64, rắn 24, bọt 24, kết tủa 21, chất 2 17, đèn cồn 11) · beaker 16 (lỏng 15, rắn 9, nhiệt 7, bọt 6) · jar 9 (khí màu 8, nhiệt 5, khói 4) · reactor 6 · cell 5 · burner 3 · flask 2. 22 thẻ nhiều bình (khó dựng 3D hơn). Theo mức: tube mức 1: 13, mức 2: 41; beaker mức 1–2: 10; jar toàn mức 3–4 (không nên làm thao tác).
Đề xuất 10 thẻ đơn bình mức 1–2 phủ các cặp (kiểu:khóa) phổ biến (21/41 cặp; các cặp còn lại chỉ có ở thẻ mức 3–4): DH10-001 (tube), HH12-IIA-012 (beaker), HH10-TDPU-014 (tube), HH10-NLH-012 (burner), HH10-NLH-013 (tube), DH11-010 (tube), DH12-012 (cell), HH12-EST-002 (beaker), DH11-006 (flask), DH11-014 (beaker). Thêm các tube mức 1 phổ biến (lỏng + bọt/kết tủa) nếu cần đủ 15.
## Số liệu thật (chạy lại)
tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 24 passed (24); Tests 124 passed (124); npm run build (vite build): ✓ built in 1.64s;
## Chưa kiểm chứng
Nhóm chất chưa giáo viên duyệt; đề xuất cảnh dựa trên khóa dữ liệu, chưa thử dựng 3D.
