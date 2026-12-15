# Sprint 2 · coder-2 (giao diện, cảnh, vi mô) · 16–26/12/2026

Đọc: `AGENTS.md`, `PLAN.md` (mục Quyết định mới và Sprint 2), `SYSTEM_DESIGN.md` (5.2, 5.5). Làm trong worktree `../vietlab3d-coder-2`. Nhánh: `coder-2/s2-ui`.

## Việc đầu tiên: sửa nhánh
Nhánh Sprint 1 của bạn có 2 commit cherry-pick từ coder-1. Sau khi chủ dự án đưa `coder-1/s1-core` về đúng, chạy `git rebase coder-1/s1-core` (git tự bỏ commit trùng), chạy lại `npm ci`, `npm test`, rồi mới làm tiếp. Ghi kết quả vào báo cáo.

## Nhiệm vụ
- **S2.a** Thay bộ lọc tạm `ui/library-filter.ts` bằng `src/core/library.ts`. Xóa Catalog 53 mục cũ (`ui/learning.tsx`) nếu không còn thành phần nào dùng. Test đạt.
- **S2.b** Tab **Tiến độ** (lưu IndexedDB: thí nghiệm đã xem, kết quả dự đoán, điểm luyện tập; có xóa dữ liệu); tab **Giáo viên** (quy trình 5 bước, gợi ý đối chiếu Thông tư 02/2025/TT-BGDĐT, lấy ý từ `legacy/js/teacher.js`; viết lại ngắn, không chép nguyên văn dài); **phiếu học tập** in qua CSS in ("In/Lưu PDF"); **chế độ trình chiếu** cho giáo viên.
- **S2.c** (sau **H3** của coder-1, dự kiến 22/12) Tab **Luyện tập** và **Bài tính** đọc API `src/core` (12 + 12 dạng); bước 1 Dự đoán lấy câu hỏi thật; bước 3–5 của khung 5 bước (Giải thích, Kết nối, Vận dụng) đọc trường `doc` của `LibraryItem`. Chưa chờ H3: dựng giao diện với dữ liệu giả có cùng kiểu.
- **S2.d** **Bản đề xuất, chưa viết mã cảnh mới.** Cách vẽ cảnh vĩ mô cho 110 thí nghiệm từ `scenes.json` (sau **H4**, dự kiến 24/12; trước đó đọc `legacy/js/data-scenes.js` và `scene.js`): (1) dùng lại bộ vẽ 2D legacy trong một React wrapper, (2) viết bộ vẽ react-three-fiber đọc `VisualState`, (3) lai. Với mỗi phương án nêu: công ước lượng (ngày), rủi ro hiệu năng trên máy yếu, mức dùng lại cảnh kim loại + HCl hiện có. Ghi ≤1 trang vào báo cáo. Research sẽ chốt cùng chủ dự án.

## Quy tắc
Như `AGENTS.md`. Chỉ đọc `src/contract.ts`, `src/core`, `src/data`. Cần đổi hợp đồng hay thêm dependency: ghi vào báo cáo "Cần từ phiên khác" (IndexedDB dùng API trình duyệt, không cần gói mới nếu viết ngắn; nếu muốn dùng `idb`, ghi lý do). Giao diện tiếng Việt, truy cập bàn phím được, nhẹ cho máy yếu.

## Cuối sprint
`reports/coder-2.md` ≤40 dòng. Dán đầu ra thật của tsc/test/build. Nói rõ cái gì đã thử trên trình duyệt thật và cái gì chỉ headless. Việc chưa xong ghi "chưa".
