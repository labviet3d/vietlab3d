# coder-2 · S3.6 bước 2 (3D, lô 2–4) · 2026-12-16
Nhánh: coder-2/3d-step2 (từ coder-2/sw-3d d393d29 + bb15cab; chưa rebase main vì #8 chưa merge)
## Đã làm
- Lô 3 (b6f484c, kết tủa): DH11-007, DH10-016, DH11-011, DH10-002, DH12-020 — kết tủa lắng ở đáy (pc/pa) + độ đục.
- Lô 4 (đèn cồn/nhiệt/cốc): DH10-001 (Mg + nước nóng), HH12-IA-011 (Na + nước, **tủ hút không vẽ**), DH11-002 (nước có gas + quỳ). Thêm: đèn cồn + ngọn lửa, ống nâng lên khi hơ (lamp), quầng nhiệt (ht), cốc beaker, vật rắn nổi trên mặt nước. Tổng **15 cảnh 3D**.
- Lô 2 (7 cảnh 3D tính đến đó: lô 1 DH10-005, DH10-012; lô 2 DH12-015, DH10-006, DH10-014, DH11-019, DH12-014). Thêm vào `scene3d.tsx`: lớp bám trên dây (ck/cc: đồng bám đinh Fe, bạc bám dây Cu), độ đục (ta/tc), bột (đống dẹt), dây/dải kim loại treo hoặc nằm giữa dung dịch; chất rắn trắng bị hạ độ sáng để thấy trên nền sáng. Mặc định vẫn 2D + nút "Xem 3D (thử nghiệm)"; máy yếu → 2D (tiêu chí ở capability.ts: ≤2 nhân, ≤2 GB RAM, không WebGL, WebGL phần mềm).
- Test `scene3d.test.ts`: mỗi cảnh trong SCENES_3D chỉ dùng kiểu bình/khóa trạng thái/kiểu vật rắn mà bản 3D vẽ được (chống nhận cảnh vẽ thiếu).
## Cảnh báo an toàn trên cảnh 3D (theo yêu cầu research)
- `scene/safety.tsx`: dải chữ cố định phía TRÊN cảnh (khối thường, không popup/che cảnh), đọc mức từ library.json: mức ≥2 hiện "Cảnh báo an toàn: Mức N – … Chỉ xem qua mô phỏng, không thử ngoài đời; làm thật chỉ khi có giáo viên giám sát." (mức 3–4: "CHỈ MÔ PHỎNG: không thử ngoài đời."). Hiện cho mọi thẻ có 3D, cả khi đang xem 2D. Test (`scene3d.test.tsx`, mỗi cảnh trong SCENES_3D): mức ≥2 phải có dải + chữ mức; mức 1 không.
- Mức của 15 cảnh (library.json): mức 1 SAFE_DEMO: DH10-005, DH10-014, DH11-019, DH12-015, DH12-020 · mức 2 SUPERVISED: DH10-001, DH10-002, DH10-006, DH10-012, DH10-016, DH11-002, DH11-007, DH11-011, DH12-014 · mức 3 VIRTUAL_ONLY: HH12-IA-011 · mức 4: không có.
- Chưa chụp được dải trong ảnh (ảnh cuộn tới cảnh); đã kiểm bằng test render, chưa nhìn bằng mắt trên trình duyệt.
## Bảng đếm (nguồn: scenes.json, 85/110 cảnh chỉ gồm ống nghiệm/cốc; số = tổng cảnh mở khóa được cộng dồn, tính cả 7 cảnh đã làm)
| Thêm vẽ | Tổng | Cảnh mới mở khóa |
|---|---|---|
| Nền: lq lv sk(lump/wire/powder…) sa sp bb bc (+ bỏ qua tủ hút) | 24 | (23 + DH10-012…) |
| kết tủa pc,pa | 30 | DH11-013 DH11-017 DH12-003 DH12-005 DH12-020 DH12-021 |
| đục ta,tc | 46 | HH11-HC-016/017 HH11-ROH-022 HH12-NIT-004 HH12-KLCT-015 DH10-002/016 DH11-007/011/016 DH12-002/009/010/018/019/022 |
| bám ck,cc | 49 | DH10-006 DH12-014 DH12-015 (đã làm) |
| khí đầu ống ga,gc | 51 | HH11-CBHH-002 HH11-NS-008 |
| đèn + nhiệt lamp,ht | 54 | HH12-IA-011 DH10-001 DH11-002 |
| nhiệt kế tp | 58 | DH10-009/010/011/013 |
| khói sm,smc | 63 | HH10-HAL-008/009 HH11-NS-006/014 HH11-HC-019 |
| gz | 70 | 7 cảnh (NS-009/012/013…) |
| lớp 2 l2 | 74 | HH11-HC-020 HH12-EST-001/002 DH12-001 |
| gl,mir,et,fs,st… | 84 | 10 cảnh |
- Chưa vẽ ở bản nền: sk dạng foam/paper/strip/plate, bình jar/flask/cell/burner/reactor (25 cảnh), tủ hút (bỏ qua, không vẽ). Đề xuất: lô 3 = kết tủa + đục (DH11-007, DH10-016, DH11-011, DH10-002, DH12-020: +22 cảnh với 2 nhóm khóa), lô 4 = đèn (DH10-001…) rồi khí đầu ống.
## Số liệu thật
- (sau lô 4) `tsc`: No errors found · `npm test`: 26 file, 157/157 · `npm run build`: đạt. JS 1.713,3 kB (≤ 2,0 MB; thêm 3D không đổi đáng kể vì three đã có).
- Chrome headless + swiftshader (`?3d=1` ép bật): 5 cảnh lô 2 vào 3D, 3 giai đoạn, 0 lỗi console. Ảnh jpg ≤60 KB: reports/coder-2-shots/s36-<mã>-p1|p2.jpg (lô 3–4: p1).
- FPS: chưa đo (không GPU thật). Offline/SW: lô này không đổi sw.js; SW của lô 1 đã kiểm (xem commit f6dfc39/d393d29).
## Thay đổi hợp đồng
không
## Lỗi hình đã biết (xếp việc sửa sau)
- CaCO₃/chất rắn trắng mờ (cục ống 1 DH10-014); đáy dung dịch/kết tủa là hình trụ nên không ôm đáy tròn của ống; mực dung dịch = lv×1,6 khác 2D; Mg "nằm giữa" là thanh nghiêng; tủ hút (HH12-IA-011) không vẽ; đèn cồn đặt ngay dưới ống (không có kẹp gỗ); quầng nhiệt ht chỉ là ellipsoid ấm mờ; ống nâng lên 0,4 đơn vị khi lamp>0; camera cố định theo OrbitControls, chưa kiểm cảnh 3 ống ở màn nhỏ.
## Chưa kiểm chứng
- Chất rắn trắng/nhạt (CaCO₃) ít tương phản trong 3D (đã hạ độ sáng; cục CaCO₃ ống 1 DH10-014 vẫn mờ). Dung dịch dùng hình trụ (đáy không tròn); mực = lv×1,6 khác 2D; dây Mg "nằm giữa" chỉ là thanh nghiêng, không phải dải xoắn như 2D. Chưa đối chiếu từng cảnh với 2D/legacy bằng mắt sát từng chi tiết; chưa thử GPU thật, máy yếu thật, trình duyệt khác.
## Cần từ phiên khác / chủ dự án
- Xem lô 2 (ảnh) rồi chọn lô 3. Rebase lên main sau khi #8 merge.
