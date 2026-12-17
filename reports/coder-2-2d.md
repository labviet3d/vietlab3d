# coder-2 — Scene2D mới (`src/scene/2d/`)
SHA `design/scenes-2d`: xem `git log` (lô 1 = 7c80312, lô 2 = 6e3b774, lô 3 = 42f8275, lô 4 = cuối). Không push. FPS: chưa đo.

## Đã làm
SVG theo `SceneComponent`, tham số hóa từ `scenes.json` cho cả 110 cảnh; trạng thái qua `phaseAt` (`src/scene/phase.ts`, dùng chung với 3D); hỗ trợ AmountVisual, reducedMotion. Màu theo `--scene-*` (dự phòng nếu chưa có). Nét ≥2,5 px, nhãn tự scale ≥17 px theo bề rộng thật, nhãn có nền. Đã xóa bộ vẽ kế thừa `scene2d-draw.ts`.
Kiểm: tsc sạch; 293 test đạt (test mới dựng 110 cảnh × 5 mức); build, size-guard đạt (tổng JS ≈1,75 MB, entry ≈723 kB; 2D nằm trong chunk `scene`).

## Nhóm cảnh → số cảnh → đã xem ảnh (lưới 110 cảnh ở `reports/coder-2-2d-shots/luoi-110-canh-*.jpg`, thấy đủ sau lần chụp cuối)
| Nhóm | Số | Ghi chú/lỗi còn lại |
|---|---|---|
| ống đơn | 34 | ổn; khí không màu chỉ có hạt chấm |
| nhiều ống | 19 | nhãn 3 cột sát nhau ở 390 px |
| cốc/bình cầu/jar | 15 | ổn |
| đèn cồn | 9 | đèn nhỏ; ngọn lửa chỉ ở giai đoạn đun |
| tủ hút | 18 | bọt/hơi bay chạm nhãn "Tủ hút" (chưa sửa) |
| reactor | 6 | chú giải đã sửa chồng chữ |
| điện phân/pin | 6 | ổn |
| burner | 3 | trạng thái cuối không lửa (đúng dữ liệu) |

## Trước/sau (main cũ canvas vs mới), 390 px và ~1100 px, sáng/tối: `truoc-sau-390.jpg`, `truoc-sau-1100.jpg` (4 thẻ). Bản cũ nhỏ, chữ ~8 px; bản mới vật lớn gấp ~2.
## Chấm khó tính (subagent độc lập, MÔ PHỎNG AI, không phải người dùng thật)
Vòng 1: 6 lỗi cao (nước nhạt chìm nền, Zn+CuSO4, rắn trắng, chữ bóng đèn 8 px, khí nhạt, chỉ dựa màu) → sửa 1–5. Vòng 2 (thấy 64/110 cảnh do ảnh bị cắt, sau đó chụp lại đủ): còn khí không màu chỉ là hạt chấm, nhãn 3 ống ~14 px, tủ hút đè bọt, chỉ dựa vào màu (DH11-001/003/004/005 — cần chú giải ở dữ liệu/UI), đèn cồn nhỏ. Chưa chạy vòng 3 sau các sửa cuối.
## Chưa làm
Chỉnh tay 20–30 cảnh mức 1; chữ nhãn 3 ống; bọt trong tủ hút; chú giải màu; kiểm trước/sau 1280 px thật (dùng 1100); `?3d=1` hiện dòng "Máy không hỗ trợ 3D" ở UI (coder-1).
