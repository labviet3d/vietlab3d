# VietLab3D: Thiết kế hệ thống tổng thể (cập nhật 2026-12-15)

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
| D6 | Nhà cung cấp mô hình cho chatbot tầng 2: **MỞ** (đang cân nhắc DeepSeek; vướng quyền riêng tư dữ liệu học sinh) | |
| D7 | Mô hình hóa học chuẩn của `src/core` = bản HTML (khối lượng mol nguyên theo SGK, tốc độ tuyệt đối, thêm Ca/Al/H₂SO₄ loãng, thời gian cảm ứng Al); nén thời gian hoạt ảnh ở lớp hiển thị | 2026-12-15 |
| D8 | Phòng thí nghiệm tự do được **giữ** cho học sinh khám phá; điều kiện kèm theo ở 5.4, chờ chủ dự án duyệt | 2026-12-15 |

Mốc: Demo Day 2027-01-23; bán kết 02/2027; chung kết 04/2027.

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

## 2. Kiến trúc đích

```mermaid
flowchart LR
  subgraph Client[Trình duyệt, chạy offline được]
    DATA[(Dữ liệu: library, scenes,<br/>procs, faq, kiến thức)]
    CORE[Lõi hóa học<br/>hàm thuần + lớp Substance]
    VS[VisualState]
    SCN[Cảnh vĩ mô 2D/3D]
    MIC[Cảnh vi mô]
    APP[Khung ứng dụng và các tab]
    CB1[Chatbot tầng 1<br/>truy xuất cục bộ]
    PROG[(IndexedDB: tiến độ)]
  end
  subgraph Edge[Serverless, tùy chọn]
    PX[/api/chat<br/>khung kiểm soát/]
  end
  LLM[Mô hình ngôn ngữ]
  DATA --> CORE --> VS
  VS --> SCN
  VS --> MIC
  VS --> CB1
  APP --> CORE
  APP --> PROG
  CB1 -. trượt .-> PX --> LLM
```

Công nghệ: Vite + React + TypeScript + three.js (react-three-fiber) + Vitest. Web tĩnh, offline là mặc định.

## 3. Danh mục module

| Mã | Module | Chủ | Vùng | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|
| M1 | Lõi hóa học (phản ứng, mô phỏng, thư viện, chấm điểm, phòng tự do, thao tác ảo) | coder-1 | `src/core` | M2 | MỘT PHẦN (engine kim loại + HCl) |
| M2 | Dữ liệu và schema (library, scenes, procs, substances, faq) | coder-1 | `src/data`, `src/contract.ts` | | MỘT PHẦN (catalog 54 mục) |
| M3 | Chuyển mã từ HTML (tách, đối chiếu, test hồi quy) | coder-1 | `scripts`, `legacy` | | CHƯA |
| M4 | Chatbot (truy xuất cục bộ, khung kiểm soát, proxy, đánh giá) | coder-1 | `src/chat`, `functions` | M2 | CHƯA |
| M5 | Khung ứng dụng và các tab (thư viện, dụng cụ, luyện tập, bài tính, tiến độ, giáo viên) | coder-2 | `src/ui`, `src/main.tsx` | M1, M2 | MỘT PHẦN |
| M6 | Cảnh vĩ mô 2D/3D | coder-2 | `src/scene` | M1 | MỘT PHẦN (1 phản ứng) |
| M7 | Cảnh vi mô | coder-2 | `src/micro` | M1 | MỘT PHẦN (1 phản ứng) |
| M8 | Offline, hiệu năng, di động | coder-2 | `public`, cấu hình PWA | M5–M7 | CHƯA |
| M9 | Nội dung, an toàn, thử nghiệm với học sinh | chủ dự án + giáo viên | | | CHƯA |
| M10 | Tài liệu, báo cáo, README, hồ sơ thi | research | | | MỘT PHẦN |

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

**Cắt theo thứ tự nếu trễ:** chatbot tầng 2 → vi mô riêng cho từng thí nghiệm → phòng tự do → tinh chỉnh cảnh 3D. Không cắt: an toàn, độ đúng của lõi, quy trình 5 bước.

## 5. Thiết kế then chốt

### 5.1 Chất là đối tượng, luật phản ứng đa hình
- `Substance` (lớp trừu tượng) với lớp con một tầng `Metal`, `Acid`, `Base`, `Salt`, `Gas`, `Indicator`. Đặc tính ngoại lệ ghép bằng `traits` (lưỡng tính, bị thụ động hóa…). Mỗi chất có `iupacName`, `legacyNames`, `applications`. Ví dụ: Al trong H₂SO₄ đặc nguội nằm ở `Metal.passivatedBy`; HNO₃ đặc/loãng cho sản phẩm khác nhau nằm ở `Acid.reductionProducts`.
- `ReactionRule { id, priority, applies(ctx), compute(ctx) }`. Bộ máy thử theo thứ tự: Registry ngoại lệ (dữ liệu viết tay) trước, rồi luật tổng quát (`MetalAcid`, `AcidBase`, `Precipitation`, `Displacement`, `RedoxAcidOxidizing`).
- Thí nghiệm là **bản ghi dữ liệu** (chất, khoảng chỉnh được, kết quả mong đợi do giáo viên duyệt); thêm thí nghiệm không cần mã phản ứng mới. Test chạy bộ máy và so với kết quả mong đợi.
- Chỉ viết luật tổng quát khi có ≥3 thí nghiệm cùng họ; còn lại dùng kịch bản cố định. Chưa phân loại 110 thí nghiệm theo họ phản ứng nên chưa biết tỉ lệ phủ (việc cho coder-1 sau T1.4).
- Tốc độ phản ứng chỉ định tính; số mol, chất dư, thể tích khí (n × 24,79 L/mol ở 25 °C, 1 bar) là định lượng.

