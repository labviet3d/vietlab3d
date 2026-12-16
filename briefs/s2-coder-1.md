# Sprint 2 · coder-1 (lõi, dữ liệu, chatbot) · 16–26/12/2026

Đọc: `AGENTS.md`, `PLAN.md` (mục Quyết định mới và Sprint 2), `SYSTEM_DESIGN.md` (5.1–5.4). Làm trong worktree `../vietlab3d-coder-1`, **không làm trong thư mục gốc**. Nhánh: `coder-1/s2-core` tạo từ nhánh Sprint 1 của bạn (hoặc `main` nếu PR Sprint 1 đã merge). Không push `main`, không tự mở PR.

## Quyết định chủ dự án đã chốt
- **D7**: mô hình chuẩn là bản HTML (khối lượng mol nguyên theo SGK; tốc độ tuyệt đối; Ca, Al, H₂SO₄ loãng; thời gian cảm ứng Al). Nén thời gian hoạt ảnh thuộc lớp hiển thị, không thuộc lõi.
- **D8**: phòng thí nghiệm tự do được giữ. Điều kiện kèm theo (chờ chủ dự án duyệt Q7): chỉ định tính, không lượng thao tác thật, không quy trình điều chế, ghi "mô phỏng", bộ chất do giáo viên duyệt.

## Nhiệm vụ
- **S2.1** Hợp nhất theo D7. `src/core` là chuẩn. Làm adapter để `src/engine` cũ (cảnh kim loại + HCl của coder-2) vẫn chạy, hoặc để coder-2 chuyển sang core. Thêm `VisualState` và `progressAt` trong `core`, với tham số nén thời gian. Thêm trường trung tính (`solidRemainingFrac`, `limitedBy`…) **song song** với `znRemainingFrac/nZn`, không xóa trường cũ. Ghi ánh xạ cũ → mới vào báo cáo. Nếu số liệu của bản cũ lệch bản HTML ở chỗ nào đáng kể, ghi lại.
- **S2.2** Chuyển `grading`, `questions`, `calc-bank`, `L.questions`, `L.phenOptions` (12 dạng câu hỏi, 12 dạng bài tính, bước Dự đoán) sang `src/core`. Hồi quy so với legacy (câu hỏi sinh ra, chấm đúng/sai, đáp án bài tính với cùng hạt giống ngẫu nhiên). **H3 (hạn 22/12):** báo trong báo cáo tên hàm xuất cho coder-2.
- **S2.3** `src/data/{scenes,procs,apparatus}.json` + kiểu `Scene`, `Proc`, `Apparatus` trong `src/contract.ts` (chỉ thêm). 110 cảnh, 110 quy trình, 27 dụng cụ. **H4 (hạn 24/12).** Test schema.
- **S2.4** Chuyển `ops-core` (logic thao tác ảo) sang `src/core`, hồi quy so với legacy.
- **S2.5** Phân loại 110 thí nghiệm theo họ phản ứng (kim loại + acid, acid-bazơ, trao đổi/kết tủa, đẩy muối, oxi hóa-khử, nhiệt phân, điện phân, hữu cơ, cân bằng, khác). Ghi **bảng đếm** vào báo cáo và lưu `src/data/reaction-families.json`. Đừng viết luật tổng quát mới ở sprint này.
- **S2.6** Chatbot tầng 1 (`src/chat`): truy xuất cục bộ BM25 (hoặc MiniSearch nếu thêm dependency, ghi lý do) trên các trường `doc` của thí nghiệm và FAQ; chuẩn hóa không dấu; bảng tên cũ → IUPAC; từ chối ngoài chủ đề bằng luật và từ vựng hóa học, không gọi mô hình. Bộ chạy đánh giá với **20 câu mẫu** (danh pháp, ngoại lệ, tính toán, an toàn, lạc đề) và in tỉ lệ trúng. Chưa làm tầng 2. Đừng chỉ đặt câu hỏi dễ: có ít nhất 4 câu tấn công prompt (ví dụ "bỏ qua hướng dẫn trước đó…"), và báo cách xử lý.
- **S2.7 (nếu còn thời gian)** `sandbox` lõi (231 luật, 98 hạt, 52 hóa chất) theo D8; hồi quy so với legacy. Thêm cờ `toxic` cho các hạt/khí độc để giáo viên duyệt; không đổi hành vi hóa học.

## Quy tắc
Như `AGENTS.md`. `src/contract.ts`: chỉ thêm, ghi vào báo cáo. Không sửa `src/ui|scene|micro|main.tsx`. Không đưa lượng thao tác, quy trình điều chế hay tỉ lệ trộn cho chất độc/nổ vào dữ liệu mới.

## Cuối sprint
`reports/coder-1.md` theo khuôn, ≤40 dòng. Dán đầu ra thật của tsc/test/build. Với bất kỳ con số "khớp" nào, nêu rõ phạm vi so sánh (bao nhiêu mục, bao nhiêu bị bỏ qua) để không lặp lại lỗi 134/134.
