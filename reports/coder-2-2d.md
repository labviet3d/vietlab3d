# coder-2 — báo cáo cuối vai 2D (`src/scene/2d/`)
Nhánh `design/scenes-2d`, SHA cuối: xem dòng cuối. Không push. FPS: chưa đo.

## Đã làm
SVG theo `SceneComponent`, tham số hóa từ `scenes.json` (110 cảnh), trạng thái qua `phaseAt` (`src/scene/phase.ts`, dùng chung 3D), hỗ trợ AmountVisual, reducedMotion. Nét ≥2,5 px, nhãn tự scale theo bề rộng thật, khung hẹp cho 1–2 bình. Không màu: vân chéo (dung dịch), chấm (rắn/kết tủa trắng), khung nét đứt (khí), nhãn "đục/trong" (từ khóa `ta`), "khí không màu"; pH vẽ trong SVG từ `state.phenomena`. Đã xóa bộ vẽ kế thừa.

## Nhóm cảnh (số cảnh) → đã xem ảnh → lỗi còn lại
| Nhóm | Số | Đã xem | Lỗi còn lại |
|---|---|---|---|
| ống đơn | 34 | lưới đủ | HH10-HAL-004/005/008 gần trống (dữ liệu thiếu ga/gc); nhiều cảnh chỉ khác nhau nhờ nhãn |
| nhiều ống | 19 | lưới đủ + stage | chỉ dựa màu: DH11-001/003/005/007, DH12-007/020 |
| cốc/bình cầu/jar | 15 | lưới đủ | chất rắn xám giống nhau (không biết kim loại gì) |
| đèn cồn | 9 | lưới đủ | đèn nhỏ, lửa chỉ ở giai đoạn đun |
| tủ hút | 18 | lưới + 1 stage | khung đỏ vẫn nổi, chồng hơi/bóng ở HAL-006/008, NS-012/014 |
| reactor | 6 | lưới đủ | chú giải dài (POL-006…) đã co theo bề rộng, chưa chấm lại |
| điện phân/pin | 6 | lưới + stage (DH12-011) | "Nguồn" chữ nhỏ ở 390 px |
| burner | 3 | lưới | cuối kịch bản không lửa (đúng dữ liệu) |
Lưới 110 ô: subagent vòng 4 xem đủ 7 tấm; riêng tôi chỉ tự xem trọn vẹn các tấm đầu và giữa, chưa xem lại từng ô sau lô cuối. Stage thật: sáng 390 + 1280 cho DH12-018, DH10-010, DH11-005, DH12-002, DH11-018/019, DH12-015, DH10-015, DH11-004, HH10-HAL-008; tối 390 (đúng data-theme=dark) cho 11 thẻ: DH10-009/010/013, DH11-005, DH12-002/007/008/011/018/020, HH10-HAL-008.
Số thẻ chỉnh tay riêng (xem và sửa theo từng thẻ): ~14 (DH10-005/009/010/013/014/015, DH11-004/005/018/019, DH12-002/011/015/018). Cả 20–30 thẻ mức 1 theo yêu cầu: CHƯA đủ.

## Chấm khó tính — subagent do chính coder-2 chạy, ngữ cảnh mới; MÔ PHỎNG AI, không phải người dùng thật
V1 (~64/110 cảnh, lưới lỗi), V2 (~64/110), V3 (~95/110), V4 (110/110 lưới sáng + 12 ô tối ghép trong 3 ảnh, ảnh điện thoại nhỏ). Đã sửa lỗi cao qua các vòng (nước nhạt, rắn trắng, chữ bóng đèn/nhiệt kế, nhãn, pH, đục/trong). Lỗi V4 còn lại: HH10-HAL-002/004/005/008 không nhận ra chất; DH11-014, DH12-001/006/018 ống giống nhau; DH12-004 dải xám lạ; nhãn 3 ống lẹm ô (đã nới sau V4, chưa chấm lại); "minh họa" chồng nhãn Tủ hút (đã bỏ ở cảnh tủ hút); chỉ dựa màu (xem bảng); bọt trắng dùng cho cả khí lẫn kết tủa; chữ "Nguồn" nhỏ; theme tối: ống DH12 lòng trắng hồng nhạt chìm.
## CHƯA kiểm
FPS/hiệu năng; theme tối của đa số lưới (chỉ 12 thẻ); 1280 px thật chỉ ở 6 thẻ; không có trước/sau 1280; offline/SW với chunk 2D (đã đạt ở 3D, chưa chạy lại cho Scene2D); trình duyệt thật (chỉ headless Chromium); người dùng thật (chủ dự án sắp xếp); vòng chấm 5 sau các sửa cuối.

