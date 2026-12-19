# PLAN: kế hoạch ngắn hạn theo module

Chỉ `labviet-research` sửa file này. Coder không sửa; báo kết quả ở `reports/coder-N.md`. Kế hoạch tổng thể: `SYSTEM_DESIGN.md`. Quy ước: `AGENTS.md`.

## Sprint 1 (15/12): XONG theo báo cáo coder, chưa hợp nhất nhánh

| Việc | Kết quả (số do coder tự báo) |
|---|---|
| coder-1 T1.1–T1.6 | scripts tách/đo legacy; `src/data/library.json` (110 mục, 53+57); `src/core/{library,reactions,simulation,substance}.ts`; `Substance` + luật `MetalAcid`, thêm Al/H₂SO₄ chỉ bằng dữ liệu. tsc sạch, 66/66 test, build đạt. Hồi quy: 12 cặp phản ứng, 432 hợp thức, 384 lần chạy khớp legacy (1e-9). |
| coder-2 T2.1, T2.2, T2.4, T2.3 (một phần) | khung 6 tab, khung 5 bước, tab Thư viện đọc 110 mục với bộ lọc tạm. tsc sạch, 60/60 test, build đạt. Chỉ kiểm headless. |

Đã sửa: số "134/134 cân bằng" của research là **sai**; đúng là 134 phương trình = 127 cân bằng + 7 bỏ qua (2 hằng số K_C, 5 polymer/hệ số n) + 0 sai.

**Việc nhánh (chủ dự án làm, một lần):** coder-1 đã làm trong thư mục gốc trên nhánh `coder-2/s1-shell`; `coder-1/s1-core` còn trống; coder-2 ở `coder-2/s1-shell-ui` (cherry-pick 2 commit của coder-1). Lệnh sửa ở tin nhắn research. Sau đó: PR coder-1 trước, coder-2 rebase lên `coder-1/s1-core` rồi PR.

## Quyết định mới (2026-12-15)
- **D7** Mô hình hóa học chuẩn của `src/core` là **bản HTML** (khối lượng mol nguyên theo SGK: Fe 56, Cu 64, Zn 65…; tốc độ tuyệt đối; thêm Ca, Al, H₂SO₄ loãng, thời gian cảm ứng Al). Nén thời gian hoạt ảnh nằm ở lớp hiển thị (`progressAt`), không nằm trong lõi.
- **D8** Phòng thí nghiệm tự do **được giữ**, mục đích cho học sinh khám phá tự do nhất có thể (chủ dự án quyết). Rủi ro còn đó: mâu thuẫn quy định "không cho trộn tự do" của tài liệu hồ sơ nguy hiểm. Điều kiện kèm theo (research đề xuất, chủ dự án chưa duyệt): chỉ kết quả định tính, không có lượng thao tác thật; không hiển thị quy trình điều chế/tổng hợp; mọi kết quả ghi "mô phỏng"; bộ chất và các chất độc (SO₂, H₂S, Pb²⁺, Ba²⁺…) do giáo viên duyệt trước khi công bố; ghi rõ trong báo cáo hồ sơ thi.

## Sprint 2: 16–26/12/2026

Brief: `briefs/s2-coder-1.md`, `briefs/s2-coder-2.md`. Nhánh mới từ `main` sau khi PR Sprint 1 được duyệt (hoặc từ nhánh Sprint 1 nếu chưa merge).

