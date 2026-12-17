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
## Chấm khó tính — subagent độc lập, MÔ PHỎNG AI (không phải người dùng thật); cả 3 vòng do chính coder-2 chạy (ngữ cảnh mới, chỉ đưa ảnh + vai)
- Vòng 1: xem ảnh 390 px sáng/tối của 4 thẻ + lưới 5 tấm (thực tế chỉ ~64/110 cảnh do ảnh bị cắt). 6 lỗi cao → sửa 5 (nước nhạt, rắn trắng, khí nhạt, chữ bóng đèn, nhãn).
- Vòng 2: 5 thẻ sáng/tối + lưới (vẫn ~64/110, lưới lỗi). Sau đó tôi chụp lại đủ 110 cảnh và tự xem. Sửa: khối rắn/bột, nhãn có nền, chú giải reactor.
- Vòng 3: 6 thẻ tối 390 + lưới 8 tấm; người chấm ghép được ~95/110 cảnh, không thấy từ DH11-012 trở đi; không mở r4 và ảnh 1280. Lỗi còn lại (KHÔNG giấu):
  - cao: khí/dung dịch/rắn không màu vẫn khó nhận (HH10-HAL-003..006/008, HH11-NS-008/009, HC-016/018/020); chú giải reactor nhỏ (đã tăng cỡ sau vòng này, chưa chấm lại); chỉ dựa vào màu (DH11-004/005/007/008 — coder-1 đã thêm chú giải dưới hình, chưa trong khung); nhãn 3 ống ~13–15 px ở 390.
  - trung bình: tủ hút chiếm ~1/5 khung; hai bóng khí trắng không chú thích; kết tủa luôn là "gò xám" cho mọi chất; cảnh "sơ đồ" vẽ như thật.
  - thấp: giá đỡ đen tranh chú ý với chất; nhiều cảnh cùng khuôn.
Lưới có hàng cao thay đổi nên cắt ngang ô; vòng sau cần chụp từng ô.
## Lô 5–6 (sau vòng 3, đã gộp integration/ui-v2)
Không màu: vân chéo cho dung dịch, chấm cho rắn/kết tủa trắng, khung nét đứt + "khí không màu" cho khí; pH vẽ trong SVG (lấy từ state.phenomena); nhãn "minh họa" cho cảnh sơ đồ; pin/nhiệt kế chữ to. Ảnh trong stage thật: `stage-390-*.jpg`, `stage-1280-sang.jpg` (sáng 390 + 1280: DH12-018, DH10-010, DH11-005, DH12-002; tối 390: DH10-010, DH12-011, DH11-005, HH10-HAL-008 và DH10-013, DH12-007/008/020). Đã xem hết ảnh này. Vòng chấm 4 chưa chạy.
## Chưa làm
Chỉnh tay đủ 20–30 cảnh mức 1 (đã xem riêng DH10-005/014/015, DH11-004/018/019, DH12-015); kết tủa theo màu từng chất; hai bóng khí trắng; ảnh trước/sau 1280 thật (chỉ có "sau"); chấm vòng 4 không làm (quá 3 vòng theo brief).
