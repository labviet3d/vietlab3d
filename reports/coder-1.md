# coder-1 · Sprint 1 · 2026-12-15 (báo cáo tạm: H1 xong, T1.3/T1.5/T1.6 đang làm)
Nhánh: coder-1/s1-core   Commit cuối: 7c37b6e
## Đã làm
- T1.1 xong: scripts/extract-legacy.py → legacy/js (36 khối + manifest.json, legacy/ ngoài git)
- T1.2 xong: scripts/legacy-stats.cjs → src/core/__golden__/legacy-baseline.json
- T1.4 xong (**H1 sẵn sàng cho coder-2**): src/data/library.json (110 mục) + kiểu LibraryItem; scripts/export-library.cjs tái lập
- T1.3, T1.5, T1.6: chưa
## Số liệu thật
- Baseline trước khi sửa: tsc sạch; npm test 51/51; build đạt.
- Legacy: 110 mục (53 hazard + 57 teach); lớp 10/11/12 = 30/42/38; mức 18/52/27/13; 134 phương trình; 231 luật; 98 hạt; 52 hóa chất.
- **Lệch với brief:** 134 phương trình = 127 cân bằng (nguyên tử + điện tích) + 7 bị legacy BỎ QUA (2 biểu thức K_C, 5 polymer/hệ số n: HH11-CBHH-001/002, HH11-NS-012, HH12-CAB-003, HH12-POL-005/006/007) + 0 mất cân bằng. Không phải 134/134 kiểm tự động.
- library.test.ts: 3/3 đạt.
## Thay đổi hợp đồng
Chỉ thêm: LibraryKind, HazardLevel, HazardLabel, LibraryDoc, LibraryItem trong src/contract.ts.
## Trường không đồng nhất trong library.json
- legacy chỉ có "kind" ở 57 mục teach; JSON đã điền đủ 110 (53 hazard).
- doc.tools là CHUỖI; doc.risk, doc.links là mảng. 7 mục eqs rỗng; 99/110 videos rỗng. Một số eqs là biểu thức (K_C = …), không phải phản ứng.
## File
scripts/ (3 file), src/core/__golden__/, src/data/library.{json,test.ts}, src/contract.ts
## Chưa kiểm chứng
Nội dung hóa học 110 mục chưa rà (mức nguy hiểm, tên bài chưa đối chiếu SGK).
## Cần từ chủ dự án
Q2: 57 mục teach trong library.json sẽ lên repo công khai khi PR được duyệt; cần quyết trước khi merge.