### Coder-1 · M1, M2, M4 (vùng 1)
| Mã | Việc | Xong khi |
|---|---|---|
| S2.1 | Hợp nhất mô hình theo D7: `src/core` là chuẩn; adapter để `src/engine` cũ vẫn phục vụ cảnh kim loại + HCl; `VisualState` và `progressAt` trong `core` (nén thời gian là tham số); đổi `znRemainingFrac/nZn` thành trung tính qua trường **thêm**, giữ trường cũ | test cũ + mới đạt; báo cáo mô tả ánh xạ |
| S2.2 | Chuyển `grading`, `questions`, `calc-bank`, `L.questions/phenOptions` (12 + 12 dạng) sang `src/core` | hồi quy so với legacy; **H3 (hạn 22/12)**: API cho coder-2 |
| S2.3 | `scenes.json`, `procs.json`, `apparatus.json` + kiểu `Scene`, `Proc`, `Apparatus` | **H4 (hạn 24/12)**; test schema 110/110 |
| S2.4 | Chuyển `ops-core` (logic thao tác ảo) | hồi quy so với legacy |
| S2.5 | Phân loại 110 thí nghiệm theo họ phản ứng (bảng đếm) để quyết luật tổng quát nào đáng viết | bảng trong báo cáo |
| S2.6 | Chatbot tầng 1: truy xuất cục bộ (BM25) trên `doc` + FAQ, bảng tên cũ → IUPAC, bộ chạy đánh giá với 20 câu mẫu | số đo tầng 1 trên 20 câu |
| (nếu còn) S2.7 | `sandbox` lõi theo D8 và điều kiện kèm theo | hồi quy so với legacy |

### Coder-2 · M5, M6 (vùng 2)
| Mã | Việc | Xong khi |
|---|---|---|
| S2.a | Rebase lên `coder-1/s1-core`; thay bộ lọc tạm bằng `src/core/library.ts`; xóa Catalog 53 mục cũ (`ui/learning.tsx`) khi Thư viện mới thay thế | test đạt |
| S2.b | Tab Tiến độ (IndexedDB), tab Giáo viên, phiếu học tập in (CSS in), chế độ trình chiếu | chạy được |
| S2.c | Tab Luyện tập và Bài tính, bước 1 Dự đoán và bước 3–5 của khung 5 bước (sau H3) | đọc API core |
| S2.d | **Bản đề xuất** cách vẽ cảnh cho 110 thí nghiệm từ `scenes.json` (dùng lại bộ vẽ 2D legacy, hay viết bằng react-three-fiber, hay lai), kèm ước lượng công và rủi ro hiệu năng; **chưa viết mã cảnh mới** | ≤1 trang trong báo cáo, research chốt với chủ dự án |

### Bàn giao
H3 (22/12) questions/grading API; H4 (24/12) scenes/procs/apparatus. Coder-2 làm S2.a, S2.b, S2.d trước, không chờ.

### Cổng nghiệm thu Sprint 2
1. tsc, test, build đạt; số thật trong báo cáo. 2. Hai nhánh hợp nhất thử với nhau (coder-2 chạy test trên đầu nhánh coder-1). 3. Thư viện 110 mục dùng API core. 4. Bảng phân loại họ phản ứng. 5. Số đo tầng 1 trên 20 câu. 6. Bàn thí nghiệm 3D được chủ dự án mở thử trên trình duyệt thật (việc của người).

## Backend: phương án B Supabase-native (đề xuất, chờ duyệt)
Chi tiết ở `SYSTEM_DESIGN.md` (D9–D16, mục 2, 4, 5.3, 5.6). **Không nằm trong Sprint 2** cho tới khi chủ dự án duyệt; Sprint 2 chỉ làm chatbot tầng 1 ở client (FAQ + BM25 cục bộ), không cần backend.

| Mã | Việc | Chủ | Điều kiện bắt đầu |
|---|---|---|---|
| B0 | Spike 1 ngày: Edge Function import được `src/core`; đăng nhập ẩn danh + Turnstile; độ trễ từ Việt Nam tới Singapore; gọi DeepSeek bằng nhà cung cấp giả. Kết luận B hay chuyển sang A (Workers + Supabase) | coder-1 | Q9 (cho phép tạo project Free) |
| B1–B3 | `supabase init` + migrations + local stack; schema P0 (`ai_usage_daily`, `ai_reservations`, `app_config`, `faq_misses`) với RLS; RPC hạn mức nguyên tử | coder-1 | B0 đạt |
| B4 | Edge Function `chat`: kiểm đầu vào, FAQ trước, hạn mức, DeepSeek, kiểm đầu ra | coder-1 | B3 xong, Q3 trả lời |
| B5 | Client: phiên ẩn danh, giao diện chat, quay về FAQ khi lỗi | coder-2 | hợp đồng API của B4 |
| B6 | Bộ kiểm thử bảo mật và đồng thời (khóa không lộ, RLS, đặt trước ngân sách) | coder-1 | B4 |

