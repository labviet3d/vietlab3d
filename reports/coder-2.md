# coder-2 · Sprint 3 (S3.1, S3.2, S3.3 bản đầu) · 2026-12-16
Nhánh: coder-2/s3-ui (worktree ../vietlab3d-coder-2, trên coder-1/s3-integration b6615af)   Commit cuối mã: e5e3e37
## Đã làm
- S3.1 xong (fbd6b47): `scene/compute.ts` đưa đường chính (metal-hcl: ui, micro, scene) qua `computeReactionCore`. **Cu + HNO₃ vẫn dùng engine cũ** vì lõi chưa có nhánh HNO₃ (comment `shortcut`). Thẻ HH11-NS-008/009 mở bàn 3D đúng chế độ đặc/loãng. Chưa "bỏ hẳn" src/engine.
- S3.2 xong (e5e3e37): bước 1 Dự đoán dùng `phenOptions` theo từng thẻ (có đúng/sai, ghi vào Tiến độ); bước 3–5 đọc `doc` + `questions`/`gradeLib`; tab Luyện tập (11 dạng, bỏ dạng lab) và Bài tính (12 dạng, lý thuyết/phương pháp) dùng `src/core/legacy` + `G.grade`. Không còn câu mẫu Zn+HCl.
- S3.3 bản đầu (24cae65, e5e3e37): `scene/scene2d.ts` (cộng dồn giai đoạn, nội suy), `scene2d-draw.ts` (7 kiểu bình, ~30 khóa), `scene2d-view.tsx` (nhiều bình, thanh thời gian, nhãn). Bước Quan sát của mọi thẻ dùng cảnh 2D này (110/110 có cảnh; 22 cảnh nhiều bình vẽ cạnh nhau).
- Chưa: S3.3 chất lượng hình (xem dưới), S3.6 (từ 01/01).
## Số liệu thật (chạy lại sau e5e3e37, checkout sạch + legacy đã commit)
- `npx tsc --noEmit`: No errors found
- `npm test`: 20 file, 100/100 đạt
- `npm run build`: đạt
- Chrome headless (CDP, swiftshader): duyệt cả 110 thẻ (chọn dự đoán → khóa → Quan sát → kéo thời gian 0/1/2): 108 thẻ có canvas, 0 lỗi console; 2 thẻ còn lại là NS-008/009 mở bàn 3D (đúng thiết kế). Ảnh: `reports/coder-2-shots/` (8 kiểu cảnh + Cu/HNO₃; chưa commit).
## Thay đổi hợp đồng
không. Ghi chú: comment `Scene` trong contract nói cảnh nhiều bình dùng khóa '0','1','2'; dữ liệu thật là **mảng** theo bình trong mỗi giai đoạn (code đã theo dữ liệu).
## File
- src/scene: thêm compute, scene2d(+test), scene2d-draw, scene2d-view; sửa index
- src/ui: thêm quiz(+test); viết lại steps; sửa shell(.css, test), bench, index; src/micro/index.tsx đổi import
## Chưa kiểm chứng / hạn chế
- Hình 2D là bản vẽ mới của tôi, KHÔNG so với bộ vẽ legacy (scene.js); chỉ ~30/44 khóa trạng thái được vẽ (chưa: e/b1/b2/mb điện phân chi tiết, mir, et, spk, fs, st, tp, ck, burette, rc, rl, pin, hood). Chưa duyệt từng ảnh trong 110; mới xem tay 4–5 ảnh. Cần giáo viên/chủ dự án xem.
- Chưa thử Chrome có GPU, chưa đo FPS (chưa đo). Máy yếu chưa thử. Chưa in thật. Bàn phím chưa thử tương tác thật.
- Dạng câu hỏi `lab` chưa có giao diện. Rate/thời gian lõi mới chưa so sánh bằng mắt với cảnh cũ Mg/Zn/Fe.
## Cần từ phiên khác / chủ dự án
- coder-1: nhánh HNO₃ trong lõi để bỏ engine cũ; xác nhận độ đúng 2D của các khóa chưa vẽ.
- Chủ dự án: xem ảnh và duyệt hướng 2D trước khi tôi làm tiếp 22 cảnh nhiều bình và S3.6.
