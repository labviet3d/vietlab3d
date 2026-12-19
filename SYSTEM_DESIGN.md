# VietLab3D: Thiết kế hệ thống tổng thể (cập nhật 2026-12-18)

Vai trò file: kế hoạch **tổng thể**, chia theo **module**, **giai đoạn** và **nhiệm vụ**. Kế hoạch ngắn hạn đang chạy nằm ở `PLAN.md`. Phần đã làm xong nằm ở `CLAUDE.md`. Quy ước phiên và vùng ghi nằm ở `AGENTS.md`.

Trạng thái: `ĐÃ CÓ` · `MỘT PHẦN` · `CHƯA` · `MỞ` (cần chủ dự án quyết hoặc xác minh).

## 0. Quyết định đã chốt

| # | Quyết định | Ngày |
|---|---|---|
| D1 | Hướng B: chuyển bản HTML phát thảo (110 thí nghiệm) sang React + TypeScript trong repo này; HTML giữ làm tham chiếu hành vi và bản demo dự phòng cho đến khi ngang tính năng | 2026-12-15 |
| D2 | Hai coder chia vùng ghi: coder-1 = lõi, dữ liệu, chatbot, hạ tầng; coder-2 = giao diện, cảnh, vi mô, offline | 2026-12-15 |
| D3 | Mỗi coder một nhánh và một git worktree; chủ dự án duyệt mọi PR vào `main` | 2026-12-15 |
| D4 | Bắt đầu chuyển bằng cách tách mã từ file HTML đóng gói (chưa có nguồn rời) | 2026-12-15 |
| D5 | Kết quả hóa học chỉ do mã tất định tính; chatbot chỉ diễn giải | từ đầu |
| D6 | Nhà cung cấp mô hình cho chatbot tầng 2: đề xuất DeepSeek **sau giao diện nhà cung cấp**; chờ chủ dự án duyệt rủi ro dữ liệu học sinh (xem 5.3, mục 8) | |
| D7 | Mô hình hóa học chuẩn của `src/core` = bản HTML (khối lượng mol nguyên theo SGK, tốc độ tuyệt đối, thêm Ca/Al/H₂SO₄ loãng, thời gian cảm ứng Al); nén thời gian hoạt ảnh ở lớp hiển thị | 2026-12-15 |
| D8 | Phòng thí nghiệm tự do được **giữ** cho học sinh khám phá; điều kiện kèm theo ở 5.4, chờ chủ dự án duyệt | 2026-12-15 |
| D9 | **Supabase-first, phương án B (Supabase-native).** Toàn bộ backend ở Supabase (Auth, Postgres + RLS, RPC, Edge Functions); Cloudflare chỉ host file tĩnh, không có mã server. Chủ dự án chọn hướng Supabase-first ngày 2026-12-15; phương án B là đề xuất của research, **chờ spike xác nhận (D11)** | 2026-12-15 |
| D10 | **Đề xuất.** P0 (Demo Day): Supabase Auth **ẩn danh** (mỗi thiết bị một người dùng thật có JWT) + bảng quota + RPC; chưa có tài khoản thật. Tài khoản email và lớp học từ P1. Giả định, chờ chủ dự án xác nhận | 2026-12-15 |
| D11 | **Đề xuất.** Spike 1 ngày (B0) trước khi khóa B: Edge Function import được `src/core`, độ trễ từ Việt Nam tới Supabase Singapore, đăng nhập ẩn danh + Turnstile. Nếu thất bại thì chuyển sang phương án A (Cloudflare Workers + Supabase) | 2026-12-15 |
| D12 | **Đề xuất.** Bỏ Redis và Durable Object. Lịch sử hội thoại ở client (2 lượt gần nhất). Quota ở Postgres bằng RPC nguyên tử; Cron dọn lượt đặt trước hết hạn; lỗi quota thì **không** gọi LLM | 2026-12-15 |
| D13 | **Đề xuất.** RAG theo mức: 0 (FAQ + BM25 cục bộ, kho trong repo) → 1 (kho trong Postgres + truy xuất theo metadata + Full-Text Search) → 2 (pgvector + lai) **chỉ khi** Golden Eval chứng minh cần | 2026-12-15 |
| D14 | **Đề xuất.** Không dùng LangChain/LangGraph ở runtime. LangChain Text Splitters chỉ được xét trong script ingestion (P1). LangGraph chỉ khi có luồng nhiều bước thật (chấm báo cáo có giáo viên duyệt, tạm dừng/tiếp tục) | 2026-12-15 |
| D15 | **Đề xuất, cần xác nhận.** Không dùng Gemini API cho app học sinh (điều khoản hiệu lực 23/03/2026 theo bản đã đọc: từ 18 tuổi, cấm app hướng tới người dưới 18). Nhà cung cấp embedding chọn bằng benchmark trên dữ liệu VietLab3D | 2026-12-15 |
| D16 | **Đề xuất.** DeepSeek sau giao diện `complete()`, tên model trong cấu hình; không streaming ở MVP; rủi ro dữ liệu học sinh chờ chủ dự án duyệt (D6) | 2026-12-15 |
| D24 | **Chốt (chủ dự án 2026-12-18).** Demo Day không có backend: toàn bộ chạy trên trình duyệt (lõi tất định, dữ liệu tĩnh, offline bằng service worker, chatbot tầng 1 cục bộ). D9–D16 và B0–B6 hoãn sau Demo Day; tầng 2 (LLM) không có ở Demo Day | 2026-12-18 |
| D25 | **Chốt.** Giao diện làm lại toàn bộ (v3), giữ lõi; Tailwind CSS v4 (plugin Vite, token `@theme`) trên React Aria; sáng là chính + công tắc tối | 2026-12-18 |
| D26 | **Chốt.** Tài liệu tham khảo Astra (ngoài git): vay ý tưởng có chỉnh sửa, ghi `NOTICE-design.md`; không đưa ảnh/logo/linh vật/văn bản/mã màu nguyên bản; điều khoản của Astra chưa đọc | 2026-12-18 |
| D27 | **Chốt.** Một giao diện, mã tách module (lõi / sân khấu thí nghiệm / Scene2D SVG / Scene3D / sổ đăng ký cảnh); nhánh chung `integration/ui-v2`; ưu tiên giao diện > 2D > lượng chất > 3D | 2026-12-17 |

Các mục D9–D16 là **Proposed**: chưa được chủ dự án phê duyệt từng mục. Cơ sở sự kiện và nguồn ở mục 8. D9–D14 cũ (Workers, Durable Object, P0 không database) đã bị thay thế.

## 1. Hiện trạng: hai nền mã nguồn