Sau Demo Day (P1): B7 tài khoản thật và lớp học; B8 kho tri thức trong Postgres, ngân hàng đề, nộp và chấm bài. P2: B9 đánh giá pgvector, chỉ khi bộ đánh giá chứng minh cần.

## Việc đang chờ chủ dự án
| # | Việc | Chặn |
|---|---|---|
| Q2 | Có đưa 57 thí nghiệm dạy học của bản HTML (nội dung chưa rà bản quyền/giáo viên) vào repo công khai khi duyệt PR | PR Sprint 1 |
| Q3 | Chấp nhận rủi ro dữ liệu của DeepSeek (chính sách 02/2025 ghi lưu tại Trung Quốc đại lục; bản 2026 chưa xác nhận), hay cần nhà cung cấp khác; Gemini không dùng cho học sinh (D15) | B4 |
| Q4 | Người viết đoạn kiến thức và duyệt Golden Eval (giáo viên) | M4 đánh giá, M9 |
| Q5 | Nguồn rời của HTML (không chặn; thay bản tách khi có) | |
| Q7 | Duyệt điều kiện kèm theo của D8 (hoặc sửa) | S2.7 |
| Q8 | Mở bàn thí nghiệm 3D trên trình duyệt thật và điện thoại; ghi lỗi, FPS cảm nhận | nghiệm thu Sprint 2 |
| Q9 | Cho phép tạo project Supabase Free để chạy spike B0 (không tốn tiền) | B0 |
| Q10 | Demo Day 23/01 có cần tài khoản thật không (giả định hiện tại: không, dùng đăng nhập ẩn danh) | B0, B2 |
| Q11 | Duyệt D9–D16 (phương án B) | toàn bộ backend |
| Q12 | Pilot khi nào, quy mô, nhà trường có yêu cầu lưu dữ liệu trong nước; ngân sách tiền mặt mỗi tháng và ai giữ tài khoản thanh toán | P1 |

## Sprint 3: 16–31/12/2026 (chủ dự án duyệt kế hoạch ngày 16/12)
Mục tiêu: một bản demo chạy được trên trình duyệt thật, đủ 110 thí nghiệm có cảnh (2D), khoảng 10 cảnh 3D, mọi thứ dùng `src/core`. Brief: `briefs/s3-coder-1.md`, `briefs/s3-coder-2.md`.
**D17 (chủ dự án chọn qua "tiến hành như kế hoạch")**: S2.d phương án lai: 2D cho cả 110, 3D cho ~10 cảnh phổ biến, máy yếu rơi về 2D. Chưa có FPS đo thật nên 3D là cam kết có điều kiện.
**Cổng chưa duyệt, không làm:** S2.7 sandbox (Q7), đưa 57 mục dạy học vào repo công khai (Q2), mọi backend (Q9, Q11).

| Mã | Việc | Chủ | Xong khi |
|---|---|---|---|
| S3.0 | Hợp nhất cục bộ `coder-2/s2-ui` vào nhánh mới `coder-1/s3-integration` (không push), chạy tsc/test/build | coder-1 | số thật; coder-2 rebase lên nhánh này |
| S3.1 | Nối `computeReactionCore` + `VisualState` vào giao diện; bỏ phụ thuộc `src/engine` cũ ở đường chính; mở lại Cu + HNO₃ ở Thư viện | coder-2 (sau S3.0) | test + chạy được |
| S3.2 | Luyện tập, Bài tính, bước 1 Dự đoán theo từng thẻ (API H3) | coder-2 | không còn câu mẫu Zn+HCl cố định |
| S3.3 | Bộ vẽ 2D cho 110 thí nghiệm theo `scenes.json` (ưu tiên 22 cảnh nhiều bình sau) | coder-2 | ảnh chụp 110 cảnh, không lỗi console |
| S3.4 | `ops-core` (thao tác ảo) | coder-1 | hồi quy so với legacy |
| S3.5 | Chatbot tầng 1 nối giao diện chat client (FAQ + BM25, quay về FAQ khi lỗi); bộ đánh giá held-out ≥30 câu do người khác viết | coder-1 rồi coder-2 | số đo held-out, không chỉnh ngưỡng trên bộ đo |
| S3.6 | 3D cho ~10 cảnh ống nghiệm/cốc, tái dùng bộ vẽ Lab; đo FPS thật nếu có GPU | coder-2 (từ 01/01) | số đo hoặc ghi rõ "chưa đo" |
Hạn nội bộ: S3.0 xong 17/12; S3.1–S3.2 xong 19/12; S3.3 xong 31/12.

