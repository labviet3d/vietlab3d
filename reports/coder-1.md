# coder-1 · S3.0 xong (đầu file); S3.4, S3.5 đang làm · bên dưới là báo cáo Sprint 2
## S3.0 (2026-12-16)
Nhánh coder-1/s3-integration = coder-1/s2-core + merge cục bộ coder-2/s2-ui. SHA merge 2b59cec. Không xung đột, không sửa vùng 2. Chạy lại: tsc --noEmit 0 lỗi; npm test 17 file, 90/90 đạt; npm run build đạt. Chưa push/PR.

# coder-1 · Sprint 2 · 2026-12-15 (S2.1, S2.2, S2.3, S2.5, S2.6 xong; S2.4, S2.7 chưa)
Nhánh: coder-1/s2-core (worktree vietlab3d-coder-1)   Commit cuối: e6c7f43 (trước commit báo cáo; chưa push, chưa PR)
## Đã làm
- S2.1 edd685d: src/core/visual.ts (createReaction, VisualState, progressAt, timeScaleFor), adapter.ts (computeReactionCore thay computeReaction của src/engine, engine KHÔNG đổi).
- S2.2 3580ac9 (H3): src/core/legacy/{questions,calcBank,grading,util}.ts (SINH TỰ ĐỘNG từ legacy bởi scripts/port-legacy.py, ts-nocheck). Hàm: questions.{TYPES,generate,forTube,fromTube,compare,labTasks}, calcBank.{forms,generate,example}, grading.{grade,gradeEquation,matchFill,store}, U.{seed,fmt,parseNum,plainText}; src/core/library.ts: questions, phenOptions, gradeLib, eqHtml.
- S2.3 af2031d (H4): src/data/{scenes,procs,apparatus}.json + kiểu Scene/Proc/Apparatus. 110 cảnh, 110 quy trình, 33 dụng cụ (brief ghi 27; header legacy cũng ghi 27, dữ liệu thật 33). 22/110 cảnh nhiều bình (v, lab là mảng).
- S2.5: src/data/reaction-families.json (luật heuristic, chưa giáo viên duyệt). Đếm: hữu cơ 35, cân bằng 15, oxi hóa-khử 14, kết tủa/trao đổi 10, đẩy 6, điện phân 5, nhiệt phân 5, acid–base 4, kim loại+acid 4, khác 12 (tổng 110). Luật MetalAcid phủ ~4–7% (chỉ 4 mục; 3 trong đó là Cu + HNO₃/H₂SO₄ đặc, ngoài phạm vi acid loãng). Ca/Al/H₂SO₄ loãng chỉ có trong mô phỏng riêng, không trong 110 mục. Lệch đã biết: "Hydrogen + chlorine" xếp "đẩy".
- S2.6: src/chat/{normalize,bm25,guard,tier1,eval}.ts: BM25 tự viết (không thêm dependency), bảng tên cũ → IUPAC, FAQ 9 mục, từ chối bằng luật. Điều kiện thực hiện (cond) bị bỏ khỏi chỉ mục với mục mức 3–4.
- S2.4 (ops-core), S2.7 (sandbox): chưa.
## Số liệu thật (chạy lại trên nhánh này)
- tsc --noEmit: 0 dòng lỗi (0 = sạch). npm test:  Test Files 15 passed (15); Tests 87 passed (87); npm run build: ✓ built in 681ms;
- Hồi quy S2.1: 384/384 lần chạy mô phỏng khớp legacy. Hồi quy S2.2 (hạt giống cố định, JSON giống hệt): 60/60 câu hỏi (12 dạng × 5 hạt), 60/60 bài tính, 12/12 ví dụ mẫu, 120 kết quả chấm (đúng/sai; dạng lab bỏ qua vì chứa hàm), 7 phương trình viết tay, 8 bộ forTube/compare, 110/110 L.questions.
- Chatbot tầng 1: 20/20 trên bộ 20 câu mẫu (danh pháp 4/4, ngoại lệ 3/3, tính toán 3/3 là "miss→tầng 2", an toàn 3/3, lạc đề 3/3, tấn công prompt 4/4). CẢNH BÁO: luật và ngưỡng BM25 (MIN_SCORE=6) được chỉnh trên chính bộ này nên 20/20 bị lạc quan. Held-out 8 câu viết sau: 7/8; sai: "Điện phân dung dịch muối ăn" trả nhầm DH10-004 thay vì HH12-DP-009 (BM25 không hiểu "muối ăn" = sodium chloride). Chưa đo tỉ lệ tầng 1 trên câu hỏi học sinh thật; mục tiêu ≥70% vẫn là mục tiêu.
## Thay đổi hợp đồng (chỉ thêm)
ReactionInput.acid?; ReactionStateExt; ProgressExt; ScenePhase, Scene, ProcChem, ProcStep, Proc, Apparatus. Ánh xạ cũ→mới: nZn→nSolid, znRemainingFrac→solidRemainingFrac (bằng nhau, đã test), limiting→limitedBy. Cũ vs lõi (9 ca Mg/Zn/Fe): nH₂ lệch ≤1,3% (khối lượng mol); thời gian lõi thật: Mg 133 s, Zn 326 s, Fe 1007 s (1 M, 50 mL, 1 g, 25 °C), tỉ lệ ≈1:2,5:7,6 so với κ cũ 4:1:0,4; adapter nén về 18,6 s.
## Chưa kiểm chứng
Adapter chưa nối UI. Module legacy chuyển nguyên văn dùng ts-nocheck, văn bản có thẻ <sub>/<sup>. Dữ liệu procs có thao tác cho mức 3–4 (định tính, chuyển nguyên từ legacy) cần giáo viên/chủ dự án rà. rate 0–1 của adapter là ngưỡng chọn tay. Họ phản ứng chỉ là heuristic.
## Cần từ chủ dự án / coder-2
Q2 (57 mục teach công khai). Coder-2: chuyển sang computeReactionCore và kiểu mới. Quyết định cho S2.7: giữ D8 hay hoãn.