| | Bản HTML phát thảo (`docs/`, ngoài git) | Repo React/TS (`src/`) |
|---|---|---|
| Thí nghiệm | 110 (53 nguy hiểm/khó + 57 dạy học), lớp 10: 30, 11: 42, 12: 38 | 1 mô phỏng chạy được (kim loại + HCl), 54 thẻ danh mục |
| Mức nguy hiểm | SAFE_DEMO 18, SUPERVISED 52, VIRTUAL_ONLY 27, HIGH_RISK 13 | theo cùng bảng |
| Phương trình | 134, **127 cân bằng + 7 bỏ qua + 0 sai trong 134 phương trình (nguyên tử và điện tích)** (hàm `check` của nó) | |
| Phòng thí nghiệm tự do | 231 luật, 98 loại hạt, 52 hóa chất | không có |
| Quy trình học | 5 bước, phiếu học tập (in/Word), chế độ trình chiếu | không có |
| Luyện tập | 12 dạng câu hỏi, 12 dạng bài tính, tab tiến độ, tab giáo viên | luyện kỹ năng an toàn |
| Hiển thị | Canvas 2D + Three.js r149 (3D đọc trạng thái từ cảnh 2D), vi mô cho cả 110 | 3D, đèn cồn, kẹp gỗ, hạt rơi, vi mô cho 1 phản ứng |
| Chất lượng mã | một file 1,96 MB, biến toàn cục `CL`, không kiểu, không pipeline build/test trong repo | TS, Vitest, chưa có CI |
| Đo thử (headless, 2026-12-15) | tải 0,3–0,4 s, 0 lỗi console, 2D ≈60 FPS; FPS 3D **chưa đo được** (headless không có GPU) | tsc sạch, 51 test đạt (vòng 7) |
| Chatbot, offline, backend | **không có** | không có |

Giới hạn của số liệu: "cân bằng" chỉ là đúng nguyên tử và điện tích, chưa phải đúng hóa học. Chưa giáo viên nào duyệt hiện tượng, điều kiện hay mức nguy hiểm.

## 2. Kiến trúc đích (phương án B, PROPOSED)

```mermaid
flowchart LR
  subgraph Client[Client: trình duyệt, chạy offline được]
    UI[React + 3D + src/core]
    FAQ[FAQ + BM25 cục bộ]
    LS[(IndexedDB: tiến độ; 2 lượt chat gần nhất)]
  end
  subgraph Static[Cloudflare: chỉ host file tĩnh]
    ST[Static assets]
  end
  subgraph SB[Supabase: vùng Singapore]
    AUTH[Auth: ẩn danh P0, email P1]
    DB[(Postgres + RLS)]
    RPC[RPC: quota, nộp/chấm bài P1]
    EF[Edge Function: AI harness]
  end
  LLM[DeepSeek API]
  ST --> UI
  UI --> FAQ
  UI --> LS
  UI -->|đăng nhập| AUTH
  UI -->|JWT, qua RLS| DB
  UI -->|JWT| EF
  EF --> RPC
  RPC --> DB
  EF -->|khóa trong Edge secrets| LLM
```

Hiện tại (CURRENT) chỉ có phần Client. Mọi thứ còn lại là PROPOSED.

**Ranh giới tin cậy:** trình duyệt không đáng tin (role, userId, điểm, đáp án không bao giờ lấy từ client). Edge Function là nơi duy nhất cầm khóa AI. Quyền truy cập dữ liệu do **RLS** và `grant` quyết định, không do mã giao diện. LLM không có công cụ, không có bí mật, không truy cập database.

**Vì sao B thay vì Workers + Supabase (A):** một runtime, một nơi chứa khóa, một quy trình triển khai cho toàn bộ backend; harness nặng database nên đặt cạnh database; Workers Free chỉ cho 10 ms CPU mỗi request so với 2 giây của Edge Function. Rủi ro của B: một nhà cung cấp backend duy nhất; runtime Deno có thể không import trơn tru `src/core`; chưa xác minh streaming. **Điều kiện chuyển sang A:** spike B0 thất bại. **Loại C** (mọi API qua Workers): thêm CRUD và middleware chỉ để chuyển tiếp truy vấn mà RLS làm được.

Công nghệ client: Vite + React + TypeScript + three.js (react-three-fiber) + Vitest; thêm `@supabase/supabase-js` khi làm B5. Static assets trên Cloudflare (Workers Static Assets, Cloudflare khuyến nghị cho dự án mới; request tĩnh miễn phí, không giới hạn).

## 3. Danh mục module

| Mã | Module | Chủ | Vùng | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|
| M1 | Lõi hóa học (phản ứng, mô phỏng, thư viện, chấm điểm, phòng tự do, thao tác ảo) | coder-1 | `src/core` | M2 | MỘT PHẦN (engine kim loại + HCl) |
| M2 | Dữ liệu và schema (library, scenes, procs, substances, faq) | coder-1 | `src/data`, `src/contract.ts` | | MỘT PHẦN (catalog 54 mục) |
| M3 | Chuyển mã từ HTML (tách, đối chiếu, test hồi quy) | coder-1 | `scripts`, `legacy` | | CHƯA |
| M4 | Chatbot: tầng 1 ở client (`src/chat`), Edge Function `chat` (`supabase/functions/chat`), đánh giá | coder-1 | `src/chat`, `supabase/functions` | M2, M11 | CHƯA |
| M5 | Khung ứng dụng và các tab (thư viện, dụng cụ, luyện tập, bài tính, tiến độ, giáo viên) | coder-2 | `src/ui`, `src/main.tsx` | M1, M2 | MỘT PHẦN |
| M6 | Cảnh vĩ mô 2D/3D | coder-2 | `src/scene` | M1 | MỘT PHẦN (1 phản ứng) |
| M7 | Cảnh vi mô | coder-2 | `src/micro` | M1 | MỘT PHẦN (1 phản ứng) |
| M8 | Offline, hiệu năng, di động | coder-2 | `public`, cấu hình PWA | M5–M7 | CHƯA |
| M9 | Nội dung, an toàn, thử nghiệm với học sinh | chủ dự án + giáo viên | | | CHƯA |
| M10 | Tài liệu, báo cáo, README, hồ sơ thi | research | | | MỘT PHẦN |
| M11 | Supabase: migrations, RLS, RPC, Auth; giao diện đăng nhập và lớp học (P1) | coder-1 (`supabase/`), coder-2 (`src/ui`) | `supabase/`, `src/ui` | | CHƯA (chờ D9, D11) |

Giao kết giữa hai vùng: kiểu `LibraryItem`, `Scene`, `Proc`, `VisualState` trong `src/contract.ts` (coder-1 giữ, chỉ thêm).

Hình dạng `LibraryItem` (suy từ `data-library.js` của bản HTML, đã quan sát, chưa kiểm tra hết 110 mục): `code`, `grade`, `chapter`, `lesson`, `name`, `eqs[]`, `hazard`, `phen`, `level` (1–4), `label` (SAFE_DEMO…HIGH_RISK), `ghs`, `videos[]`, `refs[]`, `kw`, `source`, `kind` (`hazard`|`teach`), `doc{ident, chem, cond, before, during, afterx, …}`.

## 4. Giai đoạn và nhiệm vụ

Mỗi nhiệm vụ có mã `T`. "Xong khi" là điều kiện kiểm được.

