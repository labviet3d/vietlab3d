# coder-1 · S3.13–S3.15 (nhánh coder-1/tests-ci, từ origin/main 1bff382) · 2026-12-16
Nhánh: coder-1/tests-ci   Commit: 1f38299 (+ báo cáo). Chưa push/PR, không đổi cài đặt GitHub.
## S3.13 Test lỗi hết thời gian khi máy tải
- Nguyên nhân thật: testTimeout mặc định 5 s; hai test lưới 384 mô phỏng (chemistry.test.ts "mô phỏng chạy đến cuối…" và visual.test.ts "cuối quá trình khớp mô phỏng…") tốn 0,55 s và 0,77 s khi máy rảnh (nặng nhất; cả bộ 122 test ~2,4 s). Khi CPU quá tải thì vượt 5 s. Vitest chạy các file song song nên các test nặng tranh nhau lõi.
- Đo (12 lõi; 150 tiến trình `node` vòng lặp bận chạy cùng, tức ~12 lần quá tải; mỗi lần chạy toàn bộ npm test): TRƯỚC: 3/3 lần có test lỗi (2, 2, 1 test; test chậm nhất 11,7 s / 8,7 s / 5,6 s), chỉ hai test trên lỗi. Với 48 tiến trình bận (4 lần quá tải) 4/4 lần đạt, chậm nhất 2,7 s: lỗi chỉ xuất hiện khi quá tải nặng.
- Sửa: vite.config.ts đặt test.testTimeout = hookTimeout = 30000. Không xóa/nới kiểm tra, không đổi số test (122). SAU (cùng tải 150): 3/3 lần 0 test lỗi, chậm nhất 9,7 / 6,7 / 9,3 s (< 30 s). Không giảm công việc trùng: hai lưới kiểm hai lớp khác nhau (mô phỏng gốc và createReaction).
## S3.14 size-guard
- scripts/ci-size-guard.sh repo: reports/ chỉ nhận reports/coder-N[-tên].md, reports/archive/** và reports/*-shots/**; tệp THÊM MỚI ở archive/shots (không phải .md) ≤ 300 KB (307200 byte; lớn nhất hiện có 242 KB); tệp chỉ SỬA không bị kiểm lại ngưỡng. Mọi tệp khác trong reports/ bị chặn. PNG ngoài public/, docs/ và reports/*-shots/ bị chặn; ảnh thêm mới > 500 KB (512000 byte) bị chặn ở mọi nơi. JS dist ≤ 2.097.152 byte (không đổi).
- Kiểm: so với origin/main và với base 2cf23f6 (toàn bộ lịch sử Sprint, trước đây KHÔNG đạt) đều đạt. Âm tính (đều bị chặn đúng): reports/notes.md, reports/other/f.txt, reports/x-shots/mid.png 400 KB, reports/archive/big.bin 400 KB, stray.png, public/huge.png 600 KB; cho qua đúng: reports/coder-3.md, reports/coder-2-extra.md, shots 100 KB, archive 100 KB, public/ok.png, stray ngoài thì không. Sửa s0.png và .gitignore có sẵn trong shots: đạt.
## S3.15 Node 24
Chỉ có Node 22.22.3 trên máy (không có nvm/fnm/volta, không tải thêm công cụ). Ma trận verify GIỮ NGUYÊN (một Node theo .nvmrc); Node 24 CHƯA thử. engines cho phép 24 (vitest ^22.12||^24||>=26).
## Số liệu thật (chạy lại ở 1f38299)
tsc --noEmit: 0 dòng lỗi. npm test: 24 file, 122/122 đạt. vite build đạt, JS 1.705.081 byte; ci-size-guard.sh dist đạt.
## Chưa kiểm chứng
Tải giả lập bằng tiến trình bận cục bộ, không phải runner GitHub. Ngưỡng 30 s là chọn tay. Chưa chạy workflow trên GitHub.
