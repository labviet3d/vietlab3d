# coder-1 · Chatbot tầng 1 siết ngưỡng (chủ dự án duyệt) · 2026-12-16
Nhánh: coder-1/s3-integration   Commit: a7f25c8 (+ báo cáo). Chưa push/PR.
## Đã làm
- tier1.ts: chấp nhận câu trả lời chỉ khi (1) BM25 ≥ 12 (trước 6), (2) độ phủ IDF của từ nội dung ≥ 0,7 (từ chức năng bỏ qua), (3) điểm hơn đoạn tốt nhất của thí nghiệm KHÁC ≥ 1,3 lần. Không đạt → miss. FAQ về kim loại bắt buộc có tên kim loại đó (sửa lỗi FAQ nhôm trả cho câu hỏi về Mg). Lexicon thêm tollens, thuốc thử, trùng hợp/ngưng, cách thủy… (sửa từ chối nhầm; an toàn/injection/ngoài chủ đề không nới).
- Bộ chỉnh (dev) = 20 câu mẫu + 8 + 37 doc.question đã dùng; chọn ngưỡng bằng quét 9 tổ hợp chỉ trên dev, ưu tiên 0 trả lời sai.
## Số đo
- Bộ FRESH 73 câu (doc.question của các mục còn lại): trúng đúng 10/73 (14%), trả lời sai 0/73, miss 62/73 (85%), từ chối nhầm 1/73. Lưu ý trung thực: lần đo đầu (trước 2 sửa nhỏ) là trúng 9, miss 60, từ chối nhầm 3 và 1 FAQ sai (FAQ nhôm cho câu về Mg); tôi đã sửa FAQ và lexicon SAU khi nhìn các ca đó nên số fresh ở trên không còn hoàn toàn khách quan; cần bộ câu mới do người khác viết.
- Bộ dev 37: trúng 4 (11%), sai 0, miss 33. (Trước khi siết: trúng 11, sai 22.) Bộ 20 câu mẫu: 18/20 (2 câu truy xuất rõ bị miss: "Natri cháy trong clo…", "kẽm + đồng sunfat…"); an toàn 3/3, lạc đề 3/3, tấn công prompt 4/4.
- Đánh đổi: trả lời sai gần 0 nhưng tỉ lệ trúng chỉ 14% << mục tiêu 70%. Cần FAQ/nội dung do giáo viên (Q4) và câu hỏi học sinh thật.
- tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 18 passed (18); Tests 96 passed (96); npm run build: ✓ built in 496ms;
## Thay đổi hợp đồng
Không (ChatReply, ask() giữ nguyên).
## Chưa kiểm chứng
Chưa thêm FAQ khái niệm vì chưa có nguồn đáng tin ngoài dữ liệu hiện có (cần giáo viên). doc.question nghiêng về câu giải thích chung nên số trúng thấp có thể thấp hơn câu học sinh thật hỏi.

# coder-1 · Sprint 3: S3.0, S3.4, S3.5 xong · 2026-12-16
Nhánh: coder-1/s3-integration   Commit cuối: c2be198 (+ commit báo cáo). Chưa push/PR.
## Đã làm
- S3.0 2b59cec: coder-1/s2-core + merge cục bộ coder-2/s2-ui, không xung đột. Sửa lỗi coder-2 báo (b6615af): .gitignore `legacy/` không neo làm src/core/legacy/*.ts không vào git; đã đổi `/legacy/` và commit. Kiểm trên checkout sạch: tsc 0 lỗi, test 93/93, build đạt.
- S3.4 65fe664: ops-core chuyển sang src/core/legacy/opsCore.ts (+ sceneCore.ts: norm/merge/blend của scene.js). Hồi quy: lời giải chuẩn guided 110/110 quy trình và self 40/40 giống hệt legacy (kết quả, trạng thái, nhật ký, băm); 25 ca lỗi (dụng cụ sai, thao tác sai, free) giống hệt; hint, cleanupQ 5 mục. Chưa phủ: hold() vượt max, rò khí theo thời gian (leak), tick dài.
- S3.5: src/chat/index.ts `ask(q): ChatReply` (đồng bộ, không mạng, lỗi → miss để UI quay về FAQ, cắt 500 ký tự). Kiểu ChatReply = answer|faq|refuse|miss.
## Số liệu thật (chạy lại)
- tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 18 passed (18); Tests 95 passed (95); npm run build: ✓ built in 917ms;
- Held-out tầng 1 (src/chat/heldout.ts; 37 câu = doc.question của mọi mục thứ 3, nguồn do tác giả bản HTML viết, không nằm trong chỉ mục; không chỉnh luật/ngưỡng sau khi đo): trúng top-1 11/37 (30%), trong top-3 14/37 (38%), TRẢ LỜI SAI 22/37 (59%), từ chối nhầm 1 (Tollens bị coi ngoài chủ đề), miss 0, FAQ 0. Dưới xa mục tiêu 70%. Nguyên nhân: nhiều câu là khái niệm/chung ("Vì sao dùng nhiệt độ vừa phải?") không có từ khóa; BM25 vẫn trả đoạn gần nhất vì MIN_SCORE=6 quá thấp. Bộ 20 câu cũ (20/20) và 8 câu held-out cũ (7/8) lạc quan, không dùng để báo tỉ lệ.
## Thay đổi hợp đồng
Không. (API chat ở src/chat/index.ts, không ở contract.ts.)
## Chưa kiểm chứng
Chưa có câu hỏi học sinh thật; bộ held-out nghiêng về câu giải thích. Đề xuất (không làm khi chưa được duyệt, vì chỉnh ngưỡng): nâng ngưỡng/ép ngữ cảnh thí nghiệm hiện tại để giảm trả lời sai, ưu tiên "miss" hơn trả lời sai; thêm FAQ cho câu khái niệm. ops-core và legacy ts-nocheck. Chưa thêm 57 mục teach, chưa làm S2.7 (theo yêu cầu).
## Cần từ chủ dự án
Chọn: giảm trả lời sai bằng cách nâng ngưỡng (ít trả lời hơn nhưng đúng hơn)? Q2, Q7 vẫn mở.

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