### Tiến độ Sprint 3 (16/12, số do coder tự báo, research chưa chạy lại)
| Mã | Trạng thái |
|---|---|
| S3.0 hợp nhất | Xong (`coder-1/s3-integration`, không xung đột). |
| S3.1 | Xong cho kim loại + HCl; Cu + HNO3 vẫn dùng engine cũ (lõi chưa có nhánh HNO3), `src/engine` chưa bỏ. |
| S3.2 | Xong: dự đoán theo thẻ, tab Luyện tập (11 dạng), Bài tính (12 dạng). |
| S3.3 | Bản đầu: cảnh 2D cho 110/110 thẻ, ~30/44 khóa trạng thái; chưa đối chiếu bộ vẽ legacy; đang làm tiếp. |
| S3.4 | Xong: ops-core khớp legacy 110/110 quy trình. |
| S3.5 | `ask()` xong. Siết ngưỡng theo **D18** (chủ dự án duyệt 16/12: ưu tiên từ chối hơn trả lời sai): bộ FRESH 73 câu: trúng 14%, sai 0, miss 85%; bộ đã bị nhìn khi sửa nên không hoàn toàn khách quan. Mục tiêu 70% chưa đạt; cần nội dung từ giáo viên (Q4). |
| S3.6 | Chưa (từ 01/01). |
Số test tự báo: coder-1 95+ (trước khi siết), coder-2 100 (20 file). Chưa ai push/PR.

**D18** Chatbot tầng 1 ưu tiên "chưa đủ thông tin" hơn trả lời sai; tỉ lệ trúng chỉ là mục tiêu cho tới khi có bộ câu hỏi thật. Câu khái niệm phải có FAQ do giáo viên viết/duyệt (xem `briefs/q4-teacher-question-set.md`).

## CI/CD, ruleset, Dependabot (đề xuất 16/12, chờ duyệt; chi tiết `briefs/ci-cd-design.md`)
D19 coder mở PR từ tài khoản chủ dự án (ruleset 0 phê duyệt, thay branch protection cũ); D20 demo cục bộ, không triển khai; D21 Dependabot hằng tuần, gom nhóm, không tự merge, đóng băng nâng cấp trước Demo Day; D22 kiểm tra bắt buộc: tsc + test + build, CodeQL + dependency review, secret scanning, size-guard. Chưa áp dụng gì lên GitHub.

