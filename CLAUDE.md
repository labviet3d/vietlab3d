# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc trong repo này. File này **tóm gọn những gì đã làm** (tối đa 300 dòng). Kế hoạch ngắn hạn: `PLAN.md`. Kế hoạch tổng thể theo module: `SYSTEM_DESIGN.md`. Quy ước phiên, vùng ghi, git, báo cáo: `AGENTS.md`. **Đọc `AGENTS.md` trước khi làm.**

## Dự án

**VietLab3D / ChemQuest 3D** (repo `labviet3d/vietlab3d`, công khai): phòng thí nghiệm Hóa học 3D trên trình duyệt cho lớp 8–12, dự thi SV_STARTUP IX. Giao diện tiếng Việt, danh pháp IUPAC theo GDPT 2018. Mốc: Demo Day 2027-01-23, bán kết 02/2027, chung kết 04/2027. Khối thi: GDĐH, sản phẩm mẫu.

## Phiên làm việc

| Phiên | Vai trò |
|---|---|
| `labviet-research` | Nghiên cứu, hỏi ý kiến chủ dự án, lập kế hoạch; **kiêm cố vấn thiết kế từ 19/12** (UI/UX, đồ họa 2D/3D, sư phạm trực quan hóa, thiết kế cho AI). **Không đọc mã `src/`**; đọc `reports/coder-*.md`, ảnh chụp, và tài liệu tham chiếu trong `docs/` (kể cả HTML phát thảo). Ghi `PLAN.md`, `SYSTEM_DESIGN.md`, `CLAUDE.md`, `AGENTS.md`, `briefs/`, `README.md`. Quyết định thẩm mỹ lớn/đổi hướng: hỏi chủ dự án. |
| `coder-1` | Từ 17/12: **giao diện** (`src/ui/**`, ngoại lệ ghi) + lõi, dữ liệu, chatbot, scripts, cấu hình. Worktree `../vietlab3d-design`, nhánh `design/experiments-ui`. |
| `coder-2` | Từ 17/12: **2D** (`src/scene/2d/**`) và 3D (`src/scene/3d/**`), vi mô, offline. Worktree `../vietlab3d-design-2d`, nhánh `design/scenes-2d`. |

Mỗi coder một nhánh và một git worktree; hai coder gộp `origin/integration/ui-v2` rồi báo SHA; **research đẩy** và đưa `integration/ui-v2` tiến lên (chỉ khi là con cháu); coder không push/PR; chủ dự án duyệt PR (admin bypass, 0 phê duyệt); commit không có dòng Co-Authored-By. Hai phiên Codex (`labviet-design`, `labviet-design-2D`) hết hạn mức tới 16/01/2027, không dùng.

## Lệnh

```bash
npm install
npm run dev -- --host 0.0.0.0   # http://localhost:5173 (WSL2: mở bằng IP của WSL)
npm test                        # Vitest
npx tsc --noEmit
npm run build                   # tsc + vite build
python3 -I scripts/import-catalog.py   # nhập danh mục từ docx (đọc docs/)
bash scripts/verify-branch.sh origin/main   # tsc + test + build + size-guard + check-no-full-library
node scripts/flow-check.cjs http://127.0.0.1:4173    # luồng 5 bước (Chromium headless, sau build + vite preview)
node scripts/offline-check.cjs http://127.0.0.1:4173 # service worker, tắt mạng tải lại
```

## Đã làm (tóm tắt)

