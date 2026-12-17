# coder-2 · Thiết kế bộ máy 3D (bản nháp để duyệt) · 2026-12-17
Nhánh coder-2/engine3d (từ origin/integration/ui-v2). Đã có: `src/scene/contract.ts` (chỉ kiểu), `registry.ts`, cầu nối `scene3d-entry.tsx`, test sổ đăng ký + test ranh giới. Chưa viết bộ máy mới.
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