### G0 · Nền tảng (15–19/12) = Sprint 1, chi tiết ở `PLAN.md`
| Mã | Việc | Module | Xong khi |
|---|---|---|---|
| T1.1 | Script tách 36 khối script từ HTML ra `legacy/js` | M3 | chạy lại được, ra đủ file theo thứ tự |
| T1.2 | Bộ số liệu cơ sở từ legacy (110, 134, 231, 98, 52) thành JSON vàng | M3 | file vàng được commit, script tái lập được |
| T1.3 | Chuyển `library.js` sang TS (đọc phương trình, kiểm cân bằng, lọc, sắp xếp, cây) | M1 | khớp legacy: 127 cân bằng, 7 bỏ qua (2 hằng số K_C, 5 polymer/hệ số n), 0 sai |
| T1.4 | `library.json` + kiểu `LibraryItem` (bàn giao H1 cho coder-2) | M2 | 110 mục, test schema đạt |
| T1.5 | Chuyển `data.js`, `reactions.js`, `simulation.js` (kim loại + acid) sang TS | M1 | kết quả khớp legacy trên lưới đầu vào |
| T1.6 | Mô hình đối tượng `Substance` + luật `MetalAcid` (mục 5.1) | M1 | thêm Al, H₂SO₄ loãng chỉ bằng dữ liệu |
| T2.1 | Kiểm kê `src/ui`, `src/scene`, `src/micro`: giữ gì, bỏ gì | M5–M7 | báo cáo ≤20 dòng |
| T2.2 | Khung ứng dụng 6 tab, giao diện sáng, dùng lại bố cục legacy | M5 | chạy được, tab rỗng hiển thị khung |
| T2.3 | Tab Thư viện: tìm kiếm, lọc lớp/mức/loại, cây lớp→chương→bài (sau H1) | M5 | hiển thị 110 mục |
| T2.4 | Khung 5 bước (Dự đoán → Vận dụng) cho một thí nghiệm | M5 | bước 1–2 chạy với một mục mẫu |

### G1 · Lõi và giao diện ngang legacy (22/12–02/01)
- M1: chuyển `grading`, `calc-bank`, `questions` (12 + 12 dạng); chuyển `ops-core`; chuyển `sandbox` theo D8 (lõi trước, giao diện sau).
- M2: `scenes.json`, `procs.json`, DSL thí nghiệm bằng TS có kiểu.
- M5: tab Luyện tập, Bài tính, Tiến độ (IndexedDB), Giáo viên; phiếu học tập in qua CSS.
- M6: bắt đầu chuyển bộ vẽ cảnh 2D (dữ liệu cảnh + một bộ vẽ).
- M4: truy xuất cục bộ (BM25) trên `doc` và FAQ; bảng tên cũ → IUPAC; bộ chạy đánh giá.

### G2 · Cảnh, chatbot, offline (05–16/01)
- M6: cảnh 3D đọc `VisualState`; chế độ nhẹ khi FPS thấp. M7: vi mô cho cả 110 thí nghiệm theo dữ liệu.
- M4: proxy `/api/chat` có trần chi phí, kiểm đầu ra, chống prompt injection (5.3).
- M8: PWA, bản chạy local qua USB, đo trên thiết bị yếu.
- M9: giáo viên duyệt dữ liệu; thử với một lớp.

### G3 · Đóng băng và Demo Day (16–23/01)
Chỉ sửa lỗi. Video dự phòng. Báo cáo và README cập nhật theo sản phẩm thật. Bản HTML cũ giữ làm dự phòng nếu bản mới chưa ngang.

### Hạ tầng backend Supabase (đề xuất, chờ duyệt D9–D16)

| Mã | Việc | Chủ | Giai đoạn | Xong khi |
|---|---|---|---|---|
| B0 | **Spike 1 ngày** (cần chủ dự án cho phép tạo project Supabase Free): Edge Function import `src/core`; đăng nhập ẩn danh + Turnstile; đo độ trễ từ Việt Nam; gọi DeepSeek bằng nhà cung cấp giả | coder-1 | G1 | báo cáo có số đo thật và kết luận chọn B hay A |
| B1 | `supabase init`, migrations có version, local stack, sinh kiểu TypeScript, quy ước `.env` (không commit khóa) | coder-1 | G1 | `supabase start` chạy được, migration áp dụng sạch |
| B2 | Schema P0: `ai_usage_daily`, `ai_reservations`, `app_config` (ngân sách, nút ngắt), `faq_misses`; bật RLS, `grant` tường minh, tắt tự expose bảng mới | coder-1 | G1 | test RLS đạt (người dùng chỉ đọc quota của mình; không ghi trực tiếp) |
| B3 | RPC quota: đặt trước, đối soát, dọn quá hạn (Cron); idempotency; hạn mức mỗi người/ngày và toàn hệ thống | coder-1 | G2 | gửi đồng thời nhiều request không vượt ngân sách (test) |
| B4 | Edge Function `chat`: kiểm kích thước, Zod, Turnstile, FAQ trước, từ chối ngoài phạm vi bằng luật, quota, `complete()` + DeepSeek, kiểm đầu ra | coder-1 | G2 | đạt 20 câu mẫu gồm ≥4 câu tấn công prompt; FAQ trúng không gọi mô hình |
| B5 | Client: `supabase-js`, phiên ẩn danh, giao diện chat, hiển thị hết hạn mức, quay về FAQ khi Edge Function lỗi | coder-2 | G2 | tắt Edge Function thì mô phỏng 3D và FAQ vẫn chạy |
| B6 | Bộ kiểm thử: khóa không lộ trong bundle, RLS, đồng thời, AI lỗi không làm hỏng mô phỏng, log không chứa dữ liệu cá nhân | coder-1 | G2 | báo cáo có số thật |
| B7 (P1) | Auth thật (email), `profiles`, `classes`, `class_members`, RLS theo thành viên lớp; giao diện đăng nhập và lớp | coder-1, coder-2 | sau Demo Day | test A không đọc dữ liệu B; giáo viên chỉ thấy lớp mình |
| B8 (P1) | Kho tri thức trong Postgres (`knowledge_documents`, `knowledge_chunks`, `faq_entries`), truy xuất theo metadata + FTS, Storage private, ngân hàng đề + RPC nộp/chấm bài, đáp án ở schema không expose | coder-1 | sau Demo Day | tài liệu chưa xuất bản/đáp án không truy xuất được (test) |
| B9 (P2) | Đánh giá pgvector và lai (RRF) bằng Golden Eval; chỉ triển khai nếu có số đo hỗ trợ | coder-1 | P2 | báo cáo so 4 cấu hình RAG |

Phụ thuộc: B0 chặn B4 và B5; B1 chặn B2; B2 chặn B3; B3 chặn B4. Cần cập nhật `AGENTS.md`: vùng 1 thêm `supabase/**` (thay `functions/**`).

