# coder-2 · 3D tải trễ + lô 5 + sửa lỗi hình · 2026-12-17
Nhánh: coder-2/3d-lazy (PR #18), coder-2/3d-fix (từ 3d-lazy). Chưa push/PR.
## Đã làm
- Tải trễ 3D (6af9590): `Scene3D` bằng React.lazy; `SCENES_3D` tách ra `scene3d-list.ts` (nhẹ). `public/sw.js` quét thêm chunk trong JS ("assets/x.js" không có `/` đầu) để precache. Kèm cherry-pick b283be8 (nút "Xem 3D" luôn hiện; máy không hỗ trợ → nút tắt + dòng giải thích ?3d=1; chưa vào main).
- Bench tải trễ (0b1f9a4, sửa `src/ui/shell.tsx` 3 dòng — NGOÀI vùng đã cho, tách commit để bỏ được): bàn 3D cũ + vi mô kéo three vào gói đầu.
- Lô 5 (4 cảnh, chọn từ bảng S3.17 của coder-1 vì dùng được nhiều khóa mới nhất cho ít việc): HH12-IIA-012 (CaO + nước, hơi `st`), HH10-TDPU-014 (Na₂S₂O₃ + H₂SO₄, khí `gz`), HH12-EST-002 (xà phòng hóa, lớp lỏng thứ 2 `l2/l2v`), HH10-NLH-013 (nung CaCO₃: quầng `gl/glc` + `gz` + đèn). Tổng **19 cảnh 3D**; cả 4 mức 2 → có dải cảnh báo (test từng cảnh).
- Khóa mới vẽ: st/gz (hạt khói instanced, trắng/xám xanh), l2/l2v (trụ nổi trên lỏng), gl/glc (cầu sáng quanh vật rắn).
- Chưa làm trong S3.17: DH11-010 (cần sm), HH10-NLH-012 và DH11-014 (cần fl*; bình burner/beaker khác), DH12-012 (cell), DH11-006 (flask).
## Số liệu thật
- `tsc`: không lỗi · `npm test`: 28 file, 196/196 · `npm run build`: đạt.
- JS gói đầu: 1.730,75 → 718,83 kB. Chunk: scene (three) 950,61 · bench 57,19 · scene3d 8,41 kB. Tổng JS 1.735.059 B (ngưỡng 2.097.152; size-guard dist đạt) — lazy KHÔNG giảm tổng size-guard (+~4 kB).
- SW (Chrome headless, preview): cache có scene3d/scene/bench; tắt server, tải lại → 111 thẻ; mở DH10-002, bấm Xem 3D → canvas 3D lên, dải cảnh báo có, 0 lỗi console.
- 4 cảnh lô 5 vào 3D (swiftshader, `?3d=1`) 0 lỗi console. Ảnh PNG nhỏ (≤17 KB): reports/coder-2-shots/s36-<mã>-p1.png.
- FPS: chưa đo (không GPU thật).
## Sửa lỗi hình (coder-2/3d-fix, chỉ scene3d.tsx)
- Mực dung dịch/lớp l2 = lv/l2v × chiều cao trong (cùng nghĩa với 2D; trước đây lv×1,6 nên 3D cao hơn 2D).
- Đáy tròn cho ống nghiệm: nửa elipsoid (dung dịch, kết tủa) + trụ phía trên; cốc đáy phẳng giữ nguyên.
- Chất rắn trắng: hạ độ sáng còn l=0,58 + phát sáng nhẹ; vẫn là khối nhỏ, tương phản thấp (xem ảnh fix-DH10-014-p1.png).
- Camera ống nghiệm lùi (z 6–6,6, mục tiêu y 1,35): khói không còn bị cắt. Đèn cồn chỉ hiện khi hơ (trước đây đè lên đáy ống nên che vật rắn); thêm cột gỗ + kẹp nâng cùng ống.
- Bàn thí nghiệm cũ sau lazy (Chrome headless, swiftshader): mở được, chuyển sang vi mô được, tắt server + tải lại vẫn mở được, 0 lỗi console.
- FPS: chưa đo (không GPU thật; swiftshader không đại diện).
## Thay đổi hợp đồng
không
## Lỗi hình đã biết
- Khói/khí `gz` ở ống nghiệm bị cắt sát mép trên khung (camera cố định); quầng `gl` là cầu đơn giản; lớp l2 là trụ phẳng không theo thành cốc; các lỗi cũ (CaCO₃ trắng mờ, đáy trụ, mực lv×1,6, hood HH12-IA-011 không vẽ).
## Chưa kiểm chứng
- Bấm vào Bàn thí nghiệm cũ sau khi lazy (build/tsc đạt, chưa bấm trong trình duyệt); offline cho Bench; GPU/máy yếu thật; trình duyệt khác; so từng chi tiết với 2D; ảnh 3 giai đoạn của lô 5 (chỉ p1).
## Cần từ phiên khác
- research: quyết định giữ hay bỏ 0b1f9a4 (chạm src/ui/shell.tsx).
