# coder-1 · S3.13–S3.17 · 2026-12-17
Nhánh: coder-1/data-group (đã gộp origin/main, không rebase). Chưa push/PR, không đổi cài đặt GitHub.
## S3.13–S3.15 (từ nhánh coder-1/tests-ci, PR #10, tóm tắt)
- S3.13: test lưới 384 mô phỏng (chemistry.test.ts, visual.test.ts) vượt testTimeout 5 s khi CPU quá tải (150 tiến trình bận/12 lõi: 3/3 lần lỗi, chậm nhất 11,7 s). Sửa: vite.config.ts testTimeout=hookTimeout=30000; sau sửa 3/3 lần 0 lỗi (chậm nhất 9,7 s). Không nới kiểm tra.
- S3.14: ci-size-guard.sh repo: reports/ chỉ nhận coder-N[-tên].md, archive/**, *-shots/** (thêm mới không phải .md ≤ 307200 B); PNG chỉ ở public/, docs/, reports/*-shots/; ảnh thêm mới ≤ 512000 B; JS dist ≤ 2.097.152 B.
- S3.15: chỉ có Node 22.22.3; ma trận giữ nguyên, Node 24 CHƯA thử.
## S3.16 Nhóm chất cho 110 mục
- library.json (scripts/classify-groups.cjs, chạy sau export-library.cjs) + LibraryItem (chỉ thêm, tùy chọn): group (nhóm của chất tham gia đầu, không tính nước, phương trình đầu), groups (mọi nhóm chất tham gia), groupBasis 'eq'|'name', groupAmbiguous, groupReviewed. Test schema 110/110.
- group: Muối 28, Hữu cơ 36, Khí 16, Kim loại 16, Khác 9, Axit 4, Bazơ 1. groups: Muối 40, Hữu cơ 36, Khí 28, Axit 22, Kim loại 18, Bazơ 16, Khác 19.
- Mơ hồ 71/110 (64 chất tham gia ≥2 nhóm; 7 đoán theo tên vì không có phương trình). Tất cả groupReviewed:false.
- Khác bản đoán coder-2 (groups.ts, theo từ khóa tên): 46/110 group chính (khác tiêu chí). Không có trường tên thường gọi; không bịa.
- CHO UI (labviet-design): lọc bộ lọc nhóm bằng `item.groups.includes(nhóm)` (một mục hiện ở mọi nhóm của nó), KHÔNG dùng `item.group` (Zn + HCl thành Kim loại nên Axit chỉ 4 mục). Hiển thị nhãn nhóm thì dùng `group`. Vì groupReviewed:false, nếu hiển thị phải ghi "chờ giáo viên duyệt"; groupAmbiguous có thể dùng để thêm dấu "?".
- Giới hạn: phân loại bằng công thức, không phải hóa học có thẩm quyền; oxit → Khác; ion → Muối; polymer/cellulose → Hữu cơ.
## S3.17 Chọn cảnh 3D (node scripts/scene-table.cjs)
Kiểu bình → số thẻ: tube 69 · beaker 16 · jar 9 · reactor 6 · cell 5 · burner 3 · flask 2; 22 thẻ nhiều bình. Khóa nhiều nhất: lỏng (tube 64), rắn 24, bọt 24, kết tủa 21. Jar toàn mức 3–4.
Đề xuất 10 thẻ đơn bình mức 1–2: DH10-001, HH12-IIA-012, HH10-TDPU-014, HH10-NLH-012, HH10-NLH-013, DH11-010, DH12-012, HH12-EST-002, DH11-006, DH11-014 (phủ 21/41 cặp kiểu:khóa).
## Số liệu thật (chạy lại sau gộp)
tsc --noEmit: 0 dòng lỗi. npm test:  Test Files 28 passed (28); Tests 168 passed (168); vite build: ✓ built in 959ms; size-guard dist: size-guard: đạt | repo: size-guard: đạt
## Chưa kiểm chứng
Nhóm chất chưa giáo viên duyệt; cảnh đề xuất chưa dựng 3D; tải giả lập cục bộ, chưa chạy workflow trên GitHub.

# coder-1 · S3.20 Tách doc khỏi library.json (nhánh coder-1/doc-split, từ origin/main 1305eaa) · 2026-12-17
Commit: 79ff1f8 (+ báo cáo). Chưa push/PR. Không đụng src/ui, src/scene.
- scripts/split-library.cjs (chạy sau classify-groups) sinh src/data/library-lite.json (141 KB, gzip 25,0 KB; doc chỉ giữ ident/chem/micro cho tìm kiếm/phân loại đồng bộ) và library-docs.json (205 KB, gzip 36,1 KB; hồ sơ đầy đủ theo mã). library.json (321 KB, gzip 49,0 KB) VẪN là nguồn gốc, không đổi; test: lite + docs ghép lại = library.json cho 110 mục.
- API src/data/docs.ts: loadDocs() (chunk tải trễ), getDoc(code) bất đồng bộ, docSync(code) (undefined tới khi nạp), docOf(item) đồng bộ cho mục đầy đủ lẫn lite (không bịa: trường chưa nạp để rỗng), withDocs(lite). core/library.ts dùng docOf nên chạy với cả hai loại mục. Hợp đồng THÊM: LibraryDocCore, LibraryItemLite.
- Chatbot: tier1.ts không còn import library.json (buildEngine, answer(q, engine)); sync.ts giữ đường đồng bộ cũ (ask); lazy.ts có askAsync/loadChat dựng chỉ mục từ lite + docs. Test: askAsync = ask cho 28 câu eval + 110 doc.question + câu rỗng/injection/hazard; số đo không đổi: fresh 73 câu: 10 đúng, 0 sai; dev 37: 4 đúng, 0 sai.
- Đo JS ban đầu (bản thăm dò trong scratchpad, một điểm vào dùng core/library + chat, minify): TRƯỚC (library.json + ask) 327.401 B, gzip 59,3 KB; SAU (library-lite + askAsync, lite import tĩnh như Thư viện sẽ làm) 169.134 B, gzip 34,7 KB, kèm chunk tải trễ library-docs 201.433 B (gzip 36,0 KB). Giảm ≈158 KB thô (−48%), ≈24,6 KB gzip ở JS ban đầu. Bản dựng THẬT HIỆN KHÔNG ĐỔI: JS 1.731,11 kB (trước 1.730,76; +0,35 kB mã mới) vì giao diện còn import library.json đầy đủ.
- CÒN PHẢI ĐỔI Ở GIAO DIỆN: src/ui/chat.tsx:2 (ask → askAsync từ '../chat/lazy'; dòng 47 ask(q) → await askAsync(q)), :6 import library.json → library-lite.json (haystack dòng 33 đã chạy với lite); src/ui/library-tab.tsx:3 và src/ui/steps.tsx:5 đổi sang library-lite.json; src/ui/steps.tsx:69 và :78 (item.doc) và src/ui/worksheet.tsx:22 (item.doc.question) cần hồ sơ đầy đủ: docOf(item) sau await loadDocs(), hoặc getDoc(code); src/ui/steps.tsx:88 questions(item, LIB) cần docs đã nạp (explain dùng risk/macro/micro); src/scene/safety.tsx:2 chỉ đọc mức: đổi sang library-lite.json. Khi hết import library.json ở src/ui và src/scene, bản dựng thật bỏ ≈180 KB thô khỏi JS ban đầu.
- Số thật: tsc 0 dòng lỗi; npm test 30 file, 174/174; vite build đạt; size-guard dist đạt.
## Size-guard JS tải ban đầu (thiết kế sẵn, CHƯA bật trong CI)
`scripts/ci-size-guard.sh initial` đo tổng .js được dist/index.html tham chiếu khi tải (thẻ script src + link modulepreload; chunk import() động không tính). Không đặt MAX_INITIAL_JS_BYTES thì chỉ đo (luôn đạt); đặt thì vượt là lỗi. Ngưỡng tổng 2.097.152 và mode `dist` KHÔNG đổi. Chạy: `npx vite build && MAX_INITIAL_JS_BYTES=<byte> scripts/ci-size-guard.sh initial`. Tự kiểm: `bash scripts/ci-size-guard.selftest.sh` (dist giả; 6/6: đo bỏ chunk lazy, tổng đúng, dương 1300=1300, âm 1299, tệp tham chiếu thiếu, thiếu index.html). Hiện tại: 1.731.117 B (1 chunk). Để bật: thêm bước sau "size-guard dist" trong ci.yml với ngưỡng do chủ dự án chọn.
## Chưa kiểm chứng
Số "sau" là bản thăm dò, chưa phải bản dựng thật của app; chưa thử trình duyệt (tải trễ docs, trạng thái chờ trong UI).
