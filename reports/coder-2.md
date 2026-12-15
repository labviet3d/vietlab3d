# coder-2 · Sprint 2 (S2.a, S2.b, S2.d) · 2026-12-15
Nhánh: coder-2/s2-ui (worktree ../vietlab3d-coder-2)   Commit cuối mã: 50e4e40
## Đã làm
- Rebase: `git rebase coder-1/s1-core` báo "up to date" (nhánh đã nằm trên b3d5477, 2 commit cherry-pick đã được coder-1 có sẵn). `npm ci` + test: 72/72 trước khi sửa.
- S2.a xong (04c10f3): Thư viện dùng `src/core/library.ts` (filter, tree, LEVELS); xóa `library-filter.ts` và Catalog 53 mục cũ (+2 test của nó). Mất khả năng chọn Cu+HNO₃ qua Catalog; vẫn chọn được ở ô "Thí nghiệm" của bàn 3D.
- S2.b xong (50e4e40): tab Tiến độ (IndexedDB: đã xem, dự đoán, điểm luyện tập; nút xóa; không có IndexedDB → bộ nhớ), tab Giáo viên (5 bước + bảng NL số gợi ý, viết lại ngắn), phiếu học tập in qua CSS in ("In / Lưu PDF"), chế độ trình chiếu (chữ lớn, Esc thoát). Chưa có rubric 4 mức của legacy.
- S2.c chưa (chờ H3). S2.d: bản đề xuất bên dưới, chưa viết mã cảnh.
## Số liệu thật (chạy lại sau commit 50e4e40)
- `npx tsc --noEmit`: No errors found
- `npm test`: 12 file, 69/69 đạt
- `npm run build`: đạt
- Chrome headless (CDP, swiftshader), luồng: thư viện → tìm "halogen" (16/110) → mở thẻ → chọn dự đoán → khóa → Bắt đầu (có canvas) → Tạm dừng → Làm lại → tab Tiến độ (1 đã xem, 1 dự đoán, 2 dòng) → Giáo viên → trình chiếu bật/Esc tắt → bàn 3D có canvas; 0 lỗi console. Có ảnh chụp.
## Thay đổi hợp đồng
không
## File
- src/ui: thêm progress(.test), progress-tab, teacher-tab, worksheet; sửa steps, shell(.css), library-tab, index, learning, controls.test; xóa library-filter(.test)
## S2.d Đề xuất vẽ cảnh 110 thí nghiệm (ước lượng của tôi, chưa đo; legacy: scene.js 2D Canvas, scene3d.js 1334 dòng Three r149 đọc trạng thái từ cảnh 2D, data-scenes.js 53 cảnh × 3 giai đoạn, ~40 khóa trạng thái)
1. Bọc bộ vẽ 2D legacy: ~3–4 ngày. Nhẹ nhất (legacy đo ≈60 FPS headless). Dùng lại cảnh kim loại+HCl: không. Mất "3D".
2. R3F đọc VisualState: ~12–15 ngày. Rủi ro hiệu năng cao (cần GPU; FPS 3D thật chưa từng đo). Dùng lại Lab khoảng 30–40% (ống, bọt, hạt, đèn).
3. Lai: 2D cho cả 110 (có ngay) + 3D chỉ cho ~10 cảnh ống nghiệm/cốc phổ biến, tái dùng Lab: ~6–8 ngày + ~1,5 ngày/dụng cụ 3D thêm. Rủi ro vừa; máy yếu tự rơi về 2D.
Khuyến nghị: 3. Chưa rõ: data-scenes.js chỉ có 53 cảnh, 57 mục dạy học dùng nguồn nào (cần coder-1/H4 xác nhận).
## Chưa kiểm chứng
- Chưa thử trên Chrome có GPU và máy yếu; không có FPS thật. In thật (hộp thoại in/PDF) chưa thử, chỉ viết CSS in. Bàn phím chỉ kiểm bằng đọc mã.
- Dự đoán bước 1 vẫn là câu mẫu Zn+HCl cho mọi thẻ (chờ H3).
## Cần từ phiên khác / chủ dự án
- coder-1: H3 (câu hỏi, bài tính), H4 (scenes.json), xác nhận nguồn cảnh cho 57 mục dạy học. Không cần dependency.
- Chủ dự án chọn phương án S2.d.