## Cập nhật 16/12 (sau khi PR #1-#5 merge vào `main`)
- Đã merge: tài liệu (#1), lõi + dữ liệu + chatbot tầng 1 (#2), giao diện Sprint 3 (#3, vào nhánh tích hợp), CI (#4), nhánh tích hợp vào `main` (#5). Lưu ý: #3 từng nhắm nhầm base `coder-1/s3-integration` nên phải mở #5 để đưa vào `main`.
- **GitHub (đã áp dụng, chủ dự án duyệt):** branch protection `main` đổi sang 0 phê duyệt (D19); Dependabot alerts, secret scanning, push protection bật; ruleset `main-ci` (id 29697858): cấm xoá/force-push, PR bắt buộc, bắt buộc `verify`, `size-guard`, `dependency-review`, admin được bypass. CodeQL **chưa** là check bắt buộc (chỉ chạy trên PR vào `main` và hằng tuần; chưa xác nhận đã chạy).
- **D23** Demo cục bộ có service worker viết tay (không dependency); không đổi `base`, không hỗ trợ `file://`.
- Đang làm: coder-1 S3.13 (test không ổn định khi tải cao), S3.14 (size-guard cho `reports/`), S3.15 (Node 24 nếu chạy được); coder-2 S3.13 service worker, S3.6 3D sớm (bắt đầu 2 cảnh). Nhánh mới tách từ `main`; research đẩy và mở PR khi xong.
- Vẫn chờ chủ dự án/người: Q2 (đã xác nhận cho PR #2), Q4 giáo viên, Q7 sandbox, Q8 mở 3D trên trình duyệt/điện thoại thật.

## UI/UX (16/12, chủ dự án duyệt hướng)
`briefs/ui-ux-design-system.md`: cốt truyện Nhà khám phá nguyên tố; màu dịu; hai theme sáng/tối; ba màn chính. **Mốc: đóng băng giao diện 10/01/2027; nhắc chủ dự án vào ngày đó** (research phải đưa việc này lên đầu khi mở phiên vào hoặc sau 10/01/2027; chưa có cơ chế tự nhắc).

## Cập nhật 17/12 (PR #1–#15 đã merge vào `main`, main = 1305eaa)
- **Đã vào main:** CI/CD, service worker, 15 cảnh 3D (thử nghiệm, mặc định 2D, nút "Xem 3D" luôn hiện, dải cảnh báo an toàn theo mức), U0–U1 (token sáng/tối, phông nhúng, Hải đồ), trường nhóm chất cho 110 thẻ (`groups`; **chưa giáo viên duyệt**, 71/110 mơ hồ), brief thiết kế. Số đều do coder tự báo; FPS 3D chưa đo; chủ dự án mới xem được cảnh 2D, chưa xem đủ 15 cảnh 3D.
- **Ba phiên thiết kế/triển khai giao diện song song** (cần giữ ranh giới, gộp `main` thường xuyên):
  - `labviet-design` (Codex, `src/ui`, `src/ui/kit`): React Aria Components 1.23.0 (Apache-2.0; thêm `package.json`/lockfile theo ngoại lệ). D0 xong (nút, tab, nhãn nhóm chất, dải an toàn, trang xem `/?kit`): kit +111 KB JS. Theo `briefs/design-experiments-ui.md` mục 8: theme **sáng là chính** + công tắc sáng/tối nhớ lựa chọn; được đổi bố cục nhiều; chấm khó tính sau mỗi màn. Tiếp D1 Thư viện, D2 khung 5 bước.
  - `labviet-design-2D` (Codex, `scene2d*` trong `src/scene`; brief `briefs/design-2d-scenes.md`): làm lại hình 2D cho 110 thẻ, SVG theo token; ngân sách JS +≤30 KB.
  - `coder-2` (3D): tải trễ 3D (nhánh `coder-2/3d-lazy`) để giải phóng ngân sách JS, rồi lô 5 cảnh 3D từ bảng S3.17.
  - `coder-1`: S3.18 phiếu duyệt CSV cho giáo viên (nhóm chất), S3.19 phân tích bundle.
- **Ngân sách JS:** trần 2,0 MB (`size-guard`); nhánh `labviet-design` đang 1,83 MB. Không nâng trần nếu chưa hỏi chủ dự án.
- **Liên lạc với phiên Codex:** research gửi bằng `codex queue --thread <UUID>`; Codex báo bằng `reports/design.md` / `reports/design-2d.md`; chưa xác nhận phiên Codex tự đọc hàng đợi khi rảnh (có thể cần chủ dự án gõ một dòng).
- **Còn chờ chủ dự án/bên ngoài:** Q4 (câu hỏi và FAQ giáo viên), Q7 (điều kiện sandbox D8), Q8 (xem 3D thật trên trình duyệt/máy thật, đo FPS), giáo viên duyệt nhóm chất, định nghĩa "Hoàn thành" (đang tạm), thử nghiệm với 3–5 học sinh + 1 giáo viên, nhắc đóng băng giao diện 10/01/2027.

## Cập nhật 17/12 (tối): chủ dự án chốt hướng tích hợp
`briefs/integration-ui-v2.md`: MỘT giao diện, mã tách module (lõi / sân khấu thí nghiệm / Scene2D SVG / Scene3D theo Bench / sổ đăng ký cảnh); nhánh chung `integration/ui-v2`; một PR duy nhất vào `main`; ưu tiên khi thiếu thời gian: giao diện > 2D > lượng chất > 3D; mốc M1 21/12, M2 28/12, M3 05/01, M4 10/01 (đóng băng). Ngưỡng JS: tải ban đầu ≤ 1,1 MB, tổng ≤ 2,5 MB (số do research đề xuất, chưa đo máy yếu). Thanh trượt lượng chất: 18/18 thẻ mức 1 (16 định lượng, 2 định tính); chờ cô xác nhận hằng số và khoảng điều chỉnh; ghi nhận lời chủ dự án "cô đã chấp nhận" (chưa có văn bản).

## Cập nhật 17/12 (muộn): hai phiên Codex hết hạn mức, đổi vai
- Hai phiên Codex (`labviet-design`, `labviet-design-2D`) báo "usage limit" (used ~99%), dùng lại được từ **16/01/2027** (sau mốc đóng băng 10/01). Các tin research gửi sau khoảng 12:35 (giờ máy) không được xử lý. Tiêu hao rất lớn: khoảng 41,7 triệu token ở phiên 2D, 19,7 triệu ở phiên thiết kế (số đọc từ nhật ký Codex, không phải hóa đơn).
- Chủ dự án chọn chuyển sang Claude. **coder-1 nhận vai giao diện** (làm tiếp trong worktree `../vietlab3d-design`, nhánh `design/experiments-ui`, ngoại lệ ghi `src/ui/**`); **coder-2 nhận vai 2D** (worktree `../vietlab3d-design-2d`, nhánh `design/scenes-2d`, module `src/scene/2d/`); 3D tạm dừng ở 36 cảnh trên bộ máy `src/scene/3d/`. Khi Codex dùng lại được (16/01) tránh dùng chung worktree với phiên Claude.
- Nhánh chung `integration/ui-v2` đang chứa bộ máy 3D v1 + 36 cảnh (SHA 77dbe97 tại thời điểm này). Ngưỡng CI mới đã vào `main` (#29): tải ban đầu ≤ 1.100.000 B, tổng ≤ 2.500.000 B (số đề xuất, chưa đo máy yếu).

## Kế hoạch đến Demo Day (cập nhật 2026-12-18; chủ dự án duyệt làm lại giao diện v3, Tailwind, không backend)

Brief: `briefs/ui-rebuild-v3.md`. Nền: nhánh chung `integration/ui-v2` (PR nháp #31 mở, kiểm tra đạt, chủ dự án chưa xem/gộp). **D24** Demo Day không có backend: mọi thứ chạy trên trình duyệt, chatbot chỉ tầng 1; B0–B6 hoãn sau Demo Day. **D25** Giao diện v3: Tailwind v4 qua plugin Vite, token `@theme`, React Aria, sáng là chính. **D26** Vay ý tưởng từ tài liệu Astra có chỉnh sửa thực chất, ghi `NOTICE-design.md`, không đưa ảnh/logo/linh vật/văn bản/mã màu nguyên bản. **D27** Lộ trình theo lớp dựng từ thẻ có sẵn, **không khóa thẻ**, không bịa kịch bản. **D28** 3D mức 4 chưa làm; mặc định mức 4 chỉ 2D + chữ + dải cảnh báo (chờ chủ dự án).

### Phân chia
| Giai đoạn | coder-1 (giao diện + lõi) | coder-2 (2D/3D) | research | chủ dự án |
|---|---|---|---|---|
| **P1, 22–28/12 (M2)** | token lên root + chống nháy theme; khung ứng dụng và điều hướng (mobile thấy đủ 6 mục); Thư viện v3; **Lộ trình** (màn vào chính theo lớp); khung 5 bước v3 giữ mọi quy tắc đã chốt; bước Quan sát mobile (cảnh cố định phía trên) | kính viền-mực thử 3–4 cảnh; vẽ-khi-đổi, dừng khi ẩn, DPR ≤1,5, phục hồi mất WebGL; chất lỏng 3D theo nồng độ (chỉ khi có dữ liệu màu); thanh số liệu trên cảnh; 2D nhận token v3 | đẩy nhánh chung, chạy `verify-branch.sh`, chấm độc lập (≤2 vòng/giai đoạn), rà NOTICE | xem bản demo, gộp PR #31 khi ưng; duyệt Q8 (3D thật) |
| **P2, 29/12–05/01 (M3)** | chuyển nốt tab Dụng cụ, Luyện tập, Bài tính, Tiến độ, Giáo viên sang v3; in phiếu học tập; offline-check; đo tương phản bằng số; phiếu duyệt (nhóm, lượng, tên chất, thiếu dữ liệu hình) | 3D mức 3 còn lại (chỉ xem, cùng dải cảnh báo); 2D/3D theo token v3 hoàn chỉnh; kiểm thử chéo mỗi lần nhánh chung đổi | cập nhật báo cáo hồ sơ thi (`report/`, mô tả đúng sản phẩm); soạn câu hỏi cho giáo viên (Q4) | gửi phiếu cho cô; trả lời Q4/Q7 |
| **P3, 06–10/01 (M4, đóng băng 10/01)** | sửa lỗi cuối, mọi màn trên token v3, flow-check + offline-check sạch | sửa lỗi 2D/3D cuối, đo FPS nếu có GPU | PR `integration/ui-v2` → `main` cuối, nhắc đóng băng 10/01 | thử với 3–5 học sinh + 1 giáo viên nếu có |
| **11–22/01** | chỉ sửa lỗi nghiêm trọng (an toàn, trắng trang, mất dữ liệu) | cùng quy tắc | kịch bản demo, bản dự phòng (HTML cũ + video quay màn hình), checklist máy trình chiếu | tập dượt, mang máy dự phòng |
| **23/01 Demo Day** | | | | |

### Cổng nghiệm thu mỗi lô
`verify-branch.sh` đạt; số thật trong `reports/coder-N.md`; ảnh stage thật (390/1280 sáng/tối); đo DOM (nút ≥44 px, tương phản ≥4,5:1, không tràn ngang); flow-check và offline-check chạy lại; ngưỡng JS: ban đầu ≤1.100.000 B, tổng ≤2.500.000 B, lô tăng >20 KB phải báo; mọi quy tắc an toàn giữ nguyên (dải cảnh báo mọi bước, không lượng/quy trình cho chất độc/nổ, không trộn tự do, `reviewed:false` giữ nguyên tới khi giáo viên xác nhận bằng văn bản).

### Thứ tự cắt khi thiếu thời gian (từ dễ cắt đến khó cắt)
1. 3D mức 3 mới, 3D theo nồng độ, thanh số liệu trên cảnh. 2. Lộ trình (giữ Thư viện làm màn vào). 3. Chỉnh tay 2D thêm. 4. Chuyển token v3 cho tab phụ (Luyện tập, Bài tính, Tiến độ, Giáo viên: giữ giao diện v2 nếu chạy ổn). **Không cắt:** an toàn ở mọi bước, khung 5 bước, Thư viện, lượng chất mức 1, 2D 110/110, offline, test.

### Việc chờ chủ dự án (cập nhật)
| # | Việc | Ghi chú |
|---|---|---|
| Q8 | Mở bản demo trên máy thật (3D, điện thoại), ghi lỗi và cảm nhận FPS | chỉ chủ dự án làm được |
| Q4 | Giáo viên: câu hỏi và FAQ (chatbot tầng 1 mới trúng 14%) | `briefs/q4-teacher-question-set.md` |
| Q13 | Gửi phiếu duyệt cho cô (nhóm chất, lượng chất + 6 hằng số, tên chất, bổ sung dữ liệu hình); xác nhận bằng văn bản | hiện chỉ có lời "cô đã chấp nhận" |
| Q14 | 3D cho mức 4 hay giữ 2D + chữ (mặc định: giữ 2D + chữ) | chưa trả lời |
| Q15 | Cho phép chỉnh lượng chất ở mức ≥2 (mặc định: không) | |
| Q16 | Đọc điều khoản sử dụng của Astra trước khi vay thêm gì ngoài ý tưởng | hiện chỉ vay ý tưởng |
| Q7, Q2 | Điều kiện kèm theo D8 (sandbox); 57 thẻ dạy học | S2.7 chưa làm |
| Cố định | Nhắc **10/01/2027** đóng băng giao diện; quyết gộp PR #31 | |

### Cập nhật 2026-12-19: 2D theo Astra virtual-lab + hiệu ứng động đúng thao tác
- **Đã làm:** 2D chuyển sang kiểu cận cảnh (nền xanh-xám dịu, kính nét sáng mảnh, mặt thoáng phát sáng, bọt lõi sáng, chip phương trình, pill nhãn), áp 110/110 thẻ; đo 110 thẻ: 1280×720 102/110, 390×844 104/110, tương phản ≥8,8:1 (số coder-2 tự đo). Ghi chú phân tích Astra: `docs/frontend-design/astra-ai-lab/notes/2d-upgrade-from-virtual-lab.md` (ngoài git).
- **Chủ dự án yêu cầu (19/12):** thao tác thật trong 2D: thả chất rắn từ trên xuống (gợn sóng, nước dâng), nhỏ giọt acid/base (đục lan từ chỗ giọt rơi, rồi lắng), đèn cồn cách ống lúc đầu rồi đưa lửa vào, dung dịch có chuyển động. Brief: `briefs/2d-motion-v1.md` (M1 thử 3 thẻ → chủ dự án duyệt → M2 áp theo nhóm → M3 rà dữ liệu thiếu).
- **Cổng:** cùng cổng mỗi lô; tất định theo `pa` (tua được), reduced-motion, JS ≤20 KB/lô, không bịa hóa học, thẻ thiếu dữ liệu thao tác ghi `du-lieu-thieu.csv`.
- **Thứ tự ưu tiên P2 (mới):** hiệu ứng động 2D (M1–M2) > chip nhãn dụng cụ > 3D theo `pa` đồng bộ > chỉnh tay 2D thêm.

### Quyết định 2026-12-19 (cố vấn thiết kế): D29–D31
- **D29** Thí nghiệm tự do chỉ làm sau khi hoàn thành mọi thí nghiệm mặc định hiện có.
- **D30** Chú thích theo pha cho 2D, không che thí nghiệm, mỗi chú thích có mục đích (quy tắc a–h trong `briefs/2d-design-from-html.md`).
- **D31** Công tắc "Giảm hiệu ứng" + lời khuyên theo mạng/máy chạy trên trình duyệt (không backend). Vai trò `labviet-research` kiêm cố vấn thiết kế (AGENTS.md).

- **3D (chủ dự án giao 19/12):** brief `briefs/3d-sync-v1.md` (3D-1..3D-5: thao tác như 2D, khí/kết tủa, lửa, điện, chuẩn hóa + đo `renderer.info`); coder-2 làm sau khi xong lô đo lại 2D.

### Quyết định 2026-12-20: 3D cho cả 110 thẻ (D32–D34)
- **D32** Mục tiêu 3D cho cả 110 thẻ bằng cảnh tự dựng từ dữ liệu (`briefs/3d-all-110-v1.md`: 3D-6..3D-9).
- **D33** Trần JS tổng được phép tới 3.000.000 B nếu cần (tải đầu vẫn ≤1.100.000 B).
- **D34** Mức 3–4 có 3D; "tự điều chỉnh" chỉ là điều chỉnh cách xem (camera, tốc độ, lớp, nhãn), KHÔNG đổi lượng/tỉ lệ/điều kiện (chờ chủ dự án xác nhận cách hiểu).
- **D34 (chốt 2026-12-20):** mức 3–4 (VIRTUAL_ONLY/HIGH_RISK) có 3D chỉ để XEM: cảnh hậu quả định tính + cảnh báo (pha 3D-10), điều khiển xem (camera giới hạn, tốc độ, tua, nhãn, lớp). KHÔNG chỉnh lượng/điều kiện ở mức 3–4. Chủ dự án chọn phương án 1 (mức 3 chỉ xem cảnh hậu quả); phương án 'ít/vừa/nhiều' bỏ.
