# coder-1 · Sprint 1 · 2026-12-15
Nhánh: coder-1/s1-core   Commit cuối: 1ff9fc4 (chưa push, chưa mở PR)
## Đã làm
- T1.1 xong: scripts/extract-legacy.py → legacy/js (36 khối, manifest.json; legacy/ ngoài git)
- T1.2 xong: scripts/legacy-stats.cjs → src/core/__golden__/legacy-baseline.json (+ library-golden.json)
- T1.4 xong (H1): src/data/library.json 110 mục + LibraryItem; test schema 3/3
- T1.3 xong (H2): src/core/library.ts. Xuất: parseSpecies, parseEq, check, sumCoef, speciesUni, eqUni, norm, category, kindOf, haystack, chapNum, lessonIdx, sort, filter(list,{grade,chapter,lesson,level,kind,category,q}), tree, uniq, format, LEVELS, LESSON_ORDER. Chưa chuyển: HTML công thức, sinh câu hỏi (Sprint 2).
- T1.5 xong: src/core/{reactions,simulation}.ts + src/data/chemistry.json (Ca,Mg,Al,Zn,Fe,Cu × HCl, H₂SO₄ loãng). Văn bản là Unicode, không HTML. Chưa chuyển phần ngân hàng câu hỏi/đúng-sai của data.js.
- T1.6 xong: src/core/substance.ts (Substance, Metal, Acid, Base, Salt, Gas, Indicator, ReactionRule, MetalAcid, react). Test dựng bộ dữ liệu không có Al/H₂SO₄ rồi thêm bản ghi: ra 2Al + 3H2SO4 -> Al2(SO4)3 + 3H2, không thêm mã.
## Số liệu thật
- npx tsc --noEmit: không lỗi. npm test: 10 file, 66/66 đạt (baseline trước sửa: 51/51). npm run build: đạt (587 module).
- Đối chiếu legacy: 110 mục (53+57); 134 phương trình = 127 cân bằng + 7 bị bỏ qua + 0 sai (KHÔNG phải 134/134 kiểm tự động: 2 biểu thức K_C và 5 polymer/hệ số n, legacy cũng bỏ qua); 231 luật, 98 hạt, 52 hóa chất (số từ legacy, sandbox chưa chuyển).
- Hồi quy: 12 cặp phản ứng, 432 stoich, 384 lần chạy mô phỏng đến cuối khớp legacy (sai số tương đối 1e-9).
## Thay đổi hợp đồng
Chỉ thêm LibraryKind, HazardLevel, HazardLabel, LibraryDoc, LibraryItem. Chưa đổi znRemainingFrac/nZn; đề xuất đổi tên khi coder-2 sẵn sàng.
## File
scripts/ (extract-legacy.py, legacy-stats.cjs, export-library.cjs, export-chemistry.cjs); src/core/ (library, substance, reactions, simulation, test, __golden__); src/data/ (library.json, chemistry.json, library.test.ts); src/contract.ts
## Chưa kiểm chứng
- Nội dung hóa học chưa giáo viên duyệt. Muối chưa có tên (legacy có name; luật chỉ sinh công thức và M). Chưa nối src/core với src/engine hay UI.
- Mâu thuẫn engine cũ ↔ legacy (không chọn bên): khối lượng mol (engine 24,305/65,38/55,845/63,546; legacy 24/65/56/64); κ (engine tương đối Mg 4, Zn 1, Fe 0,4; legacy tuyệt đối 1e-3, 2,2e-4, 1e-4); engine chỉ có Mg/Zn/Fe/Cu + HCl, thời gian hoạt ảnh bị nén; legacy thêm Ca/Al, H₂SO₄ và thời gian cảm ứng Al, lớp CaSO₄.
## Cần từ chủ dự án
- Q2: 57 mục teach trong library.json lên repo công khai khi PR duyệt.
- Chọn mô hình chuẩn: engine cũ hay legacy (khối lượng mol, κ) để hợp nhất vào src/core.
