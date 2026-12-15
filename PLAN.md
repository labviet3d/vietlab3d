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

## Việc đang chờ chủ dự án
| # | Việc | Chặn |
|---|---|---|
| Q2 | Có đưa 57 thí nghiệm dạy học của bản HTML (nội dung chưa rà bản quyền/giáo viên) vào repo công khai khi duyệt PR | PR Sprint 1 |
| Q3 | Nhà cung cấp chatbot tầng 2; chấp nhận gửi câu hỏi học sinh ra nước ngoài không | M4 tầng 2 |
| Q4 | Người viết đoạn kiến thức và duyệt Golden Eval (giáo viên) | M4 đánh giá, M9 |
| Q5 | Nguồn rời của HTML (không chặn; thay bản tách khi có) | |
| Q7 | Duyệt điều kiện kèm theo của D8 (hoặc sửa) | S2.7 |
| Q8 | Mở bàn thí nghiệm 3D trên trình duyệt thật và điện thoại; ghi lỗi, FPS cảm nhận | nghiệm thu Sprint 2 |
