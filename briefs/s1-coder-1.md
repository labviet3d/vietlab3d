# Sprint 1 · coder-1 (lõi, dữ liệu, hạ tầng) · 15–19/12/2026

Đọc trước: `AGENTS.md`, `SYSTEM_DESIGN.md` (mục 3, 5.1, 5.4), `PLAN.md`. Vùng ghi: vùng 1 trong `AGENTS.md`. Nhánh: `coder-1/s1-core` trong worktree riêng. Không push vào `main`, không tự mở PR.

## Bối cảnh
Hướng B: chuyển bản HTML phát thảo `docs/chemistry-lab-standalone (3).html` (110 thí nghiệm, logic thuần JS, biến toàn cục `CL`) sang TypeScript trong repo này. Số liệu cơ sở cần khớp: 110 thí nghiệm (53 nguy hiểm + 57 dạy học), 134 phương trình (127 cân bằng, 7 bỏ qua, 0 sai), 231 luật phòng tự do, 98 loại hạt, 52 hóa chất, mức SAFE_DEMO 18 / SUPERVISED 52 / VIRTUAL_ONLY 27 / HIGH_RISK 13. Các số này đã đo bằng Node (nạp theo thứ tự util, data, reactions, simulation, data-library, library, data-scenes, exp-dsl, data-apparatus, data-procs, data-procs-hz, data-exp-10/11/12, sandbox, ops-core trong `vm` với `window` giả).

## Nhiệm vụ
- **T1.1** `scripts/extract-legacy.py`: tách mọi khối `<script>` của file HTML ra `legacy/js/<tên>.js` (tên lấy từ comment đầu mỗi khối, ví dụ `data.js`, `reactions.js`; Three.js đặt `three.min.js`), kèm `legacy/manifest.json` giữ thứ tự. Thêm `legacy/` vào `.gitignore` (đã có). Chạy bằng `python3 -I`.
- **T1.2** `scripts/legacy-stats.cjs`: nạp các file logic của `legacy/js` bằng `vm` và in/ghi số liệu cơ sở ở trên vào `src/core/__golden__/legacy-baseline.json`. Test của bạn sẽ đối chiếu với file này.
- **T1.4** (**bàn giao H1, hạn 17/12**) `src/data/library.json` (110 mục sinh từ `CL.library` sau khi nạp cả `data-exp-10/11/12`) và kiểu `LibraryItem` trong `src/contract.ts`. Trường quan sát được: `code`, `grade`, `chapter`, `lesson`, `name`, `eqs[]`, `hazard`, `phen`, `level` (1–4), `label`, `ghs`, `videos[]`, `refs[]`, `kw`, `source`, `kind` (`hazard`|`teach`), `doc{ident, chem, cond, before, during, afterx, …}`. Hãy kiểm lại đủ 110 mục và ghi trường nào không đồng nhất. Test schema.
  Lưu ý (Q2 chưa quyết): 57 mục `teach` chưa rà bản quyền/giáo viên và repo công khai. Cứ làm trên nhánh; chủ dự án sẽ quyết trước khi duyệt PR. Không xóa hay sửa `src/data/catalog*` trong sprint này, chỉ thêm.
- **T1.3** `src/core/library.ts`: chuyển `library.js` (đọc công thức/phương trình, `check` cân bằng nguyên tử và điện tích, lọc, sắp xếp, cây lớp→chương→bài, tìm kiếm). Test: 134/134 cân bằng, và kết quả lọc/cây khớp legacy trên vài bộ lọc mẫu. **H2 (hạn 19/12):** API này cho tab Thư viện của coder-2; báo trong báo cáo tên hàm xuất.
- **T1.5** `src/core/`: chuyển `data.js`, `reactions.js`, `simulation.js` (kim loại + acid loãng: Ca, Mg, Al, Zn, Fe, Cu × HCl, H₂SO₄ loãng). Test hồi quy: sinh đầu ra vàng từ mã legacy trên lưới đầu vào (kim loại × acid × khối lượng × thể tích × nồng độ × nhiệt độ × dạng) rồi khẳng định bản TS trùng trong dung sai. Nếu mã `src/engine` cũ mâu thuẫn legacy, ghi vào báo cáo, **không tự chọn bên nào**; để research hỏi chủ dự án.
- **T1.6** `Substance` (lớp trừu tượng) + lớp con `Metal`, `Acid`, `Base`, `Salt`, `Gas`, `Indicator`; `ReactionRule { id, priority, applies(ctx), compute(ctx) }`; luật `MetalAcid` đọc đặc tính chất (`SYSTEM_DESIGN.md` 5.1). Chứng minh bằng test: thêm Al (z = 3) và H₂SO₄ loãng chỉ bằng bản ghi dữ liệu, không thêm mã phản ứng. Chưa chuyển `sandbox` và chưa làm Registry ngoại lệ (sprint sau).

## Quy tắc
- `src/contract.ts`: chỉ **thêm** kiểu; ghi vào báo cáo mục "Thay đổi hợp đồng". Đừng đổi tên `znRemainingFrac`/`nZn` ở sprint này nếu coder-2 đang dùng; đề xuất đổi tên trong báo cáo.
- Cảnh: coder-2 chỉ đọc `src/contract.ts`, `src/core`, `src/data`. Không sửa `src/ui`, `src/scene`, `src/micro`, `src/main.tsx`.
- Thêm dependency được phép nếu cần (chỉ bạn sửa `package.json`); ghi lý do.
- Phòng thí nghiệm tự do (`sandbox.js`) **chưa chuyển**: chờ chủ dự án chọn chính sách.

## Cuối sprint
Ghi `reports/coder-1.md` theo khuôn trong `AGENTS.md`. Dán đầu ra thật của `npx tsc --noEmit`, `npm test`, `npm run build`, và số đối chiếu legacy (110, 134, 231, 98, 52). Việc nào chưa xong ghi rõ "chưa".