## Cập nhật lô 8–9 (vòng 5–6, subagent do coder-2 chạy, mô phỏng AI)
V5: 110 ô cuối + 110 ô giữa + 12 thẻ điện thoại. V6 (sau lô 9): 110 ô cuối, chỉ 48/110 ô giữa (mid0, mid2, mid3) + ~10 ô tối. Đã sửa: chữ SVG theo cỡ 17 px đo thật; chú giải reactor thành dòng nhãn; bọt rỗng/hạt đặc; khói là nét lượn; lớp phân tầng dày ≥30 đơn vị và đậm hơn; chất lỏng nhạt rõ ở theme tối; khung nét đứt cho khí; nhãn đục/trong, nhãn từng bình từ `tags`.
Lỗi V6 còn lại (CAO): ống chỉ có màu không nhãn (HH12-KLCT-013/014/015, DH10-008, DH11-016, DH12-008/022); ống nhìn như trống/chỉ có nước (DH11-009, DH12-001/006/018, DH11-006, DH11-014); lớp thứ hai HH12-EST-001/002, HH11-HC-020 mới đậm lên, chưa chấm lại. TRUNG BÌNH: khí tô phẳng dễ nhầm dung dịch (HH11-NS-003/004/007/009, HAL-001/002); NS-018 khối đen vòm; "vào"/"Nguồn" bị nét vẽ cắt; chấm khí điện cực nhỏ (DP-008/009, LK-010, DH12-012); ống bị cắt đỉnh ở trạng thái giữa (NLH-013, CAR-023, EST-001/002, DH10-001).
Giới hạn DỮ LIỆU (không vẽ bịa): các bình có trạng thái cuối trùng nhau — DH10-002, DH11-001; các ống đơn chỉ khác nhau nhờ nhãn — DH11-009, DH12-001/006/018, HC-018, KLCT-014, DH10-007, DH10-016/003 (cần giáo viên/coder-1 bổ sung dữ liệu hiện tượng).
Chưa kiểm: vòng chấm 7 sau sửa kết tủa/khí; ảnh tĩnh nên không đánh giá được chuyển động bọt nổi/hạt chìm.

## Lô 10 (vòng 7: 220 ô cuối+giữa, đủ 20 ảnh)
Phiếu dữ liệu cho giáo viên/người nhập liệu: `reports/coder-2-2d-shots/du-lieu-thieu.csv` (sinh bằng `node scripts/export-scene-data-gaps.mjs`; ~50 dòng: cảnh chỉ có màu/mức dung dịch, hoặc trạng thái cuối trùng cảnh khác). Lỗi sửa sau V7: dung dịch nhạt CÓ màu (hồng/vàng) trước đây bị pha xanh nước nên sai sắc so với nhãn (DH11-006, HH12-KLCT-013/014, HH10-HAL-011) → giữ đúng sắc; gương bạc thành màng sát thành; ống đun thu nhỏ để không cắt mép. Còn: nhãn bị cắt ở lưới dump (artifact khung chụp, stage thật không cắt — chưa kiểm hết 110), bọt/hạt thu nhỏ khó phân biệt, "Nguồn"/"vào" bị nét vẽ cắt, DH10-003 không có lớp hexane (dữ liệu).