**Cắt theo thứ tự nếu trễ:** B4 phần gọi mô hình (tầng 2 của chatbot) → vi mô riêng cho từng thí nghiệm → phòng tự do → tinh chỉnh cảnh 3D. Không cắt: an toàn, độ đúng của lõi, quy trình 5 bước.

## 5. Thiết kế then chốt

### 5.1 Chất là đối tượng, luật phản ứng đa hình
- `Substance` (lớp trừu tượng) với lớp con một tầng `Metal`, `Acid`, `Base`, `Salt`, `Gas`, `Indicator`. Đặc tính ngoại lệ ghép bằng `traits` (lưỡng tính, bị thụ động hóa…). Mỗi chất có `iupacName`, `legacyNames`, `applications`. Ví dụ: Al trong H₂SO₄ đặc nguội nằm ở `Metal.passivatedBy`; HNO₃ đặc/loãng cho sản phẩm khác nhau nằm ở `Acid.reductionProducts`.
- `ReactionRule { id, priority, applies(ctx), compute(ctx) }`. Bộ máy thử theo thứ tự: Registry ngoại lệ (dữ liệu viết tay) trước, rồi luật tổng quát (`MetalAcid`, `AcidBase`, `Precipitation`, `Displacement`, `RedoxAcidOxidizing`).
- Thí nghiệm là **bản ghi dữ liệu** (chất, khoảng chỉnh được, kết quả mong đợi do giáo viên duyệt); thêm thí nghiệm không cần mã phản ứng mới. Test chạy bộ máy và so với kết quả mong đợi.
- Chỉ viết luật tổng quát khi có ≥3 thí nghiệm cùng họ; còn lại dùng kịch bản cố định. Chưa phân loại 110 thí nghiệm theo họ phản ứng nên chưa biết tỉ lệ phủ (việc cho coder-1 sau T1.4).
- Tốc độ phản ứng chỉ định tính; số mol, chất dư, thể tích khí (n × 24,79 L/mol ở 25 °C, 1 bar) là định lượng.

### 5.2 Luồng hiển thị
`ReactionInput → lõi → ReactionState → progressAt(t) → VisualState`. Cảnh vĩ mô, vi mô và chatbot chỉ đọc `VisualState`. Cùng đầu vào và `t` thì cùng đầu ra. Cảnh vĩ mô và vi mô không dùng chung tọa độ.

### 5.3 Chatbot hai tầng (Edge Function + DeepSeek)

**Tầng 1** (client, 0 token, offline): FAQ và truy xuất BM25 cục bộ trên `doc` của thí nghiệm; chip gợi ý theo ngữ cảnh; chuẩn hóa tên cũ → IUPAC. **Tầng 2** (Edge Function `chat`): chỉ khi tầng 1 trượt, đúng phạm vi và còn hạn mức. Mọi ngưỡng (≥70% tầng 1, mức khớp từ khóa) là mục tiêu cho đến khi đo trên Golden Eval; không dùng một ngưỡng cố định cho mọi câu.

```mermaid
sequenceDiagram
  participant C as Client
  participant E as Edge Function chat
  participant Q as RPC quota (Postgres)
  participant D as DeepSeek
  C->>E: câu hỏi + ngữ cảnh thí nghiệm + 2 lượt gần nhất (kèm JWT)
  E->>E: kiểm kích thước, Turnstile, JWT
  E->>E: kiểm tra Zod
  E->>E: FAQ trúng? trả lời, không tốn token
  E->>E: ngoài phạm vi? từ chối bằng luật
  E->>Q: đặt trước ngân sách token
  Q-->>E: ok hoặc hết hạn mức (quay về FAQ)
  E->>D: prompt (không streaming)
  D-->>E: trả lời + số token thật
  E->>E: kiểm đầu ra (schema, IUPAC, số khớp lõi)
  E->>Q: đối soát token thực
  E-->>C: trả lời
```

Khác bản đầu: FAQ chạy **trước** kiểm tra phạm vi và hạn mức vì FAQ không tốn token. Nếu RPC quota lỗi thì **không** gọi DeepSeek (fail-closed). Nếu sau này dùng embedding có phí cho truy xuất, bước embedding cũng phải đặt trước ngân sách.

- **Prompt:** hướng dẫn hệ thống tách khỏi văn bản người dùng; lịch sử do client gửi bị gắn lại vai trò và coi là không tin cậy; đoạn truy xuất là dữ liệu không tin cậy; không đưa khóa hay dữ liệu cá nhân vào prompt. Phần đầu prompt cố định để tận dụng cache theo tiền tố của nhà cung cấp (tự động, "best-effort").
- **Mô hình không có quyền:** không SQL, không API quản trị, không đổi kết quả của lõi, không sửa điểm. Số mol, thể tích khí, chất dư lấy từ `VisualState.numbers` do lõi tính; mô hình chỉ diễn giải.
- **Không streaming ở MVP:** không thể kiểm duyệt đầu ra trước khi hiển thị cho học sinh nếu đang truyền dần.
- **Kiểm đầu ra:** độ dài; schema nếu dùng đầu ra có cấu trúc (đúng schema không đồng nghĩa đúng hóa học); quét tên cũ → IUPAC; đối chiếu số có đơn vị với lõi; không có chỉ dẫn điều chế chất độc/nổ; không có HTML. Không gọi thêm một lượt LLM để kiểm prompt (chưa chứng minh lợi ích).
- **Quota ban đầu (để thử, không cố định):** 20 lượt AI mỗi người mỗi ngày; tối đa 1.200 token input và 350–500 token output mỗi lượt (tiếng Việt dễ bị cắt ở 350: đo rồi chọn); ngân sách toàn hệ thống mỗi ngày; nút ngắt trong `app_config`; không tự retry khi lỗi có phí. FAQ không tính là lượt AI.
- **Abuse với người dùng ẩn danh:** tạo tài khoản mới liên tục để lách quota. Giảm bằng Turnstile, giới hạn theo IP ở Edge Function, và trần ngân sách toàn hệ thống. Cần xác minh (B0).
- **Khi lỗi:** DeepSeek chậm/lỗi/JSON sai/vượt quota → trả FAQ gần nhất và thông báo; Edge Function lỗi → client chỉ còn tầng 1; mô phỏng 3D luôn chạy.
- **Nhà cung cấp:** một hàm `complete(messages, opts)` sau giao diện nhỏ; tên model trong cấu hình (tên model DeepSeek đã đổi, xem mục 8). Không thêm abstraction khác.
- **Quyền riêng tư (D6, chờ chủ dự án):** chính sách DeepSeek bản 02/2025 ghi dữ liệu lưu ở máy chủ tại Trung Quốc đại lục; bản 2026 chưa xác nhận. Không gửi tên, lớp, trường, email. Không lưu nội dung hội thoại ở P0 và P1. Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 có hiệu lực từ 01/01/2026; quy định riêng về dữ liệu trẻ em **chưa được xác minh**. Không khẳng định tuân thủ pháp luật khi chưa có người đủ chuyên môn rà.
- **Đánh giá:** Golden Eval 60–100 câu (danh pháp, ngoại lệ, tính toán, an toàn, lạc đề/độc hại, tấn công prompt, truy xuất trái phép), giáo viên thẩm định. Tầng 1 chạy tự động; tầng 2 chạy tay theo lô nhỏ. So 4 cấu hình khi đến P2: không RAG, truy xuất có cấu trúc, ngữ nghĩa, lai. Release gate: không có truy xuất trái phép và không có chỉ dẫn nguy hiểm trong bộ test.