### 5.2 Luồng hiển thị
`ReactionInput → lõi → ReactionState → progressAt(t) → VisualState`. Cảnh vĩ mô, vi mô và chatbot chỉ đọc `VisualState`. Cùng đầu vào và `t` thì cùng đầu ra. Cảnh vĩ mô và vi mô không dùng chung tọa độ.

### 5.3 Chatbot hai tầng
Tầng 1 (0 token, offline): truy xuất cục bộ (BM25) trên `doc` của thí nghiệm + FAQ; chip gợi ý theo ngữ cảnh; chuẩn hóa tên cũ → IUPAC. Tầng 2 (`/api/chat`): chỉ khi tầng 1 trượt và còn hạn mức; gửi ngữ cảnh tối thiểu (`VisualState.numbers`, thí nghiệm, đoạn truy xuất).
- Khung kiểm soát: lọc đầu vào bằng luật và từ vựng hóa học; tách văn bản người dùng bằng dấu phân cách; mô hình không có công cụ hay bí mật; kiểm đầu ra (tên IUPAC, số khớp lõi, không có chỉ dẫn điều chế chất nguy hiểm).
- Tiết kiệm token: bộ nhớ đệm câu trả lời theo câu hỏi chuẩn hóa; phần đầu prompt cố định để tận dụng cache của nhà cung cấp; mặc định chế độ không suy luận và `max_tokens` thấp; chỉ giữ 2–3 lượt gần nhất; định tuyến bằng luật, không gọi LLM để phân loại.
- Bảo vệ chi phí: khóa API chỉ ở serverless; trần số lượt/ngày cứng; giới hạn tốc độ theo IP; Turnstile.
- Quyền riêng tư (**MỞ**): chính sách DeepSeek bản 02/2025 ghi dữ liệu lưu ở Trung Quốc đại lục; bản 2026 chưa xác nhận. Không gửi tên, lớp, trường. Đặt nhà cung cấp sau một giao diện để đổi được. Giá và tên model thay đổi: đặt trong cấu hình, xem trang giá chính thức trước khi mua.
- Đánh giá: Golden Eval 60–100 câu (danh pháp, ngoại lệ, tính toán, an toàn, lạc đề/độc hại, tấn công prompt), giáo viên thẩm định; tầng 1 chạy tự động, tầng 2 chạy tay theo lô nhỏ. Mọi ngưỡng (≥70% tầng 1…) là mục tiêu cho đến khi đo.

### 5.4 An toàn và nội dung
- Mức SAFE_DEMO < SUPERVISED < VIRTUAL_ONLY < HIGH_RISK. Học sinh chỉ chạy thí nghiệm có trong danh mục, chỉnh trong khoảng cho phép; VIRTUAL_ONLY/HIGH_RISK chỉ "xem sẵn" hoặc thao tác ảo định tính, không hiện lượng thật.
- **Phòng thí nghiệm tự do (D8, giữ).** Chủ dự án quyết giữ để học sinh khám phá tự do nhất có thể. Còn mâu thuẫn với quy định "không cho trộn tự do" của tài liệu hồ sơ nguy hiểm (và có SO₂, H₂S, Pb²⁺, Ba²⁺). Điều kiện kèm theo **đề xuất**, chờ duyệt (Q7): chỉ kết quả định tính, không lượng thao tác thật; không hiển thị quy trình điều chế hay tổng hợp; mọi kết quả ghi "mô phỏng"; bộ chất và các chất độc do giáo viên duyệt trước khi công bố; nêu rõ trong báo cáo hồ sơ thi để ban giám khảo thấy cách xử lý rủi ro.
- Mọi dữ liệu `reviewed:false` cho đến khi giáo viên Hóa duyệt (chương/bài, mức, cảnh báo, hiện tượng).
- 57 thí nghiệm dạy học và các đoạn giải thích trong bản HTML chưa rà bản quyền hay giáo viên; repo công khai. **MỞ:** chủ dự án quyết trước khi đưa nội dung đó vào PR.

### 5.5 Offline, hiệu năng
PWA cache bản build và dữ liệu, có nút làm mới dữ liệu; bản chạy local qua USB; chế độ nhẹ tự bật khi FPS thấp (giảm hạt, hạ DPR, tắt vi mô); tiến độ lưu IndexedDB; phiếu học tập in qua CSS. Chưa đo trên thiết bị yếu.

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
1. Hướng B trong ~5 tuần có thể không ngang legacy: giữ HTML làm dự phòng; xếp module theo thứ tự cắt ở G3.
2. Dữ liệu chưa giáo viên duyệt: chặn tuyên bố "đúng SGK".
3. Quyền riêng tư của chatbot tầng 2 (D6).
4. FPS 3D chưa đo; mã legacy 3D nặng (150 KB).
5. Hai coder lệch hợp đồng: giữ `src/contract.ts` ở một chủ; chỉ thêm.
6. Nhóm mỏng; research không đọc mã nên phụ thuộc vào độ trung thực của báo cáo coder.
