# labviet-design · D1 Thư viện · 2026-12-17
Nhánh: `design/experiments-ui` · Commit mã: `fd0da1de4b024f3028e9dd0de5dc75bb4beeebf9` · Đã merge `origin/main` (1305eaa) trước khi làm.

## Đã làm
- D0 tiếp: bộ kit React Aria đầy đủ các linh kiện được giao, mỗi linh kiện có trạng thái và test; showcase tại `/?kit`.
- Theme: trước lần đầu tự theo cài đặt hệ điều hành và thiếu công tắc; nay mặc định sáng, có công tắc sáng/tối lưu trong localStorage.
- Thư viện trước: cây chương/bài chiếm cột riêng và các bộ lọc cùng hiện; sau: tìm kiếm và nhóm chất làm lối vào chính, lọc nâng cao/cây chương thu gọn, kết quả dạng thẻ đáp ứng; nút Bàn thí nghiệm giữ lối sang màn dụng cụ.
- Nhóm trước suy từ một nhóm chính; nay hiện nhóm theo dữ liệu, lọc với `item.groups.includes(...)`; `groupReviewed:false` ghi “chờ giáo viên duyệt”. Cảnh báo đặt trước metadata/thao tác; nhóm an toàn 2+ có dải cảnh báo.
- Thêm ảnh: `reports/d1-shots/` — hai theme × 390/768/1280 px, ảnh đầu trang và kết quả (12 ảnh).
- Không sửa vùng khác; dependency chỉ là React Aria Components đã được duyệt. Research chấp nhận giấy phép 0BSD của `tslib`; cổng dependency-review CI vẫn là kiểm tra cuối.

## Vòng phản biện (mô phỏng AI bằng ảnh, không phải thử người thật)
| Vòng | Phát hiện | Xử lý |
|---|---|---|
| 1 | Cao: kết quả xuống thấp trên mobile; trung bình: hướng dẫn/nhãn chờ duyệt khó thấy; Hỏi đáp che danh sách | Thu gọn bộ lọc phụ, rút gọn đầu trang, chuyển Hỏi đáp khỏi lớp phủ trên Thư viện, tăng nhấn trạng thái chờ duyệt; đưa cảnh báo lên trước metadata. |
| 2 | Cao: ảnh có vẻ cắt hàng bộ lọc/tab; trung bình: hướng dẫn chưa cụ thể, nhãn chờ duyệt và cảnh báo cần nổi hơn | Đo trình duyệt: trang rộng đúng 390 px; hàng nhóm cuộn riêng 787 px trong vùng 358 px, không tràn trang; tab cũng có vùng cuộn ngang. Làm rõ hướng dẫn thành “Tìm theo tên, hoặc chọn nhóm chất.”; tăng viền/chữ trạng thái và giữ cảnh báo trước metadata. Hai nhận xét về vị trí cảnh báo/nhãn đã được xử lý. |
| 3 | Không còn lỗi hình ảnh mức cao/trung bình ở hai theme và ba kích thước | Đạt theo reviewer mô phỏng. |

## Số liệu thật
- `npx tsc --noEmit`: đạt (không có đầu ra).
- `npm test`: 37 file, 179/179 test đạt.
- `npm run build`: đạt, Vite 8.4.2; bundle JS tổng 1,902,018 byte (gzip entry 502.71 kB); Vite cảnh báo chunk trên 500 kB.
- `scripts/ci-size-guard.sh dist`: đạt, 1,902,018 / 2,097,152 byte; còn 195,134 byte. So với baseline `origin/main` 1,730,751 byte đã đo cùng đợt: +171,267 byte. So với lần build D0 trước 1,902,643 byte: -625 byte.
- Browser smoke ở 390 px: theme lần đầu sáng; chuyển tối lưu `cq-theme=dark` và còn sau reload; lọc Axit ra 22/110 thí nghiệm, có 19 dải cảnh báo; chiều rộng tài liệu 390 px. Nút/ô nhập chính và chip nhóm cao 44 px; focus bàn phím hiện viền 3 px.
- `git diff --check`: đạt. Không push/PR.

## Chưa kiểm chứng / HỎI
- Chưa thử với học sinh/giáo viên thật, thiết bị thật hoặc trình đọc màn hình; chưa xác nhận WCAG 2.2 AA toàn diện hay đo tương phản từng cặp. Reviewer là mô phỏng AI.
- Chưa chạy cổng dependency-review CI trong phiên này. Build còn cảnh báo chunk lớn; ngân sách JS còn 195,134 byte cho các phần tiếp theo.
- Không có câu hỏi chờ research/chủ dự án cho lô D1.

## Cập nhật tải trễ Bench · 2026-12-17
- `origin/main` hiện tại chưa chứa commit `0b1f9a4`; đã áp dụng thay đổi vào `shell.tsx` hiện tại, commit `01c49efd8c41beca9995966bb571371c3d2270fe`: Bench dùng `React.lazy` và có `Suspense` fallback “Đang tải 3D…”. Không bỏ Bench.
- Phân biệt ngân sách: tải trễ tách riêng `bench-BjUdBjtB.js` 57,159 byte và đưa JS entry từ 1,902.45 kB xuống 1,845.95 kB (giảm khoảng 56.5 kB tải ban đầu); tổng JS mà size-guard tính là 1,906,680 byte, tăng 4,662 byte so với lần chạy trước 1,902,018 byte. Lazy loading không giải phóng trần tổng 2 MiB; còn 190,472 byte.
- Kiểm tra sau thay đổi: `npx tsc --noEmit` đạt; `npm test` 37 file, 179/179 đạt; `npm run build` đạt; `scripts/ci-size-guard.sh dist` đạt (1,906,680 / 2,097,152 byte); `git diff --check` đạt. Vite vẫn cảnh báo chunk lớn hơn 500 kB.

## Chuẩn bị tách dữ liệu · 2026-12-17
- Commit adapter: `e14e8763b9d5f9311d2a2db1f9b1557cea9d9e32`.
- Tạo `src/ui/library-data.ts` với một hàm đọc `getLibraryItems()`; Library, chat và khung 5 bước lấy dữ liệu qua đây. Hiện hàm vẫn đọc `library.json` đầy đủ vì PR #17 chưa vào `main`; đây là điểm thay nguồn sang `library-lite.json` khi có hợp đồng mới. Test fixtures vẫn có thể nhập JSON trực tiếp.
- Chưa nối `askAsync`, `loadDocs`/`docOf` hoặc sửa `src/scene/safety.tsx`: chờ PR #17 vào `main`; `safety.tsx` thuộc research theo phân công.
- Kiểm tra sau adapter: `npx tsc --noEmit` đạt; `npm test` 37 file, 179/179 đạt; build đạt; size guard 1,906,687 / 2,097,152 byte (còn 190,465 byte); `git diff --check` đạt. Tải trễ Bench vẫn giữ nguyên; tổng JS không giảm vì adapter hiện trỏ dữ liệu cũ.

