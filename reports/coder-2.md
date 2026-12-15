# coder-2 · Sprint 1 (khung giao diện) · 2026-12-15
Nhánh: coder-2/s1-shell-ui (worktree ../vietlab3d-coder-2)   Commit cuối: 5fe9330
## Đã làm
- T2.1 xong: giữ `scene` (Lab, đèn cồn, kẹp, hạt rơi, playback), `micro`, `Controls`/Catalog/Training/Nitric (còn chạy, có test); chưa xóa gì. `ui/learning.tsx` Catalog (53 mục cũ) sẽ thành thừa khi Thư viện mới thay thế → xóa sprint sau.
- T2.2 xong: `ui/shell.tsx` 6 tab (ARIA tablist, phím ←→/Home/End), giao diện sáng; 5 tab chưa làm hiện khung “đang chuyển”. Cảnh kim loại + HCl (`ui/bench.tsx`) mở từ thẻ ghim “Bàn thí nghiệm 3D” trong Thư viện, hành vi giữ nguyên.
- T2.4 xong: `ui/steps.tsx` 5 bước; Dự đoán (chọn, khóa) và Quan sát (Bắt đầu/Tạm dừng/Làm lại bằng `frameloop`), bước 3–5 là khung. Dữ liệu mẫu Zn + HCl cứng; thẻ khác mở cùng khung kèm cảnh báo “dữ liệu mẫu”.
- T2.3 một phần: Thư viện đọc `src/data/library.json` (110 mục): tìm không dấu, lọc lớp/mức/loại, cây lớp→chương→bài, nhãn mức (chữ + màu), bấm thẻ vào khung. Lọc tạm ở `ui/library-filter.ts`; **chưa** đổi sang `src/core/library.ts` (H2 chưa có).
## Số liệu thật
- `npx tsc --noEmit`: không lỗi
- `npm test`: 60/60 đạt (10 file; 51 cũ + 9 mới)
- `npm run build`: đạt (cảnh báo chunk >500 kB, có từ trước)
- Khớp legacy: 110 mục; lớp 30/42/38; mức 18/52/27/13; hazard 53 (test lọc)
## Thay đổi hợp đồng
không
## File đã thêm/sửa/xóa
- src/ui: thêm shell, bench, steps, library-tab, library-filter (+css, +2 test); sửa controls.css (`#root` → `.bench`)
- src: sửa main.tsx (render Shell)
- Cherry-pick từ coder-1 (không sửa): bản cherry-pick của 9fec8a3 và 7c37b6e (library.json, contract, scripts)
## Chưa kiểm chứng
- Chỉ headless (swiftshader) chụp được tab Thư viện; chưa bấm thử bàn 3D, bước Quan sát, Tạm dừng trên trình duyệt thật. Không có FPS thật.
- Bàn phím mới kiểm bằng đọc mã + test render tĩnh, chưa thử tương tác thật.
## Cần từ phiên khác / từ chủ dự án
- **Nhánh `coder-2/s1-shell` bị nhiễm**: coder-1 commit 2 commit (9fec8a3, 7c37b6e) lên nhánh này trong thư mục gốc. Tôi làm ở worktree riêng trên nhánh mới `coder-2/s1-shell-ui` (từ ecb9b89 + cherry-pick 2 commit đó). Chủ dự án chọn nhánh nào đưa vào PR; coder-1 nên không dùng thư mục gốc.
- coder-1: H2 `src/core/library.ts` (để thay lọc tạm). Không cần dependency mới.