### 5.4 An toàn và nội dung
- Mức SAFE_DEMO < SUPERVISED < VIRTUAL_ONLY < HIGH_RISK. Học sinh chỉ chạy thí nghiệm có trong danh mục, chỉnh trong khoảng cho phép; VIRTUAL_ONLY/HIGH_RISK chỉ "xem sẵn" hoặc thao tác ảo định tính, không hiện lượng thật.
- **Phòng thí nghiệm tự do (D8, giữ).** Chủ dự án quyết giữ để học sinh khám phá tự do nhất có thể. Còn mâu thuẫn với quy định "không cho trộn tự do" của tài liệu hồ sơ nguy hiểm (và có SO₂, H₂S, Pb²⁺, Ba²⁺). Điều kiện kèm theo **đề xuất**, chờ duyệt (Q7): chỉ kết quả định tính, không lượng thao tác thật; không hiển thị quy trình điều chế hay tổng hợp; mọi kết quả ghi "mô phỏng"; bộ chất và các chất độc do giáo viên duyệt trước khi công bố; nêu rõ trong báo cáo hồ sơ thi để ban giám khảo thấy cách xử lý rủi ro.
- Mọi dữ liệu `reviewed:false` cho đến khi giáo viên Hóa duyệt (chương/bài, mức, cảnh báo, hiện tượng).
- 57 thí nghiệm dạy học và các đoạn giải thích trong bản HTML chưa rà bản quyền hay giáo viên; repo công khai. **MỞ:** chủ dự án quyết trước khi đưa nội dung đó vào PR.

### 5.5 Offline, hiệu năng
PWA cache bản build và dữ liệu, có nút làm mới dữ liệu; bản chạy local qua USB; chế độ nhẹ tự bật khi FPS thấp (giảm hạt, hạ DPR, tắt vi mô); tiến độ lưu IndexedDB; phiếu học tập in qua CSS. Chưa đo trên thiết bị yếu.

### 5.6 Supabase: dữ liệu, phân quyền, RAG (P0 → P2)

**Dùng gì và hoãn gì:**

| Thành phần | Quyết định | Ghi chú |
|---|---|---|
| Auth | ADOPT NOW | ẩn danh cho P0 (NEED VALIDATION); email/Google cho P1 |
| Postgres + RLS + Data API | ADOPT NOW | mỗi bảng expose cần cả `grant` lẫn RLS; tắt tự expose bảng mới; `service_role` chỉ ở server |
| RPC | ADOPT NOW | quota nguyên tử; nộp/chấm bài ở P1 |
| Edge Functions | ADOPT NOW | harness AI (qua spike B0) |
| Migrations bằng CLI | ADOPT NOW | local stack, kiểu sinh tự động |
| Storage | ADOPT WHEN NEEDED | P1; bucket private; policy trên `storage.objects` |
| Full-Text Search | ADOPT WHEN NEEDED | trang chỉ minh họa cấu hình `english`; **chưa xác nhận cấu hình tiếng Việt hay `unaccent`**; công thức hóa học phải giữ nguyên khi chuẩn hóa |
| pgvector | DEFER | chỉ khi eval chứng minh |
| Cron | ADOPT WHEN NEEDED | dọn lượt đặt trước quá hạn |
| Triggers, Queues, Realtime, Webhooks | DEFER | chưa có nhu cầu |
| Custom Access Token hook | DEFER | claim trong JWT có thể cũ; vai trò để ở bảng DB, kiểm bằng RLS |
| Backups | NEED VALIDATION | Pro: hằng ngày giữ 7 ngày; PITR là add-on trả phí; chưa xác minh backup Storage |

**Bảng theo giai đoạn:**
- **P0:** `ai_usage_daily`, `ai_reservations`, `app_config`, `faq_misses` (không gắn người dùng). Dữ liệu hóa học (`library.json`, FAQ) ở repo; tiến độ ở IndexedDB.
- **P1:** `profiles` (vai trò ở DB, người dùng không tự sửa), `classes`, `class_members`, `lab_attempts`, `knowledge_documents`, `knowledge_chunks`, `faq_entries`.
- **P2:** `question_bank`, `exams`, `exam_questions`, `exam_attempts`, `student_answers`, `grades`, `rubrics`; **`answer_keys` ở schema riêng không expose**.

```mermaid
erDiagram
  profiles ||--o{ class_members : thuoc
  classes ||--o{ class_members : co
  profiles ||--o{ lab_attempts : lam
  profiles ||--o{ ai_usage_daily : dung
  knowledge_documents ||--o{ knowledge_chunks : chia
  profiles {
    uuid id PK
    text role
    text display_name
  }
  classes {
    uuid id PK
    uuid teacher_id FK
    text name
  }
  class_members {
    uuid class_id FK
    uuid user_id FK
  }
  lab_attempts {
    uuid id PK
    uuid user_id FK
    text experiment_code
    json summary
  }
  ai_usage_daily {
    uuid user_id FK
    date day
    int requests
    int in_tokens
    int out_tokens
  }
  knowledge_documents {
    uuid id PK
    text title
    text status
    text visibility
    int version
  }
  knowledge_chunks {
    uuid id PK
    uuid document_id FK
    text content
    text content_hash
  }
```

**Nguyên tắc phân quyền:** quyền theo **tài nguyên** (người dùng có thuộc lớp này không), không chỉ theo vai trò; vai trò và thành viên lớp ở bảng DB (JWT có thể cũ nên không dùng làm nguồn quyền duy nhất); `user_metadata` do người dùng sửa được nên không dùng; view đặt `security_invoker`; hàm `SECURITY DEFINER` phải kiểm quyền người gọi, đặt `search_path` rõ và chỉ cấp `EXECUTE` tối thiểu; đáp án và dữ liệu nội bộ ở schema không expose; chấm điểm trong RPC hoặc Edge Function, không bao giờ ở client.

**RAG theo mức:** mức 0 (P0): FAQ + BM25 cục bộ, kho trong repo. Mức 1 (P1): kho trong Postgres; truy xuất theo thí nghiệm, lớp, trạng thái xuất bản, hiển thị; học sinh chỉ truy xuất tài liệu `published` và `visibility=student`; thu hồi tài liệu thì biến mất khỏi truy xuất. Mức 2 (P2, nếu cần): pgvector + FTS + hợp nhất xếp hạng (RRF), có lọc metadata. Truy xuất qua hàm SQL gọi bằng `rpc()` (PostgREST không hỗ trợ toán tử pgvector). **RLS có áp dụng trong hàm truy xuất hay không: NEED VALIDATION; là test bắt buộc.** LLM không bao giờ tự tạo SQL. Tài liệu truy xuất là dữ liệu không tin cậy với LLM. Ingestion bằng script local hoặc CI, tăng dần theo `content_hash` và phiên bản model embedding; giáo viên duyệt trước khi xuất bản; không sao chép sách giáo khoa khi chưa rõ quyền sử dụng.

