# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc trong repo này. File này **tóm gọn những gì đã làm** (tối đa 300 dòng). Kế hoạch ngắn hạn: `PLAN.md`. Kế hoạch tổng thể theo module: `SYSTEM_DESIGN.md`. Quy ước phiên, vùng ghi, git, báo cáo: `AGENTS.md`. **Đọc `AGENTS.md` trước khi làm.**

## Dự án

**VietLab3D / ChemQuest 3D** (repo `labviet3d/vietlab3d`, công khai): phòng thí nghiệm Hóa học 3D trên trình duyệt cho lớp 8–12, dự thi SV_STARTUP IX. Giao diện tiếng Việt, danh pháp IUPAC theo GDPT 2018. Mốc: Demo Day 2027-01-23, bán kết 02/2027, chung kết 04/2027. Khối thi: GDĐH, sản phẩm mẫu.

## Phiên làm việc

| Phiên | Vai trò |
|---|---|
| `labviet-research` | Nghiên cứu, hỏi ý kiến chủ dự án, lập kế hoạch. **Không đọc mã**; chỉ đọc `reports/coder-*.md`. Ghi `PLAN.md`, `SYSTEM_DESIGN.md`, `CLAUDE.md`, `AGENTS.md`, `briefs/`, `README.md`. |
| `coder-1` | Lõi, dữ liệu, chatbot, hạ tầng (`src/core`, `src/data`, `src/chat`, `functions`, `scripts`, cấu hình). |
| `coder-2` | Giao diện, cảnh 2D/3D, vi mô, offline (`src/ui`, `src/scene`, `src/micro`, `src/main.tsx`, `public`). |

Mỗi coder một nhánh và một git worktree; chủ dự án duyệt PR; commit không có dòng Co-Authored-By.

## Lệnh

```bash
npm install
npm run dev -- --host 0.0.0.0   # http://localhost:5173 (WSL2: mở bằng IP của WSL)
npm test                        # Vitest
npx tsc --noEmit
npm run build                   # tsc + vite build
python3 -I scripts/import-catalog.py   # nhập danh mục từ docx (đọc docs/)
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
- Chụp màn hình headless: `~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome` với swiftshader (không có GPU nên không đo được FPS 3D thật).
- Build báo cáo: `xelatex -interaction=nonstopmode -halt-on-error` hai lượt trong `report/`.
- Repo tham khảo cũ `Chemistry-lab-01` không có giấy phép: chỉ lấy ý tưởng, không chép mã.