### Bản React/TS trong repo (vòng 1–7, nhóm Codex cũ, đến 2026-12-01)
- **Engine** (`src/engine`): `computeReaction(input) → ReactionState` với `progressAt(t)`. Hợp thức, chất hạn chế/dư, tốc độ định tính ∝ κ·m^(2/3)·[H⁺]·2^((T−25)/10) × hệ số dạng (khối 1, hạt 3, bột 10), thời gian hoạt ảnh được nén (mặc định ≈18,6 s). Kim loại Mg, Zn, Fe, Cu + HCl. 51 test, tsc sạch, build đạt (lần kiểm cuối).
- **Cảnh 3D** (`src/scene`): ống nghiệm, bọt khí và hạt rắn bằng `InstancedMesh`, hạt kim loại **chỉ rơi từ miệng ống khi đổi kim loại/khối lượng/dạng**, đèn cồn có ngọn lửa tăng theo nhiệt độ, kẹp gỗ giữ ống ở 2/3 và nâng lên hơ lửa, tốc độ phát lại.
- **Vi mô** (`src/micro`): mạng tinh thể, ion, thanh tỉ lệ, ≤193 instance, ghi chú "không theo tỉ lệ tuyến tính". Tách khỏi cảnh vĩ mô (không dùng chung tọa độ).
- **Giao diện** (`src/ui`): giao diện sáng, chọn kim loại/dạng, bảng cảnh báo, luyện kỹ năng, "vì sao mô phỏng", danh mục theo lớp, khung năng lực/phẩm chất GDPT 2018.
- **Dữ liệu** (`src/data`): `metals`, `safety`, `curriculum`, `experiments`, `catalog` + `catalog.hazard-bank.json` (53 hồ sơ nhập từ docx + 1 mục nhóm; lớp 10/11/12 = 14/23/16; mọi mục `reviewed:false`).
- **Cu + HNO₃** (đặc/loãng, VIRTUAL_ONLY): hợp đồng, dữ liệu và giao diện có; **engine và vi mô chưa làm**.
- Cấu trúc hợp đồng: `src/contract.ts` (`ReactionInput`, `ReactionState`).

### Bản HTML phát thảo (`docs/chemistry-lab-standalone (3).html`, ngoài git)
Đo ngày 2026-12-15: 1,96 MB, 36 khối script, tải 0,3–0,4 s, 0 lỗi console, 2D ≈60 FPS (headless; FPS 3D chưa đo được vì không có GPU). 110 thí nghiệm (53 nguy hiểm + 57 dạy học; lớp 10/11/12 = 30/42/38), mức SAFE_DEMO 18, SUPERVISED 52, VIRTUAL_ONLY 27, HIGH_RISK 13. 127 phương trình cân bằng, 7 bỏ qua, 0 sai nguyên tử và điện tích. Phòng thí nghiệm tự do: 231 luật, 98 hạt, 52 hóa chất. Quy trình 5 bước, phiếu học tập, 12 dạng câu hỏi, 12 dạng bài tính, tab giáo viên. **Không có** chatbot, offline, backend.

### Hồ sơ thi và GitHub
- `report/bao-cao.tex` → `report/ChemQuest3D_Bao-cao-ho-so.pdf` (13 trang, xelatex): Mẫu 1/2 (đăng ký, tự đánh giá) + Phụ lục 01. Điền sẵn trưởng nhóm Phan Đức Tiến (SP Hóa học, ĐHSP Huế) và người hướng dẫn Nguyễn Thị Thùy Trang (Cố vấn); mục khác để trống. **Báo cáo hiện còn mô tả sản phẩm là 1 thí nghiệm**; cần cập nhật theo sản phẩm thật. Phụ lục C là ghi chú nội bộ, bỏ trước khi nộp. `report/` ngoài git.
- Repo GitHub `labviet3d/vietlab3d` (public), nhánh `main` bảo vệ: cần 1 phê duyệt của chủ sở hữu code (`.github/CODEOWNERS`), cấm force-push. Có `README.md` (mục chatbot, ghi rõ chưa lập trình), `CONTRIBUTING.md`.

## Quyết định đã chốt (2026-12-15)
Hướng B: chuyển bản HTML sang React + TS trong repo này, giữ HTML làm tham chiếu/dự phòng. Chia vùng coder-1 (lõi, dữ liệu, chatbot, hạ tầng) và coder-2 (giao diện, cảnh, vi mô, offline). Mỗi coder một nhánh/worktree, chủ dự án duyệt PR. Tách mã từ HTML đóng gói để bắt đầu. Chi tiết ở `SYSTEM_DESIGN.md` mục 0.

