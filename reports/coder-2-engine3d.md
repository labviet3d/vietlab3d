# coder-2 · Thiết kế bộ máy 3D (bản nháp để duyệt) · 2026-12-17
Nhánh coder-2/engine3d (từ origin/integration/ui-v2). Đã có: `src/scene/contract.ts` (chỉ kiểu), `registry.ts`, cầu nối `scene3d-entry.tsx`, test sổ đăng ký + test ranh giới. Bộ máy v1 đã tách (mục 6).
## 1. Hợp đồng (tóm tắt, xem contract.ts)
`SceneProps = { itemId, state?: VisualState|AmountVisual, progress 0..1, size {width,height}, reducedMotion, onReady? }`; `SceneEntry = { has2D, has3D }`; `entryOf(code)` + `load3D()` (nạp trễ, `lazy(load3D)`). `state` không có → chạy theo kịch bản giai đoạn của scenes.json (hành vi hiện tại); có → các trường trùng tên ghi đè kịch bản. Ranh giới `src/scene` ↛ `src/ui` có test.
## 2. Cấu trúc đề xuất `src/scene/3d/` (chunk tải trễ duy nhất)
- `engine.tsx`: `Scene3D(props)` = Canvas + camera khớp khung theo `size` + nền `--scene-bg` + ánh sáng + bàn; đọc kịch bản (stateAt) và cấu hình, dựng các bình.
- `vessels.ts`: biên dạng + kích thước từng loại bình (tube, beaker; thêm flask/jar khi cần): lathe profile, đáy trong, bán kính.
- `effects/`: mỗi file một khóa trạng thái, thành phần nhỏ (liquid, solid, precipitate, bubbles, puffs, glow, layer, coat, lamp, clamp, hood). Hiện tất cả nằm trong một tệp scene3d.tsx ~390 dòng; tách ra là phần lớn công việc.
- `configs.ts`: ghi đè theo cảnh, mặc định rỗng (suy từ dữ liệu: có khóa `lamp` → đèn + kẹp; `scene.hood` → tủ hút; số bình/loại bình → khung camera).
- `index.ts`: export mặc định cho `load3D`.
## 3. Thêm cảnh mới ≤ 30 dòng
- Cảnh chỉ dùng khóa đã có: thêm mã vào `scene3d-list.ts` + test whitelist (1–2 dòng); cảnh đã tự dựng từ scenes.json.
- Cần tinh chỉnh: một mục trong `configs.ts`, ví dụ `'DH12-014': { camera: { fit: 'wide' }, rig: { clamp: false } }` (vài dòng).
- Cần khóa mới (vd nhiệt kế `tp`, khói `sm`): thêm một file `effects/<khóa>.tsx` ~40–60 dòng, dùng lại cho mọi cảnh có khóa đó (bảng đếm: tp mở khóa +4, sm +5, gz +7, l2 +4).
## 4. "Tổng quát hóa Bench" = các tệp nào
- `src/scene/index.tsx` (Lab): khung camera tự khớp theo chiều rộng/cao (dòng ~192–243), `glassProfile`, OrbitControls.
- `src/scene/tube-clamp.tsx` (HeatedTube) + `alcohol-lamp.tsx` + `playback.ts`: ống nâng lên khi hơ, ngọn lửa theo nhiệt độ, vị trí đèn.
- `src/scene/grains.ts`: hạt kim loại rơi từ miệng ống (đổ chất) — dùng lại cho "đổ chất/thả vật rắn" khi `progress` bắt đầu.
- Không đổi Bench hiện tại (Cu+HNO₃, kim loại+HCl); engine mới chỉ lấy các khối dựng sẵn. Hợp nhất Bench vào `ExperimentStage` là việc của labviet-design.
## 5. Rủi ro/Chưa kiểm
- `state` (lõi) chỉ ghi đè một số trường; cảnh nhiều ống dùng `AmountVisual.tubes`. Chưa có mapping chi tiết — cần research/coder-1 xác nhận trường nào ghi đè.
- Camera khớp khung theo `size` chưa viết; FPS 3D chưa đo; GPU/máy yếu thật chưa thử.
- Ngưỡng JS: engine nằm trong chunk tải trễ; gói đầu chỉ thêm contract + registry + danh sách mã (vài kB).
## 6. Tiến độ (commit tiếp theo của 0ab9079)
- Đã tách `scene3d.tsx` thành `src/scene/3d/`: `keys.ts` (khóa/vật rắn/bình hỗ trợ), `util.ts`, `vessels.ts` (SPEC), `theme.ts` (nền theo `--scene-bg`), `vessel.tsx` (một bình: lỏng, rắn, kết tủa, bọt, khí, lớp l2, đèn+kẹp, quầng), `rig.tsx` (tủ hút), `state.ts` (`phaseAt`: ghi đè kịch bản bằng VisualState/AmountVisual theo xác nhận của coder-1, có test), `engine.tsx` (Canvas, camera khớp khung theo `size`, reducedMotion=vòng lặp theo yêu cầu + đứng yên, `onReady` sau khung đầu, `onError` khi WebGL lỗi/mất ngữ cảnh), `index.tsx` (SceneComponent). Xóa scene3d.tsx và scene3d-entry.tsx. `registry.load3D` → `./3d`; `scene2d-view.tsx` dùng `lazy(load3D)` (sửa 3 dòng chỗ nối).
- 19 cảnh chạy trên bộ máy mới (chưa tách `effects/` riêng từng khóa — vẫn trong vessel.tsx ~250 dòng; sẽ tách khi thêm khóa mới). Xem ảnh 3 cảnh đại diện (DH11-011 một ống, DH11-007 ba ống, HH12-EST-002 cốc có khóa đèn): hình như trước, camera khớp khung nên cảnh hơi nhỏ hơn.
- `liquidFrac` chưa dùng; `consistency` (DH12-010) chưa có cảnh 3D.
- Giới hạn đã biết: cảnh cốc + đèn (EST-002) chưa vẽ đèn/kẹp (chỉ ống nghiệm có đèn); `scene2d-view` còn truyền `size` cố định 700×340 (giao diện mới nên truyền kích thước thật).
## 7. Lô 6 (cùng nhánh)
- Cốc + đèn: kiềng ba chân + lưới đỡ cốc, cốc nâng 0,45 khi hơ (HH12-EST-002). Khóa mới: `tp` nhiệt kế (`effects/thermometer.tsx`, nhãn vẽ bằng canvas 2D, không DOM/phông ngoài; thử drei Html trước nhưng nhãn không hiện ở bình 0), `sm/smc` khói (dùng chung hệ hạt với st/gz). +7 cảnh → **26 cảnh 3D**: DH10-009/010/011/013 (tp), DH11-010, DH11-012, HH11-NS-006 (sm). Tất cả mức 1–2 (dải an toàn theo mức; test từng cảnh xanh).
- Phát hiện: **41 cảnh nữa đã vẽ được bằng khóa hiện có** (tube/beaker, không khóa lạ); 33 là mức 1–2. Chưa thêm vì cần xem ảnh từng cảnh; mức 3–4 (8 cảnh) chưa thêm có chủ ý.
- Chưa tách `effects/` cho các khóa cũ; bột có viền tối trông như "bát đen" ở DH10-009/DH11-010.
## 8. Lô 7 (36 cảnh 3D tổng cộng → nay 36; trước đó 26)
- Sửa trước: bột bỏ viền tối (chỉ cục có viền); khói hạ độ cao + camera cảnh có đèn rộng hơn (khung 4,2, mục tiêu y 1,75) nên khói DH11-010/012 không còn sát mép.
- Bảng mã → mức → đã xem ảnh riêng (2 giai đoạn mỗi cảnh): lô 6 DH11-010 (2), DH11-012 (2), DH10-009 (1), DH10-010 (1), HH11-NS-006 (2) — xem lại sau sửa; lô 7 mức 1: DH10-015, DH11-018, DH12-018, DH11-004, DH11-005, DH12-002, DH12-008; mức 2: DH10-008, DH11-015, DH12-006 — đều đã xem.
- Lỗi hình lô 7: DH12-018 (nước vôi vẩn đục) rất nhạt; DH11-004/005 (ba ống chỉ thị) màu nhạt nhưng phân biệt được; DH12-006 bước "đun" không có đèn (kịch bản không có khóa lamp); bọt DH10-015 ống 1 ít.
- Chưa làm: 23 cảnh mức 1–2 còn lại và 8 cảnh mức 3–4.
