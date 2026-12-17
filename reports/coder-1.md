# coder-1 · S3.18–S3.28 · 2026-12-17
Nhánh hiện tại coder-1/thresholds; các mục cũ nén, chi tiết ở lịch sử git. Chưa push/PR.
- S3.18: scripts/review-sheet.cjs gen|apply (phiếu duyệt NHÓM CHẤT 110 mục, BOM, mơ hồ xếp đầu; apply chỉ chạy tay, cần tên+ngày, KHÔNG lưu tên vào repo). Hiện 110/110 vẫn groupReviewed:false.
- S3.19/S3.20: JS 1,73 MB do three+fiber+react-dom ≈45%, library.json ≈18%. Tách doc: library-lite.json + library-docs.json (tải trễ), src/data/docs.ts (loadDocs/getDoc/docSync/docOf), chat askAsync (src/chat/lazy.ts) kết quả = ask (10/73 đúng, 0 sai). UI chưa chuyển nên bản dựng thật chưa giảm.
- S3.20b size-guard: `initial` (JS tải ban đầu, chưa bật CI, selftest 6/6); allowlist reports/design.md + design-2d.md (selftest 9/9).
- S3.22: src/core/amounts.ts: adjustables/amountSupport/computeWith cho thẻ mức 1; mức ≥2 → null kèm lý do; kẹp [min,max]; NaN → mặc định.
## S3.23 Thanh trượt cho 10 thẻ còn lại (S3.25 bổ sung DH12-010): 18/18 thẻ mức 1 có thanh trượt; thẻ mức ≥2: 0 (92 thẻ khóa)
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
| DH12-010 slime | không có phương trình | CÓ, ĐỊNH TÍNH (S3.25, xem dưới) |
Hằng số tham khảo (CHƯA đối chiếu SGK, cần cô xác nhận; trong amounts.json): Ka(CH₃COOH)=1,8e-5; Ka2(H₂CO₃)→Kb(CO₃²⁻)=2,1e-4; Kb(NH₃)→Ka(NH₄⁺)=5,6e-10; E°(Zn)=−0,76 V; E°(Cu)=+0,34 V; 0,0592 V. Kiểm chéo doc: pH ≈1 và ≈3, pin ≈1,1 V khớp.
## S3.24 Phiếu duyệt tham số cho cô: scripts/amounts-sheet.cjs gen <ra.csv> | apply <vao.csv>
Phiếu BOM 50 dòng dữ liệu (44 tham số + 6 hằng số): mã, tên, tham số, đơn vị, min/max/bước/mặc định, nguồn ("do coder đặt, minh họa"), rồi cột trống gv_dung_sai, gv_min, gv_max, gv_mac_dinh, gv_ten, gv_ngay, ghi_chu. apply chỉ chạy tay: "đúng" → reviewed:true; "sai" cần giá trị mới (min<max, mặc định trong khoảng, trần an toàn g≤10, mL≤50, M≤2, mức≤1); lỗi → không ghi gì; tên/ngày bắt buộc nhưng KHÔNG lưu. Adjustable.reviewed (tùy chọn) để UI ghi "chờ giáo viên duyệt".
## S3.25 DH12-010 slime (PVA 4% + borax 4% → gel liên kết ngang)
Thí nghiệm: nhỏ 6–10 giọt dung dịch borax vào cốc PVA, khuấy: dung dịch nhớt đặc dần thành khối dẻo. Trước khóa vì không có phương trình hợp thức và không có đại lượng đo nào. Xét (a): lượng thật có (thể tích, giọt, 4%) + "cận trên số cầu nối = min(n borate, n OH/4)" cần giả định thêm: 4% là w/v, borax là decahydrate, PVA thủy phân hoàn toàn; mức liên kết ngang thật là cân bằng phụ thuộc pH và loại PVA ⇒ con số sẽ giả chính xác, KHÔNG làm. Chọn (b): thang "mức" 0–1 "Lượng borax thêm (định tính, KHÔNG phải nồng độ hay thể tích)"; chỉ nội suy 3 giai đoạn có sẵn của cảnh (màu lỏng, độ đặc consistency), lời mô tả lấy NGUYÊN từ hồ sơ (before < 0,15; during < 0,6; afterx). Không hằng số mới.
## Bảng 18 thẻ mức 1 → loại: ĐỊNH LƯỢNG 16 · ĐỊNH TÍNH 2 · KHÓA 0
ĐL: DH10-005, 009 (nồng độ ion), 010, 013 (như 010; tốc độ không mô hình), 014, 015, DH11-004 (pH), 005 (pH), 018, 019, DH12-002 (kết tủa; bọt định tính), 007 (chỉ glycine+HCl), 011 (Nernst), 015, 018, 020 (ống 1). ĐT (thang "mức", không đơn vị vật lý): DH12-008 biuret, DH12-010 slime.
## Số thật (chạy lại ở 2a03cf8)
tsc --noEmit 0 dòng lỗi; npm test 33 file, 232/232; vite build đạt; size-guard dist (JS tổng 1.738.561 B) và repo đạt.
## Chưa kiểm chứng
Khoảng/mặc định do coder đặt, hằng số chưa đối chiếu SGK, mọi mô hình định tính/1 bước (bỏ hoạt độ), chưa giáo viên duyệt (lời chủ dự án chưa có văn bản); chưa thử cảnh 2D/3D thật; amounts.ts chưa được UI import.

## S3.28 Ngưỡng JS (nhánh coder-1/thresholds, từ origin/main ed9d621)
- Chủ dự án duyệt (số do research đề xuất, CHƯA đo máy yếu): tải ban đầu ≤ 1.100.000 B (viết cứng MAX_INITIAL_JS_BYTES='1100000' trong .github/workflows/ci.yml, không dùng biến Actions) và tổng ≤ 2.500.000 B (scripts/ci-size-guard.sh, trước 2.097.152; tổng tính cả chunk lazy). Bản nháp workflows-draft đã áp rồi xóa.
- Bước check-no-full-library.sh (đưa từ coder-1/lite-only cùng selftest) ở CI với continue-on-error: true (CHƯA CHẶN): trên main nó báo KHÔNG đạt (entry chứa 25/25 dấu hiệu) vì 4 importer UI/scene; bỏ continue-on-error khi giao diện đã đổi. Không làm đỏ CI.
- ci-size-guard.sh dist nay nhận DIST_DIR (để thử); selftest 10/10 (thêm: tổng đúng 2.500.000 đạt, 2.500.001 lỗi, MAX_JS_BYTES ghi đè, thiếu dist); selftest repo 9/9; check-no-full-library selftest 5/5.
- Số thật ở nhánh: tsc 0 dòng lỗi (một lần đọc đầu in 5 dòng, hai lần chạy lại 0, không tái hiện); npm test 33 file, 232/232; vite build đạt; dist tổng 1.739.118 B (≤ 2.500.000); initial 719.195 B (≤ 1.100.000); repo đạt.
- scripts/verify-branch.sh [base]: chạy một lượt tsc, npm test, vite build (xóa dist trước), size-guard dist/initial/repo, check-no-full-library (mềm) và in bảng đạt/không đạt thật; dùng cho integration/ui-v2 (mã thoát 1 nếu bước bắt buộc hỏng).
## Chưa kiểm chứng
Ngưỡng chưa đo máy yếu/mạng trường; chưa chạy workflow trên GitHub (YAML chỉ parse bằng python yaml); bước check-no-full-library đang báo lỗi có chủ đích.
