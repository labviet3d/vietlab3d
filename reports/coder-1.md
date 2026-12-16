# coder-1 · S3.18–S3.24 (nhánh coder-1/amounts-2, từ origin/main 7557678) · 2026-12-17
Commit code: 767d83e (+ báo cáo). Chưa push/PR. Mục cũ nén; chi tiết trong lịch sử git.
- S3.18: scripts/review-sheet.cjs gen|apply (phiếu duyệt NHÓM CHẤT 110 mục, BOM, mơ hồ xếp đầu; apply chỉ chạy tay, cần tên+ngày, KHÔNG lưu tên vào repo). Hiện 110/110 vẫn groupReviewed:false.
- S3.19/S3.20: JS 1,73 MB do three+fiber+react-dom ≈45%, library.json ≈18%. Tách doc: library-lite.json + library-docs.json (tải trễ), src/data/docs.ts (loadDocs/getDoc/docSync/docOf), chat askAsync (src/chat/lazy.ts) kết quả = ask (10/73 đúng, 0 sai). UI chưa chuyển nên bản dựng thật chưa giảm.
- S3.20b size-guard: `initial` (JS tải ban đầu, chưa bật CI, selftest 6/6); allowlist reports/design.md + design-2d.md (selftest 9/9).
- S3.22: src/core/amounts.ts: adjustables/amountSupport/computeWith cho thẻ mức 1; mức ≥2 → null kèm lý do; kẹp [min,max]; NaN → mặc định.
## S3.23 Thanh trượt cho 10 thẻ còn lại: 17/18 thẻ mức 1 có thanh trượt (thẻ mức ≥2: 0 có thanh trượt; 93 thẻ khóa = 92 mức ≥2 + DH12-010)
| Thẻ | Trước chưa tính vì | Nay |
| DH10-009 NH₄NO₃ tan | chưa có mô hình nhiệt | CÓ: khối lượng + thể tích nước → [NH₄⁺]=[NO₃⁻] (V dung dịch ≈ V nước). Thu nhiệt chỉ ghi chú, KHÔNG tính ΔT |
| DH10-013 nhiệt độ | tưởng chỉ có tốc độ | CÓ: cùng lượng chất với DH10-010; nhiệt độ chỉ đổi tốc độ (không mô hình) |
| DH11-004 pH | cần hằng số | CÓ: nồng độ → pH HCl (−lgC), CH₃COOH (Ka), nước 7; màu chỉ thị theo quy ước |
| DH11-005 muối | cần hằng số | CÓ: pH Na₂CO₃ (Kb), NH₄Cl (Ka), NaCl 7 |
| DH12-002 xà phòng | không có số | CÓ: xà phòng + CaCl₂ → kết tủa stearate; chất dư ⇒ có/ít bọt (định tính; không tính lượng bọt) |
| DH12-007 glycine | cần pH | CÓ: chỉ glycine + HCl (pt 1); KHÔNG tính pH 3 amino acid |
| DH12-008 biuret | không có phương trình | CÓ, ĐỊNH TÍNH: thang "mức" 0–1 (không phải nồng độ) chỉ đổi độ đậm màu |
| DH12-011 pin Zn–Cu | cần Nernst | CÓ: [Zn²⁺],[Cu²⁺] → E (E°=1,10 V ở 1 M) |
| DH12-020 Fe²⁺/OH⁻ | oxi hóa trong không khí | CÓ: ống 1 (Fe²⁺+NaOH → Fe(OH)₂); oxi hóa và ống 2 KHÔNG mô hình |
| DH12-010 slime | không có phương trình | KHÓA: không có đại lượng định lượng; không bịa thang |
Hằng số tham khảo (CHƯA đối chiếu SGK, cần cô xác nhận; trong amounts.json): Ka(CH₃COOH)=1,8e-5; Ka2(H₂CO₃)→Kb(CO₃²⁻)=2,1e-4; Kb(NH₃)→Ka(NH₄⁺)=5,6e-10; E°(Zn)=−0,76 V; E°(Cu)=+0,34 V; 0,0592 V. Kiểm chéo doc: pH ≈1 và ≈3, pin ≈1,1 V khớp.
## S3.24 Phiếu duyệt tham số cho cô: scripts/amounts-sheet.cjs gen <ra.csv> | apply <vao.csv>
Phiếu BOM 49 dòng (43 tham số + 6 hằng số): mã, tên, tham số, đơn vị, min/max/bước/mặc định, nguồn ("do coder đặt, minh họa"), rồi cột trống gv_dung_sai, gv_min, gv_max, gv_mac_dinh, gv_ten, gv_ngay, ghi_chu. apply chỉ chạy tay: "đúng" → reviewed:true; "sai" cần giá trị mới (min<max, mặc định trong khoảng, trần an toàn g≤10, mL≤50, M≤2, mức≤1); lỗi → không ghi gì; tên/ngày bắt buộc nhưng KHÔNG lưu. Adjustable.reviewed (tùy chọn) để UI ghi "chờ giáo viên duyệt".
## Số thật (chạy lại ở 767d83e)
tsc --noEmit 0 dòng lỗi; npm test 33 file, 231/231; vite build đạt; size-guard dist (JS tổng 1.738.561 B) và repo đạt.
## Chưa kiểm chứng
Khoảng/mặc định do coder đặt, hằng số chưa đối chiếu SGK, mọi mô hình định tính/1 bước (bỏ hoạt độ), chưa giáo viên duyệt (lời chủ dự án chưa có văn bản); chưa thử cảnh 2D/3D thật; amounts.ts chưa được UI import.
