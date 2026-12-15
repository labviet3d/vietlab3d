# coder-1 · Sprint 2 (tạm: S2.1, S2.2 xong) · 2026-12-15
Nhánh: coder-1/s2-core (worktree vietlab3d-coder-1, từ coder-1/s1-core)   Commit cuối: 3580ac9
## Đã làm
- S2.1 xong (edd685d): src/core/visual.ts (createReaction, VisualState, progressAt, timeScaleFor), src/core/adapter.ts (computeReactionCore: thay thế được computeReaction của src/engine). src/engine KHÔNG đổi.
- S2.2 xong (H3): chuyển nguyên văn grading/questions/calc-bank/util; API cho coder-2 ở src/core/legacy/: questions (TYPES, typeLabel, generate(type,opt), forTube, fromTube, compare, tubeTitle, labTasks), calcBank (forms, generate(i), example(i)), grading (grade(q,resp,ctx), gradeEquation, matchFill, parseEquation, store), util (U.seed/rand/fmt/parseNum/close, plainText); src/core/library.ts: questions(it,list), phenOptions, gradeLib, eqHtml, speciesHtml, exprHtml, shuffle, hash.
- S2.3–S2.7: chưa
## Số liệu thật
- tsc --noEmit: không lỗi. npm test: 12 file, 76/76 đạt. npm run build: đạt.
- Hồi quy S2.2 (hạt giống cố định, JSON giống hệt): 60/60 câu hỏi (12 dạng × 5 hạt), 60/60 bài tính + 12/12 ví dụ mẫu, 120 kết quả chấm (đáp án đúng và sai; dạng "lab" bỏ qua vì có hàm), 7 phương trình viết tay, 8 bộ forTube/compare (4 cặp), 110/110 bộ L.questions. Không mục nào bị bỏ qua trừ "lab" (12 dạng × 5 hạt có 5 câu lab chỉ so JSON, không chạy check).
- S2.1 hồi quy: 384/384 lần chạy mô phỏng khớp legacy (thời gian kết thúc, nH₂ cuối).
## Thay đổi hợp đồng
Chỉ thêm: ReactionInput.acid?, ReactionStateExt, ProgressExt (limitedBy, duration, timeScale; solidRemainingFrac, gasMl, rate, heat, phenomena). Giữ nguyên nZn/znRemainingFrac. Ánh xạ: nZn→nSolid (start.nSolid), znRemainingFrac→solidRemainingFrac (bằng nhau, đã test), limiting→limitedBy.
## So bản cũ (src/engine) và lõi (9 ca Mg/Zn/Fe × 3 điều kiện)
nH₂ tối đa lệch ≤1,3% (khối lượng mol nguyên vs chính xác); limiting khớp trên ca thử trừ khi hai bên cân bằng sát. Thời gian: lõi chạy giây mô phỏng thật (Mg 1 M 50 mL 1 g: 133 s; Zn: 326 s; Fe: 1007 s; ca 60 °C 3 M: 2–10 s), adapter nén về 18,6 s. Tỉ lệ thời gian Mg:Zn:Fe lõi ≈ 1:2,5:7,6, engine cũ dùng κ 4:1:0,4.
## Chưa kiểm chứng
Module chuyển nguyên văn dùng // @ts-nocheck (sinh bởi scripts/port-legacy.py); văn bản câu hỏi có thẻ <sub>/<sup> (render có làm sạch hoặc U.plainText). Adapter chưa nối vào UI. rate 0–1 của adapter là ngưỡng chọn tay.
## Cần từ phiên khác
Coder-2: đổi sang computeReactionCore khi sẵn sàng. Chưa có Q về nội dung 57 mục teach (Q2).