**Cập nhật 2026-12-15 (sau Sprint 1):** coder-1 xong T1.1–T1.6 (`src/core`, `src/data/library.json` 110 mục, lớp `Substance` + luật `MetalAcid`; 66 test), coder-2 xong khung 6 tab, 5 bước, tab Thư viện (60 test); hai nhánh chưa hợp nhất. D7: mô hình chuẩn là bản HTML (khối lượng mol nguyên SGK). D8: giữ phòng thí nghiệm tự do (điều kiện kèm theo chờ duyệt). 134 phương trình của bản HTML = 127 cân bằng + 7 bỏ qua + 0 sai (số "134/134" từng ghi là sai).

## Đã làm: trạng thái đến 2026-12-18 (số do coder tự báo, research chạy lại `verify-branch.sh` trên nhánh chung)

**Nhánh chung `integration/ui-v2`** (PR nháp #31 vào `main`, mọi kiểm tra tự động đạt; chủ dự án chưa duyệt). Lần chạy lại gần nhất: tsc sạch, 349 test đạt (+1 skipped), build đạt, JS tải ban đầu 751 KB (trần 1.100.000 B), tổng 2,05 MB (trần 2.500.000 B), `check-no-full-library` đạt. Trần JS là số research đề xuất, chưa đo máy yếu.

- **Lõi** (`src/core`): `computeReactionCore` + `VisualState`; thư viện 110 thẻ (`library-lite.json` tải ngay + `library-docs.json` tải trễ); `src/core/amounts.ts`: thanh trượt lượng chất cho **18/18 thẻ mức 1** (16 định lượng, 2 định tính "mức" 0–1), mức ≥2 khóa; `AmountVisual` có trạng thái cuối và `initial` (cảnh pha đầu đổi ngay khi kéo). 6 hằng số tham chiếu (Ka CH₃COOH, Kb CO₃²⁻, Ka NH₄⁺, E° Zn/Cu, 0,0592 V) **chưa đối chiếu SGK**, cần giáo viên.
- **Dữ liệu:** nhóm chất cho 110 thẻ (`groups`, nhãn "Acid"/"Base" theo danh pháp dự án; 71/110 mơ hồ; **mọi mục `reviewed:false`**); bảng tên chất 40 công thức (`substance-names.json`, từ trường hazard của thẻ, `reviewed:false`); phiếu duyệt CSV cho giáo viên: `scripts/review-sheet.cjs` (nhóm), `amounts-sheet.cjs` (43 tham số + 6 hằng số), `names-sheet.cjs` (tên chất); chỉ nạp ngược bằng tay, không lưu tên giáo viên vào repo.
- **Sổ đăng ký cảnh** (`src/scene/contract.ts`, `registry.ts`, `phase.ts`; test ranh giới cấm `src/scene` import `src/ui`): **2D** SVG cho 110/110 thẻ (`src/scene/2d`, ~20 thẻ chỉnh tay mức 1; nhãn ≥17 px; kết tủa trắng/hạt đặc/bọt rỗng; màu giữ sắc); **3D** 39 cảnh mức 1–3, tải trễ, tự rơi về 2D khi không có WebGL hoặc máy yếu (`canUse3D`, `?3d=1` ép bật), mức 4 **chưa làm**; **Bàn thí nghiệm 3D cũ** còn sau một lớp bảo vệ lỗi.
- **Giao diện v2** (`src/ui`, React Aria Components 1.23.0): Thư viện (một thẻ một lần + "Cũng thuộc"), `ExperimentStage` (một nơi duy nhất cho dải an toàn, 2D/3D, thời gian, lượng chất), khung 5 bước (dự đoán → quan sát → giải thích → kết nối → vận dụng) với **SafetyBlock ở mọi bước**, mỗi bước đúng một nút đặc, đáp án nhiễu cùng nhóm/lớp (`phenChoices`), không báo khớp trước khi khóa, tab Dụng cụ (33 dụng cụ), Luyện tập, Bài tính, Tiến độ, Giáo viên; sáng là chính + công tắc tối; offline bằng service worker viết tay (17/17 tệp cache; tắt mạng vẫn chạy 110 thẻ, Quan sát, Lượng chất, chat tầng 1).
- **UI v3 P0 (c016ab5):** Tailwind CSS v4.3.5 (MIT, chủ dự án duyệt) + token sáng/tối tự đặt (`src/ui/v3/tokens.css`), thành phần nền trên React Aria, trang mẫu `/?kit3` tải trễ; `NOTICE-design.md` ghi nguồn tham khảo. Các màn cũ chưa chuyển sang token v3 (P1).
- **CI** (`ci.yml`, CodeQL, dependency-review, Dependabot; ruleset `main-ci`): size-guard ban đầu ≤1,1 MB / tổng ≤2,5 MB; allowlist `reports/`: `coder-N[-name].md`, `design*.md`, `*-shots/**`.
- **Chatbot tầng 1** (FAQ + BM25 cục bộ): bộ held-out 73 câu: trúng 14%, sai 0 (D18: ưu tiên từ chối hơn trả lời sai); mục tiêu 70% **chưa đạt**, cần FAQ do giáo viên viết (Q4). Tầng 2 và mọi backend **không** làm cho Demo Day (D24).
- **Phương pháp kiểm giao diện:** 8 vòng chấm "khó tính" bằng subagent trên ảnh (mô phỏng AI, **không phải người dùng thật**); lỗi bố cục/kiểu nút phải **đo trong trình duyệt** (getComputedStyle/getBoundingClientRect), không chỉ nhìn ảnh (một lỗi đặc hiệu CSS làm mọi nút chính nền trắng chỉ đo mới thấy).

### Chưa làm / chưa kiểm chứng
FPS 3D (không GPU thật), 3D mức 4, giáo viên chưa duyệt gì (nhóm chất, mức nguy hiểm, khoảng giá trị, hằng số, tên chất, tên chương/bài lớp 11–12), người dùng thật (3–5 học sinh + 1 giáo viên), thiết bị/trình duyệt khác, trình đọc màn hình, tải lần đầu khi mạng chập chờn, cập nhật service worker. Tài liệu tham khảo Astra (`docs/frontend-design/`, ngoài git) có điều khoản **chưa đọc**: chỉ vay ý tưởng, ghi `NOTICE-design.md`, không đưa ảnh/logo/linh vật/văn bản/mã màu nguyên bản, không commit thư mục đó. Các thẻ 2D chỉ khác nhau bằng nhãn vì dữ liệu thiếu hiện tượng hình: danh sách `reports/coder-2-2d-shots/du-lieu-thieu.csv`.

### Quyết định chủ dự án 2026-12-17/18
Một giao diện, mã tách module (`briefs/integration-ui-v2.md`); ưu tiên giao diện > 2D > lượng chất > 3D; làm lại toàn bộ giao diện v3, giữ lõi (`briefs/ui-rebuild-v3.md`); Tailwind v4 được dùng; sáng là chính; **không backend cho Demo Day**; quy ước bản quyền nêu trên. Mốc **đóng băng giao diện 10/01/2027** (research nhắc chủ dự án ngày đó; đưa việc này lên đầu khi mở phiên vào hoặc sau 10/01).

## Ràng buộc thiết kế (giữ nguyên)
- **AI không tạo kết quả hóa học.** Số mol, chất dư, thể tích khí, màu, tốc độ, hiện tượng do mã tất định tính; chatbot chỉ diễn giải.
- Mô hình tốc độ phản ứng là **định tính**, không trình bày như số đo.
- Cảnh vĩ mô và vi mô tách riêng, không dùng chung tọa độ (chênh nhiều bậc độ lớn làm vỡ độ chính xác số thực WebGL). Cảnh nguyên tử/hạt nhân cần thanh tỉ lệ động và ghi chú "không vẽ theo tỉ lệ tuyến tính". Mạng tinh thể dùng `InstancedMesh`, sinh từ dữ liệu ô cơ sở.
- Máy yếu và mạng trường học: tài nguyên nhẹ; offline là mặc định.
- Hồ sơ nguy hiểm (docx): **không đưa lượng, tỉ lệ trộn hay quy trình điều chế cho chất độc/nổ; không cho trộn tự do hay tinh chỉnh điều kiện để tạo chất nguy hiểm.** Mức: SAFE_DEMO < SUPERVISED < VIRTUAL_ONLY < HIGH_RISK. Tên chương/bài lớp 11–12 chưa đối chiếu SGK; mức nguy hiểm là đề xuất của tác giả; cả hai cần giáo viên duyệt. Mới kiểm tự động nguyên tử, chưa kiểm điện tích.
- Chatbot hai tầng: tầng 1 FAQ/từ khóa không gọi LLM; ngoài chủ đề bị từ chối không gọi LLM; chỉ câu hỏi đúng chủ đề mà tầng 1 trượt mới tới tầng 2 (ngữ cảnh tối thiểu, giới hạn token, giới hạn tốc độ); ghi lại câu trượt để bổ sung FAQ. Mục tiêu tầng 1 ≥70% **chưa đo**. Nhà cung cấp tầng 2 chưa chốt (xem `SYSTEM_DESIGN.md` 5.3).
- Khai báo minh bạch việc dùng công cụ AI (thể lệ §3.1 E); tách số đo thật khỏi dự kiến (§3.3).

## Tài liệu nguồn (ngoài git, trong `docs/`)
- `đề tài .md` (có dấu cách trước `.md`; trích dẫn đường dẫn): tài liệu định hướng tiếng Việt. §1 vấn đề và 5 trụ cột; §2.1–2.2 nguyên tắc/kiến trúc; §2.3–2.6 luồng người dùng, vi mô, chatbot, chấm báo cáo; §2.7 ERD; §3 MVP (P0/P1), tính năng nâng cao, KPI. Sơ đồ là Mermaid không ghi ngôn ngữ.
- `thí nghiệm nguy hiểm 10,11,12.docx`: 53 hồ sơ (lớp 10/11/12 = 14/23/16). Đọc bằng `unzip -p <file> word/document.xml | sed 's/<\/w:p>/\n/g; s/<[^>]*>//g'`. `scripts/import-catalog.py` nhập thành `src/data/catalog.hazard-bank.json`.
- Hai mẫu hồ sơ docx của ĐHSP Huế (đăng ký UOM TAO; trình bày dự án SV-STARTUP 2027) dùng để dựng `report/`.
- `chemistry-lab-standalone (3).html`: bản HTML phát thảo mới (tham chiếu hành vi); `chemistry-lab-standalone.html` là bản cũ hơn (2026-12-01), không còn là tham chiếu. File `.Zone.Identifier` là metadata tải về WSL, bỏ qua.

## Ghi chú vận hành
- WSL2: Vite phải chạy với `--host 0.0.0.0` để mở từ trình duyệt Windows.
- Chụp màn hình headless: `~/.cache/ms-playwright/chromium-1259 (kiểm `ls ~/.cache/ms-playwright`; số bản đổi theo lần cài)/chrome-linux64/chrome` với swiftshader (không có GPU nên không đo được FPS 3D thật).
- Build báo cáo: `xelatex -interaction=nonstopmode -halt-on-error` hai lượt trong `report/`.
- Repo tham khảo cũ `Chemistry-lab-01` không có giấy phép: chỉ lấy ý tưởng, không chép mã.

## Cập nhật 2026-12-19 (2D hoàn thiện, 3D đồng bộ)
Nhánh chung `integration/ui-v2` = `eccd52e` (verify-branch đạt: 358 test, JS đầu 767.575 B, tổng 2.090.935 B). **2D:** cận cảnh kiểu Astra (ý tưởng, không chép), hiệu ứng động tất định theo `pa` (rắn thả/kẹp, bột/thìa, pipet bóp, chai rót, sục khí chữ L, lửa/đèn cồn, khói, bọt theo khí `gas-map.json`, kết tủa 3 kiểu, pin/điện phân), chú thích theo pha (chip ngoài vật, `onPhaseText` → dòng "Đang xảy ra"), công tắc "Giảm hiệu ứng" + lời khuyên mạng (`data-fx` 0/1/2). Đo 2D (coder-2): 1280 sáng 105/110, 390 sáng 96/110; chip-check 0 lỗi; contrast-all 0/440. **3D:** 3D-1..3D-3 + 3D-5 xong (thao tác như 2D, khí/kết tủa, lửa, quality theo `data-fx`; 39 cảnh: calls ≤25, triangles ≤9.816; không rò heap JS khi bật/tắt 3D 20 lần); 3D-4 (pin/điện phân) bỏ, các thẻ đó rơi về 2D. **Chưa làm:** FPS (không GPU), tương phản chất lỏng nhạt 1,7–3,1:1 (đã chấp nhận, biên kính ≥3,5:1), vật/khung cảnh đèn/cốc đôi ~50%, giáo viên duyệt bảng kiểu kết tủa/khí/hướng điện, người dùng thật, Q8. Quyết định: D29 thí nghiệm tự do chỉ sau khi xong mọi thẻ mặc định; D30 chú thích pha; D31 công tắc Giảm hiệu ứng. Briefs: `briefs/2d-design-from-html.md`, `briefs/3d-sync-v1.md`, `briefs/2d-motion-v1.md`.

## Cập nhật 2026-12-20 (3D cho 72/110 thẻ, đánh giá độc lập vòng 2)
Nhánh chung `integration/ui-v2` = `85952de` (verify-branch đạt: 468 test, JS đầu 773.359 B, tổng 2.127.682 B; trần tổng đã nâng lên 3.000.000 B, D33). **3D:** 72/110 thẻ live (số coder-2): lô 3D-6 (flask/jar, đèn viền, bóng tiếp xúc), 3D-7 (khí/lửa trong bình), nhãn dưới từng ống + nhỏ giọt rồi mới phản ứng (`src/scene/labels.ts` dùng chung 2D/3D), 3D-8 (Bunsen, pin/điện phân/dẫn điện). Camera xoay giới hạn (đã sửa lỗi tự nảy về góc gốc), nút "Đặt lại góc nhìn" (`viewReset`). **Mức 3–4:** 27 thẻ dựng sẵn sau cờ `L34_ENABLED=false` (khí/khói độc 13, ăn mòn 4, sơ đồ lò 6, điện phân 3…), khóa dữ liệu `csq` (flash|plume|etch|none, `csqReviewed:false`), dải cảnh báo "CHỈ MÔ PHỎNG" ngoài canvas; D34: chỉ xem, không chỉnh lượng/điều kiện; bật theo từng mã, CHỈ sau khi giáo viên duyệt. Còn chưa làm: lô A (HAL-005 lóe sáng), 6 thẻ chưa có cảnh nền, 38 thẻ chưa có 3D (gồm chuẩn độ vì thiếu burette). **Đo:** 72 thẻ 3D × 1280×720: canvas/nhãn/nút trong 720 px, cuộn ≤20 px ở hàng chip; renderer.info max 38 call, 10.346 tam giác; không rò GPU (geometry/texture/shader không đổi sau 40 lần bật/tắt), heap JS tăng nhẹ ~1 MB chưa truy nguồn. **Đánh giá độc lập (AI, ảnh tĩnh, 8 thẻ):** vòng 1 2D 3,7/3D 2,9; vòng 2 2D 3,6/3D 3,0/Astra ~4,1; vòng 3 chờ. **Quay 110 video 2D** (`exports/gui-giao-vien-2D/`, ngoài git) để giáo viên bạn của chủ dự án góp ý. **Chưa làm/chưa kiểm:** FPS (không GPU), giáo viên chưa duyệt gì (kể cả bảng `csq`, kiểu kết tủa/khí, hướng điện), người dùng thật, trình đọc màn hình, 640–1199 px, axe-core (chủ dự án chưa trả lời), điều khoản Astra (Q16).