**Embedding (nếu cần):** không trang chính thức nào xác nhận tiếng Việt cho các ứng viên (Cloudflare `bge-m3`, `embeddinggemma-300m`; Gemini embedding; OpenAI `text-embedding-3`). Chỉ benchmark trên dữ liệu VietLab3D mới quyết được. Gemini vướng điều khoản tuổi (D15).

**Lõi hóa học dùng chung:** `src/core` là TypeScript thuần, Edge Function import trực tiếp để chạy lại các thao tác cần chấm điểm (NEED VALIDATION qua B0). Không gửi trạng thái từng frame lên server.

**Test bắt buộc trước pilot:** học sinh A không đọc dữ liệu B; giáo viên không vào lớp ngoài quyền; không ai tự sửa điểm hay vai trò; đáp án chưa công bố không truy cập được; session chat không truy cập chéo; khóa `service_role`/DeepSeek không có trong bundle; AI lỗi không làm hỏng mô phỏng; nộp bài trùng và chấm kép được xử lý; log không chứa dữ liệu cá nhân; có kế hoạch và đã thử phục hồi từ backup.

**Giám sát tối thiểu:** request ID xuyên suốt; đếm FAQ trúng/trượt, lượt gọi AI, token, lỗi, từ chối vì an toàn, hết ngân sách; dùng công cụ có sẵn của Supabase (log giữ 1 ngày ở Free, 7 ngày ở Pro). Không log nội dung hội thoại mặc định.

**Quy trình migration:** migration có version trong repo; kiểm local, rồi staging, rồi production; sao lưu trước migration rủi ro; không sửa schema production bằng tay (tránh lệch); không dùng production để chạy test phá hủy.

## 6. Kiểm thử
| Lớp | Cách | Trạng thái |
|---|---|---|
| Lõi | test đơn vị + **test hồi quy so với legacy** (đầu ra vàng sinh từ mã cũ) | CHƯA |
| Dữ liệu | schema; 127 phương trình cân bằng, 7 bỏ qua, 0 sai; kiểm danh pháp | MỘT PHẦN |
| Hiển thị | snapshot `VisualState`; ảnh chụp headless | MỘT PHẦN |
| Chatbot | Golden Eval | CHƯA |
| Thiết bị | điện thoại/máy yếu: FPS, offline | CHƯA |
| Người dùng | một lớp, trước/sau | CHƯA |

## 7. Rủi ro
1. Hướng B (chuyển HTML sang React/TS) trong ~5 tuần có thể không ngang bản HTML: giữ HTML làm dự phòng; xếp module theo thứ tự cắt ở G3.
2. Dữ liệu chưa giáo viên duyệt: chặn tuyên bố "đúng SGK".
3. Quyền riêng tư của chatbot tầng 2 (D6): cần chủ dự án và nhà trường chấp thuận; chưa kiểm chứng yêu cầu pháp lý về dữ liệu trẻ em.
4. Chi phí AI vượt dự kiến nếu tầng 1 trúng dưới 70%: giữ trần ngân sách, nút ngắt, fail-closed.
5. Supabase RLS cấu hình sai (quên bật RLS, `grant` thừa, dùng nhầm `service_role`, `SECURITY DEFINER` lỏng): test phân quyền bắt buộc, `grant` và RLS cùng một migration.
6. Phương án B phụ thuộc một nhà cung cấp backend: Supabase hỏng thì AI và dữ liệu hỏng (mô phỏng vẫn chạy). Giảm bằng spike B0, backup, và điều kiện chuyển sang A.
7. Edge Function (Deno) có thể không import trơn tru `src/core`, CPU 2 giây, bundle 20 MB, streaming chưa xác minh: kiểm ở B0.
8. Người dùng ẩn danh lách quota: Turnstile, giới hạn theo IP, trần ngân sách toàn hệ thống.
9. Supabase Free tự pause sau 1 tuần không hoạt động và không có backup tự động: pilot cần Pro.
10. FPS 3D chưa đo; mã 3D của bản HTML nặng.
11. Nhóm mỏng; research không đọc mã nên phụ thuộc độ trung thực của báo cáo coder.

## 8. Cơ sở sự kiện đã xác minh (đọc ngày 2026-12-15)

Các subagent đọc trang chính thức; research chưa mở lại từng trang. Số có thể đổi, kiểm lại trước khi mua. Trang Supabase không hiển thị ngày cập nhật.