## D1 cập nhật sau PR #17 · 2026-12-17
- Gộp `origin/main` (commit `2be2cc8`, gồm PR #17 doc-split và lazy Bench); `shell.tsx` còn React.lazy/Suspense cho Bench.
- Adapter UI nay đọc `library-lite.json`; chat gọi `await askAsync()` qua `src/chat/lazy`; khung 5 bước chờ `loadDocs()` rồi dùng `docOf()` cho nội dung và câu hỏi; worksheet cũng dùng `docOf()`. Không sửa `src/scene/safety.tsx`.
- Chưa commit phần cập nhật UI này vì build vượt ngân sách mới. `npx tsc --noEmit`: đạt. `npm test`: 40 file, 217/217 đạt. `npm run build`: đạt, nhưng size guard **không đạt**: 2,256,240 / 2,097,152 byte (vượt 159,088 byte). Vite cảnh báo chunk >500 kB và `[INEFFECTIVE_DYNAMIC_IMPORT]` cho `library-lite.json` vì UI cần nhập tĩnh thư viện nhẹ, chat cũng yêu cầu dynamic import cùng file.
- Đo đối chứng bằng worktree sạch `origin/main` (`2be2cc8`): 1,738,545 byte, size guard đạt. Nhánh thiết kế hiện lớn hơn baseline main 517,695 byte. Vite ghi entry 1,032.65 kB; chunks khác gồm library-docs 201.43 kB, scene 949.84 kB, bench 57.19 kB, scene3d 11.55 kB và showcase 3.56 kB. Lazy loading giảm entry ban đầu nhưng size guard cộng tổng JS.
- D2 chưa bắt đầu. **HỎI research/chủ dự án:** giới hạn mới 1,95 MB thấp hơn build nhánh hiện tại; xin hướng giảm tổng JS hoặc điều chỉnh phần việc/ngưỡng. Không commit code hay bắt đầu màn tiếp theo trước khi có đường đạt ngưỡng.

## Hợp đồng token cảnh · 2026-12-17
- Commit: `5897d28f1c1544bb989fc469a300bf973efdd8d6`.
- Thêm `--scene-bg`, `--scene-surface`, `--scene-ink` cho sáng/tối trong `tokens.css`; nền cảnh sáng giữ `#e2edf0`. Không đổi tên token.
- `tokens.test.ts`: kiểm tra chữ cảnh đạt tương phản ≥4,5:1 trên cả nền và mặt bàn ở hai theme. Tỷ lệ đo: sáng 12,37:1 / 14,16:1; tối 14,05:1 / 11,39:1.
- `npm test -- src/ui/tokens.test.ts`: 1 file, 9/9 đạt; `git diff --check`: đạt. CSS không đổi JS; build gần nhất trước token vẫn 2.256.240 byte và size guard chưa đạt. Chưa kiểm tra thay token trên cảnh thật; phần tích hợp canvas do phiên design-2D/coder-2 đảm nhiệm.
- Trình duyệt tại lần kiểm tra: `~/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome` và `chromium_headless_shell-1259`; xác nhận bằng `ls ~/.cache/ms-playwright` (cũng có `chromium-1259`). Phiên bản có thể đổi; kiểm tra lại trước mỗi lần chụp.

## Khung bảng Lượng chất · 2026-12-17
- Dựng `QuantityPanel` cạnh cảnh 2D trong Quan sát. Giao diện nhận tham số và kết quả qua props; slider React Aria + ô số gọi callback, nút Đặt lại gọi callback, UI không tính hóa học. Hiển thị chất giới hạn/dư, khí, kết tủa, hiện tượng và dòng “Mô phỏng định tính, không phải số đo thật”.
- Chỉ mở điều khiển khi đồng thời `level === 1` và `label === SAFE_DEMO`; mọi mức ≥2, hoặc nhãn không khớp, khóa slider/ô số/nút và ghi “Mức này chỉ xem mô phỏng, không tinh chỉnh lượng.” Không có ô nhập chất tự do. Khi chưa có model từ lõi, giao diện hiện trạng thái chưa hỗ trợ; không bịa thông số/kết quả.
- Fixture trong `quantity-panel.test.tsx` được đánh dấu rõ là dữ liệu giả chỉ dùng kiểm tra hiển thị/khóa. API lượng chất thật chưa được coder-1 cung cấp; vì vậy chưa thể nối tương tác đổi lượng → tính lại từ lõi → cập nhật cảnh/kết quả.
- Ảnh trình duyệt: `reports/d2-shots/` (390/768/1280 px × sáng/tối; mỗi ảnh <100 KB). Đã xác nhận document không tràn ngang ở cả ba độ rộng. Hỏi đáp chuyển xuống luồng trang thí nghiệm; điều khiển cảnh xuống dòng và cao tối thiểu 44 px.
- Chấm khó tính (AI mô phỏng, không phải người dùng thật): vòng 1 phát hiện Hỏi đáp che điều khiển và thiếu API; vòng 2 còn khoảng cách trên mobile/no API; vòng 3 không còn lỗi thị giác cụ thể, nhưng xác nhận chưa thể hiểu/thử tác động lượng khi API chưa có. Phát hiện chưa giải quyết: cần API coder-1; không dùng dữ liệu giả trong sản phẩm.
- `npx tsc --noEmit`: đạt. `npm test`: 41 file, 225/225 đạt. `npm run build`: đạt nhưng cảnh báo chunk >500 KB và dynamic import `library-lite.json` bị vô hiệu do UI cũng dùng tĩnh. `scripts/ci-size-guard.sh dist`: **không đạt**, tổng 2,259,032 / 2,097,152 byte; vượt guard 161,880 byte và vượt trần mới 1,95 MB. `git diff --check`: đạt.
- Chưa commit code bảng lượng chất hoặc phần D1 adapter đang chờ do ngân sách nhánh vượt trần; các thay đổi nằm trong working tree. **HỎI research/coder-1:** gửi SHA và kiểu API tham số/kết quả khi sẵn sàng; trước đó chưa thể tích hợp thật. Đồng thời cần hướng xử lý tổng JS dưới 1,95 MB. Ghi chú kỹ thuật `?3d=1` còn trong cảnh thuộc coder-2/design-2D. `src/scene/safety.tsx` không được sửa.

## Lô I1 · 2026-12-17 · coder-1 tiếp quản vai giao diện (Codex hết hạn mức)
- Commit phần dở dang của Codex thành 4 commit (adapter library-lite + askAsync/loadDocs; Thư viện; khung shell + QuantityPanel; ảnh), gộp origin/main (ngưỡng CI mới) và origin/integration/ui-v2 (engine 3D, contract.ts, registry): không xung đột.
- ExperimentStage (src/ui/experiment-stage.tsx): MỘT nơi cho dải cảnh báo (kit SafetyBanner, đúng 1 dải cho mức ≥2, test 110 thẻ), nút Xem 2D/Xem 3D theo registry (`entryOf`, `canUse3D`; nút 3D luôn hiện, khóa kèm lý do), thanh thời gian, ghi chú pha, truyền size đo thật (ResizeObserver) và `state` từ lõi (AmountVisual của bảng Lượng chất) cho bộ vẽ. Bộ vẽ 2D mới theo hợp đồng SceneComponent ở src/scene/2d (canvas cũ + phaseAt có ghi đè của coder-2), tải trễ qua registry.load2D; Bảng Lượng chất nay nối API thật cho 18/18 thẻ mức 1 và đổi cảnh.
- Gói: entry 1.056.156 → 743.114 B (≤ 1.100.000), tổng 1.991.301 B; check-no-full-library ĐẠT nên bỏ continue-on-error trong ci.yml.
- Chụp ảnh bằng scripts/shots.cjs (CDP, không thêm gói): reports/stage-shots/ (390/768/1280 × sáng/tối, trạng thái cuối DH10-005); không tràn ngang ở cả 6 ảnh.
- Số thật: tsc 0 lỗi; npm test 47 file, 316/316; build đạt; size-guard dist/initial/repo đạt.
- Chưa làm/chưa kiểm chứng: chấm khó tính bằng subagent độc lập (công cụ này chỉ được chạy khi chủ dự án yêu cầu rõ; xem tin nhắn gửi research); canvas 2D vẫn nền sáng ở theme tối (cần bộ vẽ SVG theo token --scene-*); chưa thử người thật, máy yếu, FPS 3D.

## Lô I2 · sửa theo vòng chấm độc lập 1 (research) · 2026-12-17
Gộp integration/ui-v2 (7c80312, 2D SVG của coder-2) và sửa 11 lỗi: (1) mobile: cảnh ngay dưới thanh bước, bỏ cặp tab 'Cảnh 2D/Lượng chất'; Lượng chất là mục mở rộng 'Thay đổi lượng chất và xem kết quả' (luôn mở ở ≥900 px), còn MỘT cặp Xem 2D/3D; (2) mức 1 có nhãn xanh dịu 'Mức 1 · An toàn minh họa. Làm thật ở trường khi có giáo viên hướng dẫn.' (không phải dải cảnh báo; CHỮ CẦN research xác nhận khớp chính sách); (3) cảnh SVG của coder-2; (4) bỏ câu bị cắt, thay bằng 'chưa khớp với hiện tượng ở trên'; (5) giải nghĩa 'Chất giới hạn/Chất dư' ngay dưới nhãn, 'Mô phỏng gần đúng để học', '?3d=1' chỉ trong mục 'Vì sao?'; (6) nút bước/Về thư viện/In ≥44 px; (7) nút khóa/chưa chọn: viền nét đứt, chữ --text-2 (không dùng độ mờ); (8) mốc Trước/Trong/Sau dưới thanh thời gian; (9) lỗi thật: tay kéo thanh trượt thiếu top:50% nên đè nhãn: đã sửa; (10) 2D SVG đã theo theme; (11) tab 'Giáo viên' một dòng, nút Chiếu ≥44 px.
Ảnh: reports/stage-shots/ (r2-* DH10-005, r3-DH10-014-* trạng thái cuối). Đây là TỰ chấm + vòng độc lập của research; chưa phải người thật.

## Lô I3 · sửa theo vòng chấm độc lập 2 · 2026-12-17
Sửa: (1) lời mời 'Em hãy dự đoán trước ở bước 1' khi chưa dự đoán (thông báo khớp/chưa khớp chỉ hiện sau khi chọn; ảnh chụp đã tự chọn đáp án đầu, nên không phải lỗi logic; test steps.test.tsx còn yếu vì chỉ kiểm bước 1); (2) Lượng chất nằm ngay dưới cảnh, nhãn '▸ Bấm để đổi lượng chất và xem kết quả'; (3) thanh bước và tab một hàng cuộn ngang trên điện thoại; ẩn nút Trình chiếu ở ≤600 px; (4) nhãn mức 1 có dấu ✔; chữ theo bản đã duyệt; (5) 'Chất hết trước (chất giới hạn)', 'Chất còn thừa (chất dư)'; (+) dấu phẩy thập phân (I18nProvider vi-VN), một nút Bắt đầu/Tạm dừng đặc, thời gian có giây, bỏ mã nội bộ, bỏ dải CHỈ MÔ PHỎNG trùng ở bước Quan sát, đổi câu máy yếu.
Chưa làm: câu tự nhiên cho 'Zn còn dư 46%…' (chữ do lõi sinh), nút Hỏi đáp nổi che nội dung, tông màu riêng theo chủ đề Hải đồ, đo ô số 44px trên mobile, chụp bước 3-5 và Thư viện.
Ảnh: reports/stage-shots/ cho DH10-014 (mức 1), HH10-HAL-011 (mức 2), HH10-HAL-001 (mức 3).

## Lô I5 · vòng chấm độc lập 3 · 2026-12-17
Sửa: mã enum thô (SAFE_DEMO…) không còn trong chữ hiển thị (lõi amounts.ts + steps.tsx; test quét 110 thẻ); dải cảnh báo mức 2/3/4 khác nhau bằng biểu tượng (giám sát/khóa/cấm) + kiểu viền (liền/đôi/dày) + màu; mục Lượng chất bị khóa nói rõ '🔒 … chỉ xem mô phỏng nên không đổi được lượng chất'; nút Bắt đầu và thanh thời gian ngay dưới cảnh (Xem 2D/3D xuống dưới); 'Hiện tượng' chỉ hiện sau khi đã dự đoán; dải 5 bước có mờ dần mép phải; chip ghi chú pha bỏ (chú giải nay nằm trong SVG của coder-2, tránh lặp).
Chưa: tên bài 3 dòng ở 390, nền cảnh nâu tối, cá tính Hải đồ, câu kết quả tự nhiên ở lõi (research đã duyệt, làm sau), dữ liệu cảnh thiếu HAL-004/005, DH11-005/007/008.
Ảnh: reports/stage-shots/ (24 ảnh: mức 1 DH10-014, 2 HAL-011, 3 HAL-001, 4 HAL-005).

## Lô I6 · 2026-12-17
- Bỏ emoji khỏi giao diện (🔒, ✔ → icon SVG khoa/hoanthanh/mui có sẵn trong src/ui/icons.tsx; mũi tên chữ ← → ▸ không phải emoji nhưng ▸▾ đã thay bằng icon). Test quét `\p{Extended_Pictographic}` trên markup khung 5 bước + Stage của 110 thẻ; chưa quét các màn khác.
- Câu kết quả ở lõi (chỉ diễn đạt, số/logic không đổi, không golden nào phải sửa): '… còn dư 46%.' → '… còn thừa 46% so với ban đầu.'; 'X tan/phản ứng hết.' → 'X đã phản ứng hết.'; 'X hết: dung dịch mất màu của X.' → 'X đã hết nên dung dịch mất màu của X; phản ứng dừng.' Chưa dùng tên chất: dữ liệu không có bảng tên chất theo công thức (chỉ có nhãn thanh trượt kiểu 'Khối lượng kẽm (Zn)'); thêm tên cần bảng có nguồn (danh pháp IUPAC theo thẻ) và duyệt, không tự dịch.
- Dữ liệu cảnh thiếu (scenes.json), chỉ kiểm, không sửa dữ liệu:
| Thẻ | Hiện có | Thiếu | Sửa được? |
|---|---|---|---|
| HH10-HAL-004 | pha 0 có gc/ga (Cl2 vàng lục 0,85), tag 'Na: mềm…' | pha 1-2 không lặp gc (renderer phải giữ màu khí từ pha trước) | không phải thiếu dữ liệu: là quy ước 'giữ giá trị trước'; coder-2 xác nhận renderer |
| HH10-HAL-005 | pha 0 gc/ga; tag nổ/HCl | tương tự; không có khóa tên khí ngoài nhãn 'H₂ + Cl₂' | như trên; ảnh Stage hiện bình xanh vàng đúng |
| DH11-005 | màu 3 ống + tag màu/loại (base, acid yếu, trung tính) | không có giá trị pH trong hồ sơ nguồn | KHÔNG: không bịa pH; chú giải bằng tên màu là đúng với nguồn |
| DH11-007 | màu kết tủa từng ống | không có pH (không phải thẻ pH) | không cần |
| DH11-008 | tag 'Khí NH₃ thoát ra (mùi khai)' | tên khí đã có trong tag | đủ; SVG chỉ cần dùng tag |
Tên khí cụ thể: chỉ có trong chữ tag/nhãn hiện có; không có trường riêng; thêm trường 'khí' có nguồn cần hồ sơ gốc đối chiếu.

## Lô I9 · 2026-12-17
Tab Dụng cụ và bảng tên chất tải trễ (initial 774.369 → 747.017 B; mục tiêu ≤ 746 KB chưa đạt, hụt ~1 KB do các tính năng thêm trong cùng lô). Phiếu duyệt tên chất: scripts/names-sheet.cjs (gen/apply, không lưu tên cô; có test). D2: dòng 'Bước n/5: tên' + nút Bước trước/Bước tiếp (Bước tiếp khóa tới khi khóa dự đoán). Thư viện 390 px chụp đầu trang (MAX_H trong shots.cjs): không tràn ngang; chưa chấm độc lập.

## UI v3 · P0 (2026-12-18)
- Tailwind v4.3.5 + @tailwindcss/vite (MIT) tương thích Vite 8 / Node 22 / TS 7 (tsc 0 lỗi, build đạt). Chỉ nạp theme + utilities (KHÔNG preflight, source(none) + @source riêng cho src/ui/v3) nên màn cũ không đổi; tailwind.css chỉ được import từ trang mẫu tải trễ: CSS entry không chứa token Tailwind (grep 0), CSS trang mẫu 13,6 kB (gzip 3,4 kB) nằm riêng.
- JS: initial +0,5 KB (chỉ phần gọi lazy ?kit3); chunk trang mẫu 12,9 kB (gzip 4,3 kB) tải trễ.
- Token sáng/tối tự đặt (src/ui/v3/tokens.css). Tương phản đo bằng số (WCAG): chữ chính/phụ/accent trên cả 4 bề mặt (s0, s1, s2, sel) đều ≥ 4,5:1 ở cả hai theme; chữ trên nút chính 7,01:1 (sáng) và 9,23:1 (tối); màu nhóm chất và mức an toàn trên bề mặt thấp nhất 4,78–6,14:1 (sáng), 7,06–8,13:1 (tối).
- Thành phần: Button (chính/phụ/kính/ghost; disabled nét đứt + chữ), IconButton 44 px, Chip (có dấu chọn), SegmentedTabs (tấm trượt), StatusTag, LevelTag (mức 1–4: biểu tượng + kiểu viền + màu), MetricBar (role=meter), SliderRow (nhãn, ô số, đơn vị, thanh), Sheet (ngăn kéo đáy/hộp giữa, React Aria Modal), phản hồi chạm tự viết (tắt khi prefers-reduced-motion). 8 test mới.
- Đo thật: quét DOM trang mẫu 390/1280: 0 chữ < 4,5:1 (một báo giả "Kính nhẹ 1,88" do bộ đo đọc nhầm màu oklab; chữ ink trên bề mặt trong suốt 70% thực tế > 12:1); mở ngăn kéo ở theme tối: nền rgb(28,36,46), chữ rgb(233,237,243). Không tràn ngang ở 390/768/1280. Ảnh: reports/v3-shots/ (?kit3 sáng/tối cạnh nhau).
- Lỗi tự gặp: (1) TabList của React Aria rỗng khi có phần tử lạ làm con (tấm trượt phải nằm ngoài TabList); (2) px-0 thua px-4 do thứ tự CSS của Tailwind nên biểu tượng co còn 10 px (tách padding khỏi lớp nền). Cả hai thấy được nhờ ảnh/đo thật.
- NOTICE-design.md: ghi nguồn từng tệp (ý tưởng bề mặt, phản hồi chạm, tab trượt; không dán mã/giá trị).

## UI v3 · P1 lô 1 (2026-12-18)
- (A) Token v3 lên :root + data-theme đặt sớm trong index.html (không nháy); Tailwind nạp từ main.tsx; box-sizing/reset chỉ trong phạm vi .v3 / .v3-native (không preflight); màn cũ bọc `.shell.legacy-pane` cho tới P2. Sửa 2 lỗi nhỏ của P0: tấm trượt tab đo trùng tab chọn (lệch 0 px ở 390/1280 sáng/tối; dùng ResizeObserver); SliderRow hiển thị/nhận dấu phẩy ('0,3'), chấp nhận cả dấu chấm khi gõ.
- (B) Khung AppV3 (src/ui/v3/app.tsx, mặc định; ?ui=old giữ khung cũ để đối chiếu): thanh trên, ≥900 px thanh bên đủ 7 mục, điện thoại thanh dưới 4 mục chính + 'Thêm' (Dụng cụ, Bài tính, Giáo viên, Trình chiếu trong ngăn kéo); công tắc sáng/tối là IconButton (nhãn đọc được).
- (D) Lộ trình (src/ui/v3/path-tab.tsx): theo lớp 10/11/12, chương → bài → thẻ theo dữ liệu (sort/tree có sẵn), 'n trên N đã khám phá' từ tiến độ cục bộ, nút chính 'Bắt đầu/Tiếp tục: <tên thẻ chưa làm đầu tiên>', nút phụ 'Chọn thí nghiệm'. KHÔNG khóa thẻ nào (ghi trên màn: 'Em được mở bất kì…'); thẻ mức >=2 có LevelTag, dải cảnh báo vẫn ở khi mở. Không có kịch bản/câu hỏi dẫn mới.
- Đo: 0 nút/ô <44 px; 0 chữ <4,5:1; không tràn ngang; thanh dưới cố định đáy (top 787 + cao 57 = 844 ở 390x844); flow-check/offline-check cập nhật (Lộ trình là màn vào, chuyển sang Thư viện, công tắc mới) chạy sạch. JS entry 751,4 → 771,4 kB (AppV3 + React Aria Tabs/Modal/Slider); CSS entry 30,3 → 46,3 kB (gzip 9,75): chấp nhận được vì dưới ngưỡng JS 1,1 MB, cần theo dõi ở lô sau.

## UI v3 · P1 lô 2 (2026-12-18): Thư viện v3 + sửa theo research
- Lộ trình: nút chính ưu tiên thẻ MỨC 1 chưa làm đầu tiên của lớp (hết thì thẻ chưa làm đầu tiên); LevelTag cạnh nút nếu mức ≥2; danh sách bên dưới giữ thứ tự chương–bài (test). Thanh bên: ĐO ở scrollY 900: top 57, cao 843 (= cao màn hình − 57): dính khi cuộn; ảnh toàn trang chỉ cắt ở đáy màn hình đầu. Hàng thẻ Lộ trình/Thư viện chừa 4rem bên phải ở điện thoại để nút Hỏi đáp nổi không che chữ.
- Thư viện v3 (src/ui/v3/library.tsx): tìm kiếm, chip nhóm Acid/Base/…, chip 'Mức 1', lọc thêm (lớp, mức, loại, chương, bài), mỗi thẻ MỘT lần (nhóm chính + 'Cũng thuộc'), thẻ là nút bấm có LevelTag + StatusTag, 1 cột (điện thoại) / 2–3 cột (rộng), không còn nút chính lặp mỗi thẻ (một nút chính mỗi màn). Đo: 0 điều khiển <44 px; 0 chữ <4,5:1; không tràn ngang; 110/110 thẻ (flow-check).

## UI v3 · P1 lô 3 (2026-12-18): Quan sát + Lượng chất + tối
- Gộp integration/ui-v2 (d24181f) trước khi dựng; bỏ cờ 'đang dựng cảnh' (Suspense = spinner 28 px); sân khấu truyền size ĐO THẬT (ResizeObserver) cho cảnh.
- Sân khấu v3 (v3/stage.tsx): ≥1024 px lưới [sân khấu | cột 22rem]; sân khấu bo 24 px; HUD kính nhẹ góc trên trái (lượng đang chọn, số do lõi); cụm nút pill ở đáy (Bắt đầu/Tạm dừng, Làm lại, 2D|3D; 3D khóa = aria-disabled + biểu tượng khóa + lý do); thanh thời gian + Trước/Trong/Sau một hàng dưới sân khấu; cột phải: Hiện tượng → Lượng chất. Điện thoại: sân khấu dính trên, thẻ cuộn dưới; Trước/Tiếp dính đáy (StepNav), 1 nút đặc.
- Lượng chất v3: SliderRow (nhãn một dòng, ô số căn phải dấu phẩy + đơn vị, vạch min/max, chấm mặc định), thẻ chỉ số kết quả, 'Đặt lại' ở tiêu đề, hai câu chú thích gộp một dòng. File CSS cũ của sân khấu/lượng chất đã xóa.
- Lỗi tối gốc rễ: luật `:root, .v3 {token sáng}` đặt lại token ngay trên phần tử .v3 nên đè token tối thừa kế từ :root; sửa thành `.v3[data-theme='light']`. Quét tương phản DOM tối 390/1280 cho cả 7 màn + Quan sát: 0 chữ <4,5:1.
- Đo (1280): sân khấu cao 653 px (≥480); 390: 402 px (≈48% màn). Nút Hỏi đáp nâng khỏi thanh Trước/Tiếp (desktop) / lên góc trên (điện thoại).

## UI v3 · P1 lô 4 (2026-12-18): sửa theo ảnh + Thư viện
- Hỏi đáp (màn ≥900 px): nút ở góc dưới TRÁI trong thanh bên, hộp mở lên trên; đo 0 ô/nút bị đè ở 1280 (trước: đè hàng 'Khối lượng kẽm'). Điện thoại: góc trên phải, không đè nội dung.
- Sân khấu: cao clamp(360px, 100dvh−380px, 560px) ở ≥1024; sc2box co theo khung. Đo 1280×900: sân khấu 396→916, nhãn dưới 850–866, nút pill 898–901 (trong khung). 1280×720: sân khấu 396→756, nhãn 763 (lệch 7 px, bị cắt), pill 741: ở 720 px phải cuộn ~40 px một lần mới thấy hết; chưa đạt 'không cuộn'. Tiêu đề + dải an toàn + stepper đã nén (tiêu đề 22 px, 'Lớp · bài · Bước n/5' một dòng, bỏ thanh chấm ở ≥900).
- Thanh Trước/Tiếp nằm cuối luồng (không phủ ô cuối trang); ảnh chụp toàn trang hiển thị nó giữa trang do cách chụp (sticky tại đáy khung nhìn).
- Thư viện: hàng lọc một hàng (ô tìm + chip Mức 1), 'Lọc thêm' gộp lớp/mức/loại/chương/bài; một dòng chú thích chung '† nhóm chờ giáo viên duyệt', dấu † nhỏ trên thẻ thay cho dòng lặp.

## UI v3 · P1 lô 5 (2026-12-18): nén đầu trang Quan sát cho 1280x720
- 'Về lộ trình' vào hàng tiêu đề; dải an toàn mức 1 một dòng, trải hai cột (≥1024), cao 48 px (mức 2-4 giữ dải đầy đủ); main pt 12 px ở ≥900.
- Gốc rễ cảnh bị cắt: scene2d.css (không layer) đè tiện ích Tailwind (có layer) → dùng `!` cho display/height của .sc2box/svg; .sc2box absolute inset-0 trong ô cảnh.
- Đo (DH10-005): 1280x720 sân khấu 342→652, hình 342–555, nhãn 555–590, pill kết thúc 637, thanh Trước/Tiếp bắt đầu 659 → toàn bộ trong khung nhìn, không cuộn. 1280x900: sân khấu 342→832, pill 817, nav 839. 390x844: sân khấu 431→810 (sticky), pill 795 vì tiêu đề+dải an toàn chiếm ~370 px phía trên; lúc chưa cuộn pill nằm dưới thanh Trước/Tiếp, cuộn ~60 px là thấy (sân khấu dính trên cùng khi cuộn). Chưa đạt 'không cuộn' trên điện thoại.

## UI v3 · P1 lô 6 (2026-12-18): HUD điện thoại + dải an toàn mức 2-4 gọn
- Gộp integration/ui-v2 (85710e1). HUD: ≥640 px vẫn thẻ nổi góc trên trái; <640 px thành hàng chip ngang NẰM DƯỚI hình (không đè vật), mỗi cặp nhãn+số+đơn vị white-space:nowrap. Ô cảnh điện thoại cao clamp(200px,28dvh,300px); sân khấu = ô cảnh + chip + pill.
- Dải an toàn mức 2-4 ở ≥1024 trong Quan sát: tiêu đề + một câu, 48-56 px (mức 3 viền đôi 4 px). Đầu trang điện thoại: nút 'Về lộ trình' xếp trên tiêu đề (tiêu đề 18 px).
- Đo 1280x720 (hàng pill kết thúc / thanh Trước-Tiếp bắt đầu 659): DH10-005 mức 1: 637; DH11-001: 640; HH10-HAL-004 mức 3: 644 → thấy trọn không cuộn. 390x844 DH10-005: sân khấu 403→797, pill 782 (dưới thanh Trước/Tiếp 727, cuộn ~60 px), tràn ngang 0. Tương phản DOM 390/1280 sáng/tối: 0 lỗi.

## UI v3 · P1 lô 7 (2026-12-19): hộp cảnh lớn kiểu Astra ở ≥1200 px
- ≥1200 px: sân khấu = MỘT hộp cảnh cao clamp(320px, 100dvh−354px, 640px), bấm (Bắt đầu / Làm lại / 2D|3D) thành cột kính nhẹ ở mép phải sân khấu, cảnh chừa 7,5 rem bên phải nên hình không nằm dưới nút; HUD chip góc trên trái; thanh thời gian chuyển sang cột phải (thẻ 'Thời gian'), Trước/Tiếp dính đáy cột phải (22 rem) nên không chiếm hàng dưới sân khấu. 1024–1199 px và điện thoại giữ bố cục lô 6.
- Lỗi thật tìm thấy: `.shell button {background}` (không layer) đè nút v3 trong khung cũ làm nút 'Bắt đầu' (primary) trắng suốt các lô trước, nay đặt `:where(:not(.v3-press))` nên nút chính đặc xanh; nút 2D/3D thêm bg-transparent (không preflight nên UA tô xám trong tối: 2,5:1).
- ĐO bằng scripts/measure-stage.cjs (110 thẻ, mỗi cỡ): hộp cảnh cao 366 px ở 1280x720 (trước 248), 546 px ở 1440x900, 236 px ở 390x844 (điện thoại, chưa đổi); hình cao tối thiểu 312 / 511 / 183 px; nhãn nằm trong khung 110/110 ở cả ba cỡ; tràn ngang 0/110. CSV: reports/v3-flow-shots/do-hop-canh-*.csv. Tương phản DOM 390/1280 sáng/tối: 0 lỗi.

## UI v3 · P1 lô 8 (2026-12-19): nền cảnh liền, hộp cảnh điện thoại 304 px, (E) 4 bước còn lại
- Cảnh ≥1200: nền sân khấu chạy hết bề rộng (trời + sàn tô bằng token cảnh), cột kính nổi bên trên; svg vẫn chừa 7,5 rem bên phải. Hộp cảnh điện thoại clamp(220px,36dvh,320px): đo 304 px ở 390x844 (110/110 thẻ, nhãn trong khung, không tràn).
- Padding cuối: main pb-28 (112 px) trên điện thoại, pb 24 px ≥900; Trước/Tiếp là phần tử CUỐI của luồng và dính đáy cột phải, nên lúc cuộn tới cuối không che ô nào.
- (E) src/ui/v3/step-bodies.tsx: Dự đoán (đáp án gần chủ đề, không chọn sẵn, MỘT nút chính 'Khóa dự đoán'), Giải thích, Kết nối (thẻ bo 24 px, phương trình nổi), Vận dụng (câu hỏi thẻ, tùy chọn là ô bấm ≥44 px, kết quả Đúng/Chưa đúng có biểu tượng, nút chính Kiểm tra/Hoàn thành). Xóa Explain/Connect/Apply/LibQ/biểu mẫu cũ trong steps.tsx. Khung bước: .exp rộng 48 rem; Trước/Tiếp nền đặc (quét tương phản chính xác).
- Đo: 0 lỗi tương phản 390/768/1280 sáng+tối ở bước 1,3,4,5; không tràn ngang; flow-check/offline-check chạy sạch (đáp án → khóa → Quan sát → Lượng chất → 5 tab).

## Đáp án nhiễu Dự đoán (2026-12-19)
- phenChoices cũ xếp tầng theo nhóm chất + lớp rồi lấy ngẫu nhiên; nhóm lớn (Muối 28, Hữu cơ 36) nên nhiễu lệch chủ đề: ĐO bằng src/core/distractors.test.ts (nhiễu 'lạ hoàn toàn' = khác chương + khác loại hiện tượng + không chung công thức): 54/110 thẻ có ≥1 nhiễu lạ.
- Mới: similarity() xếp theo cùng bài (+6) / cùng chương (+4) / cùng loại hiện tượng khí-kết tủa-màu-nhiệt-cháy-tan (+3 mỗi loại, tối đa 2) / chung công thức (+2) / cùng lớp, nhóm (+1), phạt công thức lạ không có trong thẻ (−3 mỗi công thức, tối đa 2); loại thẻ cùng chất phản ứng và hiện tượng trùng như cũ; hòa thì xáo theo hạt giống (ổn định). Kết quả: 4/110 thẻ còn nhiễu lạ (HH11-ROH-022, HH12-LK-010, DH11-016, DH12-011): chương quá ít thẻ gần chủ đề, cần thêm dữ liệu/ giáo viên; không bịa đáp án. phenOptions (golden) không đổi; 'Vận dụng' q2 dùng phenChoices như trước.

## Cột nút che mép phải cảnh (2026-12-19)
- Lỗi: svg chừa 7,5 rem nhưng cột nút (rộng 141 px + lề) bắt đầu ở x=708 trong khi svg kết thúc ở 741 → chồng 17 px ('ra' của sơ đồ lò POL bị che). Sửa: chừa 10,5 rem (svg & canvas), kích thước truyền cho cảnh = hộp − 168 px ở ≥1200. ĐO 1280x720 (HH12-POL-005, DH11-001, HH12-DP-008, DH10-005): svg 256→693, cột nút 708→849, chồng = false; hình cao 331 px.

## Nền bàn liền + HUD (2026-12-19)
- Nền sân khấu ≥1200: độ cao đường chân bàn ĐO từ chính SVG (rect fill var(--sc-bench)) → biến --bench-y (đo lại mỗi 250 ms tới 4 s và khi đổi cỡ); dải bàn tô token --sc-bench chạy hết bề rộng hộp ở đúng độ cao đó. Đo 6 thẻ (ống đơn, 2 ống, tủ hút, lò POL, điện phân, ống đôi) ở 1280x720: lệch 0 px (vạch bàn của nền = của SVG; trước đó ước 78% lệch 13 px ở tủ hút).
- HUD ≥1200: một hàng chip dưới đường chân bàn (vùng sàn trống), nhãn rút gọn (bỏ ngoặc, ít từ nhất mà vẫn khác nhau; nhãn đầy đủ ở title/thẻ Lượng chất), không chạm vành ống/dụng cụ (đo: HUD nằm dưới đường chân bàn, trên dải nhãn). 640–1199 px: thẻ góc trên trái như cũ; <640: chip dưới hình.

## P2 · 5 tab còn lại chuyển sang v3 (2026-12-19)
- Luyện tập, Bài tính (QuestionView 11 dạng câu hỏi), Tiến độ, Giáo viên, Dụng cụ: bỏ `.shell.legacy-pane`, dùng lớp Tailwind + Button v3 (src/ui/v3/classes.ts chia sẻ CARD/OPT/FIELD/PAGE); tùy chọn là ô bấm ≥44 px, kết quả Đúng/Chưa đúng kèm biểu tượng, một nút chính mỗi vùng; xóa apparatus-tab.css. tailwind.css thêm @source cho 4 tệp này. Chỉ còn Steps (khung 5 bước) dùng .exp CSS cũ trong legacy-pane (đã vá tối).
- Đo: quét tương phản DOM 390/768/1280 sáng+tối trên 5 tab: 0 lỗi; không tràn ngang. Test cập nhật (apparatus: data-card). 
- Mép phải cảnh: mask-image 28 px làm mờ vết nối svg/nền phẳng (≥1200).

## P2 · lô 2 (2026-12-19): Steps v3, xóa khung cũ, a11y, SW, hiệu năng
- Steps: tiêu đề/meta/thanh bước (SegmentedTabs, bước chưa mở bị khóa; điện thoại dùng thanh chấm)/dải an toàn/Worksheet trên v3; XÓA Shell, ?ui=old, LibraryTab + library.css, kit/showcase, ThemeSwitch, steps.css, .legacy-pane. Còn giữ: tokens.css/shell.css/kit.css/controls.css (cảnh 2D dùng --scene-* của tokens cũ, hỏi đáp, bàn 3D cũ, SafetyBanner) — chưa thể xóa token cũ mà không đổi cảnh/hỏi đáp/bàn 3D; sẽ gộp dần.
- In phiếu học tập: print.css + scripts/print-check.cjs (giả lập media print: chỉ còn .worksheet, 554 ký tự, 0 phần tử khác hiện; màn hình thì ẩn) đạt.
- Chữ: Be Vietnam Pro chỉ có 600/700 nên chữ thường (400) rơi về 600 (nhìn như đậm): nay chữ thường Noto Sans 400, Be Vietnam Pro chỉ cho tiêu đề/nhãn/nút. NativeSelect (viền, mũi tên, ≥44 px) cho mọi select; PAGE có pt-3/pt-6.
- A11y (scripts/a11y-check.cjs, DOM thật, không cài axe; axe-core ≈0,5 MB devDependency nếu muốn, chưa cài): 7 màn + 2 thẻ × 5 bước × sáng/tối: tên truy cập đủ, không id trùng, không tabindex>0, đúng 1 h1, không nhảy cấp tiêu đề, landmark có nhãn; vòng focus khi Tab: 35 điểm dừng, 0 thiếu (≥2 px, ≥3:1) sáng+tối; skip-link 'Bỏ qua tới nội dung chính' hiện khi focus và Enter đưa focus vào vùng nội dung. Phát hiện+sửa: skip-link nền accent làm vòng focus 1,1–1,4:1. Chế độ trình chiếu nay thật sự áp dụng (chữ 125%, ẩn hỏi đáp); trước đó AppV3 chỉ đổi nhãn nút.
- SW cập nhật lần 2 (scripts/sw-update-check.cjs): phục vụ bản A rồi B cùng cổng: còn đúng 1 cache (của B), SW chạy là B, tắt mạng tải lại vẫn chạy B, trang dùng entry B: đạt.
- Hiệu năng (scripts/perf-check.cjs, 3 lần, trung vị, 390x844, cache lạnh, Chromium headless trên máy dev): không giới hạn FCP/LCP 256 ms; CPU 4x + 4G chậm (1,6 Mb/s, 150 ms) FCP/LCP ≈1,96 s, load ≈1,67 s; CPU 6x + 3G nhanh (0,75 Mb/s, 300 ms) FCP/LCP ≈3,7 s. Mở thẻ → cảnh Quan sát 0,18 / 0,33 / 0,47 s. Không phải điện thoại thật; số KB tải đo theo thời điểm (chunk tải trễ) nên chỉ tham khảo. JS đầu 788,8 → 763,0 KB sau khi xóa khung cũ.

## Chip phương trình trên sân khấu (2026-12-19)
`src/ui/v3/equation-chip.tsx`: góc trên trái sân khấu hiện phương trình ĐẦU TIÊN của thẻ mà `parseEq`+`check` của lõi xác nhận cân bằng nguyên tử và điện tích (render bằng `eqHtml`: chỉ số dưới, điện tích, điều kiện trên mũi tên); thẻ không có thì không render. Không tự tạo phương trình. HUD nhường chỗ (top-12 ở 640–1199 px; ≥1200 vẫn dải pill dưới đường bàn). Số trên HUD vẫn chỉ lấy từ `computeWith`/AmountVisual (không đổi). Test: mỗi thẻ có chip khi và chỉ khi `equationOf` trả giá trị (>60 thẻ có).

## Cảnh cận cảnh (2026-12-19)
Hợp đồng với Scene2D (additive): svg của cảnh khai báo `data-closeup` và/hoặc biến `--cb1`/`--cb2` (nền gradient trên→dưới; thiếu thì dùng `--sc-bg`). Khi đó stage đặt `--stage-bg` = gradient đó cho TOÀN hộp (≥1200 px), không đo đường bàn và không có sàn nâu riêng; HUD nằm ngay trên dải nhãn `.sc2cap` (đỉnh dải − 34 px) nếu cảnh có, không thì sát đáy hộp. Cảnh không khai báo thì giữ nguyên cơ chế đo `--bench-y` (104 thẻ cũ không đổi). Kiểm bằng cách gắn thuộc tính vào svg DH10-014 lúc chạy (ảnh reports/v3-flow-shots/closeup-sim-1280.jpg). Chip phương trình: thêm text-ellipsis + title (toàn văn).

## Kiểm HUD với 6 cảnh cận cảnh thật (65c554d + 38371e3)
1280x720 sáng+tối trên DH10-001, DH11-006, DH11-007, DH12-011, HH10-HAL-005, HH12-POL-005 (ảnh `cu-*`): cả 6 đều `svg[data-closeup]` và có `.sc2cap`. Chỉ DH12-011 có HUD (các thẻ kia không có lượng chất chỉnh được): HUD y=297–320 px, đỉnh `.sc2cap` y=325 → cách 5 px, 0 chữ SVG/nhãn bị HUD chồng (đo bằng getBoundingClientRect). 390 px: chip phương trình đè lên vôn kế/cầu muối của DH12-011 → ở <640 px chip chuyển ra NGOÀI, nằm trên khung cảnh (không đè cảnh); ≥640 giữ nổi góc trái. Còn lại: HH10-HAL-005 ở 1280 chip chạm nhẹ (không che) nhãn "Tủ hút – giáo viên thực hiện" (sát mép dưới chip) — cảnh của coder-2 có thể hạ nhãn ~8 px.

## Di động 390x720 + quét 110 thẻ (2026-12-19)
- Sửa: StepNav (Trước/Tiếp) chỉ dính đáy từ ≥900 px; điện thoại nằm cuối luồng (nó đè dải nhãn .sc2cap và thanh dưới). Hộp cảnh di động clamp(190px,27dvh,320px) (trước 36dvh). measure-stage.cjs thêm 3 cột (đỉnh hộp, đáy dải nhãn, dải nhãn bị thanh điều hướng dưới che).
- 390x720, 110 thẻ: dải nhãn bị che 110/110 → 0/110; hộp cao 194 px (hình ≥134 px); tràn ngang 0; nhãn ngoài khung 0. 390x844: 0 bị che (kiểm trước khi giảm 27dvh: hộp 253 px).
- scripts/contrast-all.cjs (+ contrast-probe.js): 110 thẻ × (390x720, 1280x720) × sáng/tối = 440 lượt, bước Quan sát: 24 lượt có cảnh báo, TẤT CẢ là ký tự "●" làm chấm chú thích màu (không phải chữ; nhãn chữ đi kèm) ở 6 thẻ: HH11-CBHH-001, HH11-NS-011, HH12-LK-016, HH12-POL-005, HH12-POL-006, HH12-POL-007 (1,06–4,12:1). Chữ: 0 lỗi. Probe từng báo giả 1,64:1 vì không đọc `color(srgb …)`; đã sửa.

## Nền cận cảnh theo theme + dải an toàn cố định (2026-12-19)
- Lỗi: stage chép giá trị đã phân giải của --cb1/--cb2 vào `--stage-bg` (đo một lần trong 4 s đầu) → đổi sáng/tối sau đó giữ gradient cũ (vùng phải navy tối ở theme sáng). Sửa: bỏ bản chép; nền hộp là CSS thuần `.sc2box:has(>svg[data-closeup])` dùng `var(--cb1)`/`var(--cb2)` ngay trên chính hộp, tự đổi theo theme. JS chỉ còn đặt vị trí HUD.
- Dải an toàn: một vị trí ở MỌI bước = ngay dưới thanh 5 bước (bước Quan sát vẫn do ExperimentStage vẽ đúng chỗ đó); quy tắc thu gọn `.exp .kit-safety` áp mọi bước (trước chỉ `.xobserve`) nên cùng cao.
- scripts/safety-pos-check.cjs: 3 thẻ (mức 1, 2, 4) × 5 bước × (1280, 390): y/cao/rộng bằng nhau ở 5 bước (1280: y=276, cao 48/52/56, rộng 977; 390: y=246/246/224, cao 112/144/126, rộng 342); nền hộp khớp gradient cảnh ở 1280x720 và 1440x900, sáng→sáng/tối, tối→tối/sáng (8/8). Ảnh closeup-light-1440.jpg, closeup-dark-1440.jpg.

## Giảm hiệu ứng + lời khuyên mạng/máy + vùng 'Đang xảy ra' (2026-12-19)
- `src/ui/v3/fx.tsx`: FxProvider (mức Fx 0 thấp/1 vừa/2 cao; lưu `cq-fx` trong localStorage; mặc định mức 0 nếu prefers-reduced-motion, không ghi localStorage cho tới khi người dùng chọn tay), FxToggle (Chip aria-pressed, thanh trên ≥900 px, menu "Thêm" ở điện thoại; bật = mức 0, tắt = mức 2), FxAdvice (thanh nhỏ KHÔNG chặn dưới thanh trên: "Mạng/máy đang chậm: bật Giảm hiệu ứng?" + Bật / Để sau; chỉ khi navigator.connection.effectiveType ≤ 3g, saveData, deviceMemory ≤ 2 hoặc canUse3D thất bại; không hiện nếu đã chọn tay; "Để sau" nhớ trong phiên (sessionStorage); không đổi gì tự động; không gửi dữ liệu). UI chỉ có bật/tắt; mức 1 có trong kiểu + data-fx nhưng chưa có công tắc.
- Cho coder-2: `data-fx="0|1|2"` trên `<html>` và trên `.xobserve` (stage); `reducedMotion` của Scene = prefers-reduced-motion HOẶC mức 0. Đọc `[data-fx]` bằng CSS (`.xobserve[data-fx='0'] …`) hoặc closest('[data-fx]') để giảm số hạt/bọt/bóng/blur.
- Hợp đồng thêm (additive) `SceneProps.onPhaseText?: (text) => void`: cảnh gọi mỗi khi chú thích giai đoạn đổi; stage debounce 700 ms rồi hiện `<p aria-live="polite">Đang xảy ra: …</p>` ở cột phải ngay dưới "Hiện tượng" (ẩn khi chưa có chữ). Chưa có cảnh nào gọi (đợi coder-2).
- Kiểm: fx.test.ts (2 test: mặc định/prefers-reduced/ưu tiên lựa chọn tay/lỗi storage; slowEnv 7 trường hợp); scripts/fx-check.cjs (CDP, giả lập navigator.connection + prefers-reduced-motion): 10/10 (4g: mức 2, không lời khuyên; bấm công tắc → data-fx=0, lưu, nhớ khi tải lại; reduced-motion → 0 không ghi; 3g → có lời khuyên, KHÔNG tự đổi; Để sau → ẩn, nhớ trong phiên; saveData → có; Bật → mức 0 + lưu; đã chọn tay thì không nhắc dù mạng chậm). Vùng 'Đang xảy ra' chưa kiểm được với cảnh thật.

## HUD không cắt chữ (2026-12-19)
Lỗi: ≥1200 px HUD là hàng flex-nowrap + overflow-hidden (cắt 'Thể t…'), 640–1199 px nhãn `truncate`, chữ 12 px. Sửa: HUD xếp nhiều hàng (flex-wrap), bỏ overflow-hidden/truncate, chữ ≥14 px (0,875 rem) ở mọi cỡ; cảnh cận cảnh: HUD neo theo đỉnh dải nhãn và mọc LÊN (translateY −100%) nên 2 hàng không đè nhãn.
scripts/hud-scan.cjs (chữ bị cắt: scrollWidth>clientWidth, ellipsis, ra ngoài hộp, đè .sc2cap, đè cụm nút, chữ <14 px): 110 thẻ × 3 cỡ: 18 thẻ có HUD ở mỗi cỡ; lượt quét đầu (đã có flex-wrap nhưng chữ còn 12 px): 18/18 thẻ có HUD lỗi ở 1280 và 1440, toàn bộ do chữ 12 px, không có lỗi cắt chữ/tràn nào khác; KHÔNG đo bản trước khi sửa wrap (ca cắt 'Thể t…' chỉ thấy qua ảnh của research), sau sửa 0/18 ở cả 3 cỡ (1280x720, 1440x900, 390x844); số thẻ xếp nhiều hàng: 2 / 1 / 11. Ảnh hud-DH12-020-1280.jpg.

## Canvas 3D cùng khung với 2D (19/12)
Lỗi: ở 3D canvas chỉ rộng ~421 px trong hộp 605 px (1280) và ở 1000 px đè 1600 px² lên cột nút. Sửa: wrapper canvas (`.sc3box`, thêm 1 class ở `src/scene/3d/engine.tsx`) cùng `absolute inset-0` như `.sc2box`, rộng `100%−10,5rem` ở ≥1200; bỏ luật `max-w` canvas cũ (trừ hai lần).
Đo `getBoundingClientRect` (thẻ DH10-014, `?3d=1`, swiftshader), rộng 2D svg = rộng canvas 3D, trước → sau: 1280: 437 = 421 → 437; 1000: 697 = 681 → 697; 390: 342 = 326 → 342. Giao canvas/cột nút: 1280 0→0; 1000 1600→0; 390 0→0. Hộp giống hệt giữa 2D/3D ở cả ba cỡ. Canvas cao bằng cả hộp (2D svg thấp hơn một dải chú thích). Ảnh trước|sau, 2D|3D: `v3-flow-shots/mode-DH10-014-{1280,1000,390}.jpg`; script `scripts/mode-check.cjs`.

## Nút 3D không khóa (20/12)
`src/scene/capability.ts`: `canTry3D()` = có WebGL (kể cả phần mềm) hoặc `?3d=1` → nút 3D bấm được; chỉ khóa khi không có WebGL hoặc thẻ chưa có 3D. `canUse3D()` (mặc định) = `?3d=1` hoặc WebGL thật; ít nhân/RAM không còn chặn, chỉ vào `slowHint`. Lựa chọn 2D/3D nhớ ở localStorage `cq-3d`; lỗi WebGL → về 2D và nhớ 2D. Lý do ghi ra console một lần (`[3D] canUse3D=… lý do=…`). Dòng dưới cảnh: "Có thể chậm trên máy yếu." (khi đang 3D) hoặc "Máy này không có WebGL…" (khóa).
Chạy thật (Chromium headless, thẻ DH10-014, 1280): swiftshader, không `?3d=1`: console `canUse3D=false canTry3D=true lý do=WebGL chạy bằng phần mềm`, bấm 3D → canvas 437×415 hiện; `--disable-webgl`: `canTry3D=false lý do=không có WebGL`, 3D khóa kèm dòng giải thích. Ảnh: `v3-flow-shots/3d-click-ok-1280.jpg`, `3d-locked-nowebgl-1280.jpg`.

## 3D: chip phương trình / chip số liệu không đè vật (20/12)
Ở 3D canvas phủ cả hộp nên chip phương trình (trên trái) và hàng chip số liệu đè đỉnh ống. Sửa (`src/ui/v3/stage.tsx`): ở 3D canvas chừa dải bằng chiều cao đo thật của chip phương trình (trên, ≥640 px); chip số liệu ≥1200 nằm ở đáy hộp, dưới canvas (canvas co lại tương ứng), <1200 nằm trong luồng dưới hàng nút; hhộp 2D không đổi. Đo `getBoundingClientRect` (`scripts/chip3d-check.cjs`, swiftshader, 12 thẻ 3D × 1280/1000/390 = 36 lượt): giao chip∩canvas, chip số liệu∩canvas, nút∩canvas, tràn ngang: TRƯỚC 24/36 lỗi (12/12 thẻ lỗi ở 1280 và ở 1000, 0 ở 390), SAU 0/36. Đánh đổi: canvas cao trung bình ở 1280 từ 415 → 333 px. Thẻ đo: DH12-007, DH11-001, DH10-014, DH10-005, DH12-015, DH11-007, DH10-016, DH12-020, DH10-001, DH11-004, DH12-003, HH10-HAL-008. Ảnh: `v3-flow-shots/3d-chip-*-truoc-sau.jpg` (trái trước, phải sau).

## 3D: canvas cao bằng hộp 2D (20/12, vòng 2)
Vòng 1 làm canvas 3D thấp (TB 333/415 px ở 1280). Sửa: khung sân khấu cao thêm đúng bằng dải chip (chip phương trình trên, chip số liệu dưới ở ≥1200; `--r3-top/--r3-bot` đo thật), nên canvas giữ chiều cao của hộp 2D; câu "Có thể chậm trên máy yếu." ở ≥1200 chuyển vào cột nút (không chiếm hàng). Đo `scripts/chip3d-check.cjs`, 12 thẻ × 3 cỡ = 36 lượt: cao canvas 3D / cao hộp 2D cùng thẻ = 100% (min 100%, TB 100%) ở 1280, 1000, 390 (vd DH12-007: 446/446 ở 1280, 216 ở 1000); giao chip∩canvas = 0, nút∩canvas = 0, tràn ngang 0: 0/36 lỗi. Đánh đổi: khung 3D cao hơn khung 2D (≈ chip phương trình 45 px + hàng chip số liệu), nội dung dưới khung dịch xuống khi bấm 3D. Lần đầu có lỗi nút đè canvas (câu nhắc làm rộng cột nút) — đã sửa bằng `w-0 min-w-full`.

## 3D↔2D không làm nội dung nhảy (20/12, vòng 3)
Đo `scripts/shift-check.cjs` (12 thẻ × 3 cỡ; vị trí trang của dải an toàn, đỉnh khung, thanh thời gian, 'Hiện tượng', nút Trước/Tiếp; 3D − 2D, px): ≥1200 (1280×720) 0 px (khung 3D cao hơn nhưng cột phải độc lập, Trước/Tiếp vẫn trong màn hình); 1000×800 tối đa 28 px (hàng chip số liệu trong luồng); 390×844 tối đa 5 px. Trước khi sửa: 1000 px dịch 77–105 px; DH10-001 lệch 68–81 px ở mọi cỡ vì khối 'Đang xảy ra' chỉ có ở 2D. Sửa: ở <1200 px 2D giữ chỗ dải chip phương trình (hộp 2D cao bằng canvas 3D, dải chip ở trên) và hàng nhắc `h-8`; khối 'Đang xảy ra' được giữ chỗ khi sang 3D (3D chưa phát chú thích). Canvas 3D / hộp 2D = 100% (36/36 lượt, 0 lỗi). Ở 390 px Trước/Tiếp nằm dưới màn hình (nav tĩnh <900 px) ở cả 2D lẫn 3D — có từ trước, không do 3D.

## Nhãn 3D (coder-2) không đè chip/HUD/nút (20/12)
`scripts/chip3d-check.cjs` đo thêm `section.sc3cap p` và `p.sc3chip`: giao với nút, HUD, chip phương trình = 0 và nằm trong khung; `shift-check.cjs` đo dịch 2D→3D; `THEME=dark` cho chế độ tối. 12 thẻ × 3 cỡ × (sáng, tối) = 72 lượt: 0 lỗi; canvas/hộp 2D = 100%; dịch 2D→3D tối đa 0 px (1280), 28 px (1000), 5 px (390) cả sáng lẫn tối.

## Bỏ giữ chỗ 'Đang xảy ra' ở 3D (20/12)
3D đã phát phase text (coder-2, 1f56910), nên bỏ phần giữ chỗ chiều cao ở `stage.tsx`. Đo lại trên integration/ui-v2 = 3ac6f44 (12 thẻ × 3 cỡ × sáng/tối = 72 lượt mỗi script): chip3d-check 0 lỗi (nhãn/chip/nút/canvas không giao, nhãn trong khung, canvas/hộp 2D = 100%); shift-check tối đa 0 px (1280×720), 28 px (1000×800), 5 px (390×844) cả hai theme, kể cả DH10-001 (trước đó lệch 68–81 px). Hai script nay đo lại cả thẻ tối đa 3 lần khi swiftshader treo trang.

## Trước/Tiếp dính đáy trên điện thoại (20/12)
Trước: 390×844, Trước/Tiếp nằm dưới màn hình (nav tĩnh) 20/20 lượt đo. Sau: `StepNav` dính ngay trên thanh điều hướng dưới (`bottom-3.6rem`) khi màn cao ≥760 px: thấy được 20/20 (2D) và 12/12 (3D) lượt. Không che nút chính/thanh điều hướng dưới; khi mới mở (cuộn 0) thanh che nút Bắt đầu 1.542 px² (844) và che phần cảnh/nhãn/HUD ở 390×720 → nên ở màn thấp <760 px giữ nav tĩnh như cũ (Trước/Tiếp nằm dưới màn hình, nhưng không che nhãn). Cuộn 300 px: 0 che ở mọi trường hợp. Script `scripts/nav-check.cjs` (5 thẻ 2D, 3 thẻ 3D).

## Nút 'Đặt lại góc nhìn' và khóa csq (20/12)
Nút chữ (≥44 px, ngoài canvas, chỉ hiện ở 3D): ≥1200 trong cột nút (đúng rộng cột, không đổi cột), <1200 cùng hàng với câu nhắc (hàng 44 px, 2D giữ chỗ bằng h-11 nên không dịch). Tăng `viewReset` (SceneProps) 1 mỗi lần bấm. chip3d-check 15/15, shift-check tối đa 29 px (1000), 0 lần đo lại. Dữ liệu: `csq` + `csqReviewed:false` cho 40 thẻ mức ≥3 trong `scenes.json` (1 flash, 13 plume, 4 etch, 22 none theo đề xuất của coder-2), kiểu `Scene` thêm 2 trường tùy chọn ở `src/contract.ts`; test `src/data/csq.test.ts`; phiếu duyệt `scripts/csq-sheet.cjs gen` (cột trang_thai = chưa duyệt). Không có số lượng/điều kiện.

## Dải cảnh báo thẻ mức ≥3 ngoài canvas (20/12)
`warnTextFor(code)` (src/scene/3d/csq.ts) → dải vàng nhạt (#fff1c2, chữ #4a2800, 14 px, tối đa 2 dòng) vẽ ở đầu khung CÙNG khu chip phương trình (chip xuống dưới dải: `--r3-warn`), truyền `warnOutside` cho cảnh; khung 3D cao thêm đúng bằng dải (`--r3-top` đo thật), canvas = 100% hộp 2D. Dải chỉ hiện ở 3D; ở 2D <1200 px giữ chỗ (invisible) để không dịch. Đo trên bản bật tạm `L34_ENABLED=true` (không commit; 13 thẻ B chưa live): 17 thẻ × 1280/1000/390 × sáng/tối = 102 lượt: dải∩canvas = dải∩chip = dải∩nút = dải∩HUD = 0, dải nằm trong khung, chữ 14 px; 0 lỗi; canvas/hộp 2D = 100%; dải 2 dòng ở 1280 và 390, 1 dòng ở 1000. shift 2D→3D: tối đa 0 (1000), 6 px (390), 30 px (1280: nút Trước/Tiếp của 1 thẻ NS-013 do chữ 'Đang xảy ra' 2D/3D khác độ dài, không phải do dải).

## Đánh giá vòng 2: banner chậm, vừa 720 px (20/12)
`scripts/fit-check.cjs` (1280×720, bước Quan sát, cuộn 0, 110 thẻ 2D, không ?3d). Banner 'Mạng/máy đang chậm' (53 px, hàng riêng) → chip 'Máy chậm? Bật Giảm hiệu ứng' + 'Để sau' trong thanh trên (<900 px chỉ 'Máy chậm?'). Trước: đỉnh cảnh 336→389 (+53), dải nhãn dưới cùng 702–762 px (vượt 720 ở 3 thẻ mẫu DH12-011/019, HAL-008: 755/758/762). Sau: 110/110 thẻ có đáy dải nhãn ≤ 716 px (max 716), banner 0 px. Vì vậy chưa thu gọn header/an toàn/stepper (không cần, và tránh đụng quy tắc SafetyBlock). 'Hiện tượng' bắt đầu 16 px dưới đỉnh cảnh (phenTop − sceneTop) — ngang cảnh, không "quá thấp". 3D: canvas = rộng svg 2D (437 px ở 1280 vì cột nút 10,5 rem dành riêng, giống 2D), cao 100%. chip3d-check 12 thẻ × 3 cỡ: 0 lỗi (1 lần đo lại); shift tối đa 0/29/6 px.

## Biên an toàn 720 px (20/12)
Khung sân khấu ≥1200 px cao `clamp(320, 100dvh−380, 640)` (trước −354): đáy dải nhãn ở 1280×720, 110 thẻ 2D: trước max 716 px (lề 4) → sau max 690 px (lề 30), cả sáng và tối (110/110 mỗi theme, 0 thẻ vượt); cảnh thấp đi 26 px (366 → 340). 3D bản live (72 thẻ, 1280×720): đáy 798–812 px ở cả sáng lẫn tối (72/72 vượt 720) vì khung 3D cao thêm dải chip phương trình + chip số liệu (+46…+95 px) để canvas = 100% hộp 2D; sau khi hạ khung 26 px, 4 thẻ mẫu còn max 786 (vẫn vượt ~66 px). Muốn 3D vừa 720 px phải chịu canvas thấp hơn hộp 2D (đánh đổi với mục tiêu vật ≥ 60% khung).

## 3D vừa 720 px: chip phương trình + chip số liệu cùng một hàng (20/12)
≥1200 px ở 3D, chip phương trình nằm CÙNG hàng với chip số liệu dưới canvas (`data-r3row`, một dải thay vì hai); dải cảnh báo mức ≥3 giữ trên cùng và được TRỪ khỏi chiều cao khung (canvas thấp đi bằng dải, 4 thẻ mức ≥3 live: canvas/hộp 2D min 87%, TB 96%). Sửa lỗi: `warnTextFor` đổi chữ ký (nhận giá trị csq, không phải mã thẻ) nên mọi thẻ bị vẽ dải; nay dải chỉ ở thẻ mức ≥3. Đo 72 thẻ 3D × 1280×720, `fit-check.cjs` MODE=3d: TRƯỚC (b5cdd23) đáy 798–812 px, 72/72 vượt; SAU sáng/tối (72+72): đáy canvas max 691, đáy dải nhãn max 687, đáy nút Bắt đầu max 412 → 0 thẻ vượt 720. Đáy hàng chip số liệu+phương trình: max 771 px (cuộn ≤ 51 px), 19/72 thẻ vượt 720 (18 thẻ mức 1 có hàng 2 dòng: tối đa 771, ví dụ DH12-018, DH12-020; mức ≥2: ≤ 728, cuộn ≤ 8 px). chip3d 18 lượt (6 thẻ × 3 cỡ) 0 lỗi; shift tối đa 0/29/6 px.

## Hàng chip 3D một dòng (20/12)
Hàng chip (≥1200 px, 3D) rộng hết khung (trừ 1,5 rem; cột nút nằm nửa trên), chip số liệu cùng hàng với chip phương trình (`dl` thành `contents`), nhãn số liệu bỏ 'dung dịch' (vd 'Thể tích FeSO₄'); chip phương trình giữ nguyên chữ. 72 thẻ 3D × 1280×720 sáng + tối: đáy hàng chip max 740 px (trước 771) → cuộn ≤ 20 px (mục tiêu ≤ 40); DH12-018 và DH12-020: 771/740 → 740; canvas max 691, nhãn max 687; 16/72 thẻ có hàng chip dưới 720 (≤ 20 px). Đổi lại `dl` dùng `display: contents` (một số trình đọc màn hình có thể bỏ ngữ nghĩa danh sách).

## Vòng 3 (20/12): 640–1199 px, cây a11y, tab Giáo viên, thanh thời gian, Hỏi đáp
- **Sau đổi chip (12 thẻ × 3 cỡ):** chip3d 0/36 lỗi (1 đo lại), shift tối đa 0/29/6 px (2 đo lại), 3D 1280×720: canvas ≤691, nhãn ≤687, hàng chip ≤740.
- **640–1199 px** (`scripts/mid-check.cjs`: 800×600, 1024×768, 1100×720; 23 thẻ × 2D+3D = 138 lượt): lần đầu 81 lỗi: HUD 2D đè cảnh (9 thẻ × 3 cỡ, tới 11.377 px²) và nằm ngoài khung. Sửa: HUD ở <1200 px nằm trong luồng (như 3D). Sau sửa: 132/138 đạt; 6 lỗi còn lại đều là HH11-NS-010 (chip phương trình đè đỉnh hình 2D/3D 3.794 px², ở cả 3 cỡ) — thuộc cảnh (coder-2). Không tràn ngang, không nút đè cảnh/nút, không chữ bị cắt, Trước/Tiếp luôn trong DOM.
- **Cây accessibility** (`scripts/ax-check.cjs`, CDP `Accessibility.getFullAXTree`): ≥1200 px sau `display: contents` nhãn 'Số liệu hiện tại' VẪN còn (vai trò DescriptionList); dải cảnh báo có role=note; 'Đang xảy ra' nằm trong vùng aria-live polite; nút Xem 2D, Xem 3D, Đặt lại góc nhìn có tên; 0 nút/thanh trượt không tên. Chạy cả 'Giảm hiệu ứng' (FX=0) với 2 thẻ 3D: kết quả như nhau. Chưa thử trình đọc màn hình thật.
- **Tab Giáo viên:** thêm bảng 'Dữ liệu chưa được giáo viên duyệt' (`src/ui/v3/unreviewed.tsx`, tải trễ): nhóm chất 0/110 duyệt, tên chất 0/40, khoảng giá trị (18 thẻ) và hằng số (6) không có cờ, csq 0/40, kiểu kết tủa/bọt/hướng electron: không có cờ. 2 test.
- **Thanh thời gian (≥1200):** đặt ngay dưới 'Hiện tượng', trước 'Đang xảy ra' và 'Lượng chất'. Đáy nhãn Trước/Trong/Sau ở 1280×720: trước 690–715 px (số của research, tôi chưa đo trước), sau max 707 px (110 thẻ 2D và 72 thẻ 3D), chỉ DH12-001 > 700 (707).
- **Hỏi đáp (<900 px):** nút nổi không còn đè đầu trang; nằm trong menu 'Thêm' (mở khung bằng sự kiện). Nav dính: ở 390×844 DH12-007 cuộn 0 vẫn che nửa nút cảnh (1.153 px²), cuộn 300 px thì 0; DH10-004, DH11-001 0 che.

## Vòng 4 (20/12): nav dính, fx=0, HH11-NS-010, vòng lặp 110 thẻ
- **Nav Trước/Tiếp <900 px:** chỉ dính sau khi cuộn >120 px (trước đó tĩnh, cùng chỗ trong luồng nên không nhảy). `nav-check.cjs`, 20 thẻ × 390×844 + 390×720 × (cuộn 0, 300) = 80 lượt: nav ∩ nút/cảnh/nhãn/HUD/chip/nav chính = 0 ở 80/80 (trước: DH12-007 che 1.153 px² ở cuộn 0). Đổi lại ở cuộn 0 nav nằm dưới màn (40/80 lượt thấy nav = các lượt cuộn 300).
- **HH11-NS-010:** nguyên nhân là ở thẻ KHÔNG có 3D, <1200 px, 2D không chừa dải chip (chỉ chừa khi `can3d`) nên chip đè hình. Sửa: chừa dải cho mọi thẻ <1200 px. `mid-check` 4 thẻ × 3 cỡ × 2D/3D = 24 lượt: 0 lỗi (trước: 3.794–8.875 px²).
- **fx=0 và prefers-reduced-motion** (12 thẻ): chip3d-check 36/36 đạt cả hai chế độ; fit-check 1280×720: canvas ≤691, nhãn ≤687, hàng chip ≤740, nhãn thời gian ≤685 — giống mặc định.
- **Vòng lặp 110 thẻ** (`contrast-all.cjs`, nay cũng đo tràn ngang): 1280×720, 110 thẻ × sáng/tối = 220 lượt, 6 phút: 0 lỗi tương phản, 0 tràn ngang.