| Chủ đề | Sự kiện | Nguồn |
|---|---|---|
| Edge Functions | Bộ nhớ 256 MB; wall time Free 150 s, Pro 400 s; **CPU 2 s** mỗi worker (không tính chờ I/O); bundle 20 MB (CLI); không có Web Worker API, Node lib đa luồng không chạy; ví dụ dùng `Deno.serve` và `npm:` | supabase.com/docs/guides/functions/limits, /secrets |
| Edge Functions | Secrets: `supabase secrets set`, có hiệu lực ngay; vùng chạy gồm Singapore (`ap-southeast-1`), chọn được bằng header `x-region`. Streaming và kích thước request: trang không nêu | supabase.com/docs/guides/functions/secrets, /regional-invocation |
| Workers | Free: CPU 10 ms/request, 128 MB, 100.000 request/ngày. Paid: tối thiểu 5 USD/tháng, CPU mặc định 30 s. Static assets miễn phí, không giới hạn. Cloudflare: "với site tĩnh và ứng dụng full-stack mới, hãy bắt đầu với Workers" | developers.cloudflare.com/workers/platform/limits, /pricing, /pages |
| Supabase gói | Free: 500 MB, 50.000 MAU, **tự pause sau 1 tuần không hoạt động, không backup tự động**. Pro từ 25 USD/tháng: 100.000 MAU, backup hằng ngày giữ 7 ngày, PITR là add-on trả phí. Có vùng Singapore | supabase.com/pricing, /docs/guides/platform/backups, /regions |
| Bảo mật Data API | Mỗi object expose cần cả `grant` và RLS; bảng mới trong `public` nhận quyền mặc định, có thể tắt tự expose; dùng schema riêng cho bề mặt API; `service_role` bỏ qua RLS, chỉ server; view bỏ qua RLS trừ khi `security_invoker`; xem kỹ mọi hàm `SECURITY DEFINER` | supabase.com/docs/guides/api/securing-your-api, /database/postgres/row-level-security |
| Auth | JWT công bố JWKS khi dùng khóa bất đối xứng; danh sách claim bắt buộc có `is_anonymous`; Custom Access Token hook thêm/sửa claim (trang không cảnh báo claim cũ) | supabase.com/docs/guides/auth/jwts, /auth-hooks/custom-access-token-hook |
| Storage | Từ chối mọi thao tác cho tới khi có policy trên `storage.objects`; bucket public ai có path đều truy cập; signed URL không kiểm policy lại sau khi tạo | supabase.com/docs/guides/storage/security/access-control |
| pgvector và tìm kiếm lai | PostgREST không hỗ trợ toán tử pgvector, phải bọc bằng hàm + `rpc()`; có mẫu tìm kiếm lai FTS + vector bằng RRF; benchmark HNSW 1536 chiều: Micro 15.000 vector (số benchmark, không phải giới hạn). Ví dụ FTS chỉ dùng cấu hình `english`; **không xác nhận tiếng Việt/`unaccent`** | supabase.com/docs/guides/ai/hybrid-search, /vector-columns, /choosing-compute-addon, /database/full-text-search |
| Cron, Queues | Cron dựa trên `pg_cron` (chạy SQL/hàm hoặc gọi HTTP); Queues dựa trên `pgmq`. Trạng thái GA/beta và gói: trang không nêu | supabase.com/docs/guides/cron, /queues |
| Embedding | Cloudflare `bge-m3` (đa ngôn ngữ, 0,012 USD/triệu token), `embeddinggemma-300m` (100+ ngôn ngữ); Gemini embedding-2 (100+ ngôn ngữ, 3072 chiều mặc định); OpenAI `text-embedding-3-small/large` (1536/3072 chiều). **Không trang nào nêu tiếng Việt** | developers.cloudflare.com/workers-ai/models, /platform/pricing; aistudio.google.com/docs/embeddings; developers.openai.com/api/docs/guides/embeddings |
| DeepSeek | Model hiện `deepseek-flash` và `deepseek-v4-pro` (không còn `deepseek-chat`/`deepseek-reasoner`). Flash/1 triệu token: input miss 0,15–0,30 USD, hit 0,003–0,006 USD, output 0,60–1,20 USD (thấp điểm–cao điểm). Giới hạn theo request đồng thời (flash 2.500). Cache theo tiền tố, tự động, best-effort. Không có embeddings | api-docs.deepseek.com/quick_start/pricing, /rate_limit, /guides/kv_cache |
| Gemini | Điều khoản (hiệu lực 23/03/2026): từ 18 tuổi; cấm app hướng tới hoặc có khả năng được người dưới 18 dùng. Gói miễn phí dùng nội dung để cải thiện sản phẩm. **Chủ dự án tự đọc lại.** | ai.google.dev/gemini-api/terms |
| Clerk, Upstash | Clerk Hobby 50.000 MRU; Upstash Free 500.000 lệnh/tháng. Không cần trong B | clerk.com/pricing, upstash.com/pricing/redis |
| D1 | Free 500 MB/DB, 5 triệu dòng đọc/ngày; tính phí theo dòng bị quét. Không cần trong B | developers.cloudflare.com/d1/platform/limits |
| Luật Việt Nam | Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 hiệu lực 01/01/2026; Nghị định 356/2025/NĐ-CP thay Nghị định 13/2023. Quy định riêng về dữ liệu trẻ em: **chưa xác minh** | thuvienphapluat.vn |

**Chưa xác minh (NEED VALIDATION):** đăng nhập ẩn danh và CAPTCHA của Supabase; RLS có áp dụng trong hàm truy xuất; backup Storage; cấu hình FTS tiếng Việt; tương thích LangChain/LangGraph với Deno; Edge Function import `src/core`; streaming; DeepSeek trả trước và có trần chi tiêu thật hay không; chế độ suy luận của model hiện tại; chính sách dữ liệu DeepSeek bản 2026; độ trễ thật từ Việt Nam tới Supabase Singapore và DeepSeek (cần đo).

## 9. Mô hình tải và chi phí (giả định, không phải benchmark)

Giả định: 6 câu hỏi chatbot mỗi học sinh mỗi ngày; tầng 1 trúng 70% (mục tiêu, chưa đo); mỗi lượt gọi AI 1.200 token vào + 350 token ra; giá cao điểm `deepseek-flash`, không tính cache (cận trên).

| Học sinh hoạt động/ngày | Lượt gọi AI/ngày | Token/ngày | Chi phí AI ước tính/tháng |
|---|---|---|---|
| 100 | 180 | ≈0,28 triệu | ≈4 USD |
| 1.000 | 1.800 | ≈2,8 triệu | ≈42 USD |
| 10.000 | 18.000 | ≈28 triệu | ≈420 USD |

Chi phí AI trội hơn chi phí hạ tầng ở mọi quy mô; tầng 1 trúng bao nhiêu là đòn bẩy lớn nhất. Hạ tầng: P0 có thể chạy trên Supabase Free (chấp nhận pause và không backup cho demo); pilot cần Pro 25 USD/tháng; static assets miễn phí. Không cần Workers Paid, Redis hay D1. Số học sinh dùng đồng thời không suy ra được từ số học sinh mỗi ngày: cần kế hoạch đo tải trên bản xem trước (cần chủ dự án đồng ý vì có thể phát sinh chi phí). Công sức người: đây là nhận định, chưa đo; Supabase thay phần lớn công việc Auth, phân quyền và CRUD mà nhóm phải tự viết nếu dùng D1.

## 10. Nhật ký quyết định kiến trúc (tất cả Proposed)

| ADR | Nội dung | Điều kiện xét lại |
|---|---|---|
| 001 | Supabase-first, phương án B | Spike B0 thất bại → phương án A |
| 002 | Data API trực tiếp cho CRUD có RLS; Edge Function và RPC cho nghiệp vụ cần khóa, chi phí hoặc giao dịch | Có nghiệp vụ không thể bảo vệ bằng RLS |
| 003 | Supabase Auth: ẩn danh P0, email P1 | Trường yêu cầu tài khoản do trường cấp |
| 004 | RLS theo tài nguyên; vai trò và thành viên ở bảng DB | |
| 005 | Edge Functions thay Workers cho API | Giới hạn CPU/runtime không đủ |
| 006 | Không Redis; session ở client; quota ở Postgres RPC | Cần phiên dài hạn hoặc đồng bộ nhiều thiết bị |
| 007 | DeepSeek sau giao diện `complete()`; không Gemini cho học sinh | Nhà cung cấp khác cho phép app học sinh, chính sách dữ liệu rõ hơn |
| 008 | FAQ trước, LLM sau | Tầng 1 trúng dưới 70% kéo dài |
| 009 | Kho tri thức: repo (P0) → Postgres (P1) | Giáo viên cần chỉnh nội dung runtime |
| 010 | pgvector chỉ khi eval chứng minh | Truy xuất có cấu trúc + FTS trượt nhiều |
| 011 | LangChain: chỉ text splitters trong script ingestion | Runtime cần retriever/loader phức tạp |
| 012 | LangGraph hoãn | Luồng nhiều bước thật, cần tạm dừng/tiếp tục bền |
| 013 | Quota theo lượt và token; đặt trước, đối soát; nút ngắt; fail-closed | Tăng người dùng |
| 014 | Lõi hóa học là nguồn sự thật, dùng chung client và Edge Function | |
| 015 | Quyền riêng tư: không PII tới LLM, không lưu hội thoại, xóa theo yêu cầu | Có đánh giá pháp lý |

## 11. Câu hỏi mở cho chủ dự án

1. Demo Day 23/01 có cần tài khoản thật không? (Giả định hiện tại: không, dùng đăng nhập ẩn danh, D10.)
2. Có cho phép tạo project Supabase Free để chạy spike B0 không?
3. Đề thi, đáp án, chấm điểm cần cho Demo Day hay chỉ từ pilot? (Giả định: pilot.)
4. Chấp nhận rủi ro dữ liệu của DeepSeek (D6), hay cần nhà cung cấp khác?
5. Pilot khi nào, quy mô bao nhiêu học sinh, nhà trường có yêu cầu dữ liệu lưu trong nước không?
6. Ngân sách tiền mặt tối đa mỗi tháng, và ai giữ tài khoản thanh toán?
7. Duyệt D9–D16.

## 12. Giao diện v3 và kiến trúc đến Demo Day (2026-12-18)

### 12.1 Kiến trúc hiện hành (không đổi lõi)
```
src/data  (library-lite.json, library-docs.json lazy, scenes/procs/apparatus, amounts.json, groups, substance-names.json)
   ↓
src/core  (computeReactionCore → VisualState; amounts.ts: adjustables/amountSupport/computeWith → AmountVisual{cuối, initial})
   ↓                                              [tất định; AI không tạo kết quả hóa học]
src/scene/contract.ts · registry.ts · phase.ts   (SceneProps; entryOf/load2D/load3D/canUse3D; phaseAt dùng chung 2D và 3D)
   ├─ src/scene/2d  (SVG theo tham số, 110/110 thẻ, nhãn ≥17 px)
   └─ src/scene/3d  (three.js, 39 cảnh mức 1–3, tải trễ, rơi về 2D khi không có WebGL/máy yếu)
   ↓                                              [test ranh giới: src/scene không import src/ui]
src/ui    (ExperimentStage = chỗ duy nhất cho dải an toàn, 2D/3D, thời gian, lượng chất; khung 5 bước; Thư viện; tab phụ)
   └─ src/ui/v3  (token, Button, Tabs, MetricBar, SliderRow, Sheet… Tailwind v4 + React Aria)
```
Tuyến an toàn: mọi bước của khung 5 bước và mọi cảnh có đúng một SafetyBlock (mức ≥2: dải cảnh báo riêng biểu tượng/viền; mức 1: nhãn xanh + "Vì sao?"); whitelist 3D theo mức; hồ sơ nguy hiểm không lượng/quy trình.

### 12.2 Giao diện v3
- **Token:** CSS custom properties `--v3-*` trong `@theme`; bề mặt s0<s1<s2 + chọn; bề mặt nâng bằng nền sáng/tối hơn một bậc, không đổ bóng; màu chỉ ở nội dung, nút chính, nhóm chất, mức an toàn; tương phản ≥4,5:1 đo bằng số; mức an toàn 1–4 có biểu tượng + viền riêng; Tailwind chỉ nạp theme + utilities (không preflight), `source(none)` + `@source` giới hạn thư mục v3 để không lẫn class cũ.
- **Màn:** Lộ trình (vào chính, theo lớp, `n trên N đã khám phá`, không khóa) → Thư viện → khung 5 bước (Dự đoán, Quan sát, Giải thích, Kết nối, Vận dụng) → Quan sát (cảnh 2D/3D + thanh số liệu + lượng chất; mobile: cảnh cố định phía trên) → tab phụ (Dụng cụ, Luyện tập, Bài tính, Tiến độ, Giáo viên).
- **Quy tắc bất biến của khung 5 bước:** an toàn hiện ở mọi bước; mỗi bước đúng một nút đặc ở trạng thái dùng được; nút khóa nét đứt + chữ "(chưa mở)"; không báo khớp/không khớp trước khi khóa dự đoán; không chọn sẵn đáp án; đáp án nhiễu cùng nhóm/lớp, loại thẻ cùng chất phản ứng; vùng bấm ≥44 px; thập phân dấu phẩy.
- **Cảnh phản ánh giá trị ngay (sửa 18/12):** `AmountVisual.initial` lấy từ giá trị người dùng chọn: mức lỏng theo thể tích, cỡ chất rắn theo khối lượng (đơn điệu, có chặn), độ đậm theo nồng độ (giữ sắc, tối đa làm nhạt 35%; dữ liệu không có màu theo nồng độ). Đổi giá trị khi đang chạy → về pha 0, dừng.
- **3D (ý tưởng vay, tự viết):** kính vật liệu tối + viền theo góc nhìn không dùng truyền sáng; chỉ vẽ khi có thay đổi (khóa bẩn), dừng khi tab ẩn/ngoài khung, DPR ≤1,5, phục hồi mất WebGL; chất lỏng theo nồng độ chỉ khi dữ liệu có màu; không tệp mô hình ngoài (hình học dựng bằng mã). Chưa đo FPS trên GPU thật.

### 12.3 Vì sao không làm lại từ đầu bằng Next.js (ghi lại để không bàn lại)
Còn ~5 tuần đến Demo Day; đang có 349 test, lõi tất định, ngoại tuyến, CI, 110 thẻ đã qua nhiều vòng kiểm. Next.js (SSR/route) không giúp chạy ngoại tuyến trên máy trường học; chi phí chuyển lớn hơn lợi. Làm lại sau Demo Day nếu có lý do (tài khoản, lớp học).

### 12.4 Backend sau Demo Day (hoãn, D9–D16 vẫn là đề xuất)
Tham chiếu Astra dùng tRPC + better-auth + Stripe + Sentry/OTel + công cụ theo dõi quảng cáo; ta **không** theo (trẻ vị thành niên, mạng trường học, dữ liệu trong nước). Nếu cần sau Demo Day: B0 spike Supabase, đăng nhập ẩn danh → tài khoản giáo viên/lớp học, lưu tiến độ, thu câu hỏi chatbot trượt (`faq_misses`), tầng 2 sau giao diện `complete()`; mọi dịch vụ ngoài cần chủ dự án duyệt (Q9, Q11, Q3, Q12).

### 12.5 Lộ trình đến Demo Day
Xem `PLAN.md` mục "Kế hoạch đến Demo Day": M1 21/12 (có), M2 28/12 (P1), M3 05/01 (P2), M4 10/01 (đóng băng), 11–22/01 chỉ sửa lỗi nghiêm trọng, 23/01 Demo Day. Thứ tự cắt: 3D mới > Lộ trình > chỉnh tay 2D > token cho tab phụ; không cắt an toàn, khung 5 bước, Thư viện, lượng chất mức 1, 2D 110/110, offline, test.
