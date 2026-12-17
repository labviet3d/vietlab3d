# coder-2 · 3D hiển thị hạt/bọt (3d-visibility) · 2026-12-17
Nhánh: coder-2/3d-visibility (từ origin/main + cherry-pick 9676b66). Chưa push/PR. Chỉ sửa `src/scene/scene3d.tsx` + báo cáo + 3 ảnh.
## Đã làm
- Chụp lại 19 cảnh × 3 giai đoạn (1100 px) và 7 cảnh nhiều ống × 3 giai đoạn (390 px) bằng Chrome headless swiftshader; đã XEM cả 19 tấm ghép 3 giai đoạn và 7 tấm 390 px. 0 lỗi console.
- Chất rắn trắng/nhạt (l>0,78): hạ độ sáng, viền tối (vỏ ngược) + to hơn 15% (chỉ hiển thị, `sa` không đổi). Thấy rõ ở NLH-013 và DH10-014 ống 1; bột vẫn nhỏ.
- Tủ hút HH12-IA-011: khung đơn giản (2 cột, thanh trên, kính sau, không mô phỏng luồng khí); camera lùi cho cảnh có tủ. Dải cảnh báo giữ nguyên.
## Hiển thị hạt/bọt (3d-visibility)
- Mọi vật rắn dạng cục/bột có viền tối (1,2×); bột to hơn (0,12+0,28·sa); bọt to hơn (×1,8) và có vòng tối; kết tủa và lớp l2 nhạt bị hạ độ sáng (tối đa l=0,72 / 0,7), l2 đặc hơn; khí gz nhiều hạt hơn (tối thiểu 8), to và đậm hơn. Chỉ hiển thị, không đổi lượng.
- Đã XEM ảnh trước/sau (DH10-012, DH10-014, TDPU-014, EST-002, DH11-007, DH10-016; 1100 px) và nền sáng/tối của DH10-012, DH10-014 (tối đặt tay --scene-bg #1b2530). Cải thiện rõ: Zn/CaCO₃ dạng cục và bọt (DH10-012/014), khí TDPU-014. Cải thiện ít: kết tủa trắng (AgCl, Mg(OH)₂ chỉ xám hơn), lớp l2 EST-002 vẫn khó phân biệt.
- Ảnh: reports/coder-2-shots/vis-*.jpg.
## Nền 3D theo token (coder-2/3d-theme)
- `scene3d.tsx` `useSceneBg`: đọc `--scene-bg` từ <html> bằng getComputedStyle, fallback #e2edf0 (token CHƯA có trên main lúc làm). Cập nhật khi thuộc tính data-theme/class/style của <html> đổi, hoặc khi hệ điều hành đổi sáng/tối (matchMedia).
- Kiểm bằng Chrome headless 390 px: giả lập theme tối bằng `data-theme=dark` + đặt `--scene-bg` thủ công → nền 3D đổi tức thì (ảnh theme-390-light-dark.jpg). Chưa kiểm với tokens.css thật của labviet-design.
- Miệng ống không còn sát mép trên ở 390 px (DH11-007, DH10-016: camera n>1 z 6,5, mục tiêu y 1,45). Khối rắn nhỏ (Zn) to hơn: 0,14+0,3·sa thay vì 0,1+0,26·sa (chỉ hiển thị).
- DH10-012 chụp lại sau khi tăng kích thước (rv-DH10-012-after-zn.jpg, giai đoạn 1 và 2): Zn và bọt vẫn nhỏ, mờ, khó thấy trên nền sáng — CHƯA cải thiện đủ; cần viền/màu đậm hơn cho Zn dạng hạt/bột.
- Bàn/ánh sáng 3D vẫn màu sáng ở theme tối (chưa theo token). Chưa có test cho hook (cần DOM + WebGL).
## Bảng cảnh → lỗi còn lại (đã xem ảnh)
| Cảnh | Còn lại |
|---|---|
| DH10-005 | Zn là khối nhỏ khó thấy ở giai đoạn 1; không thấy Cu bám |
| DH10-012 | bọt/Zn ở 2 ống nhỏ; khác biệt tốc độ khó thấy |
| DH12-015, DH10-006, DH12-014 | dây mảnh; lớp bám nhỏ nhưng thấy được |
| DH10-014 | bột CaCO₃ ống 2 chỉ là vệt trắng mờ |
| DH11-019 | dải Mg nghiêng trong dung dịch hồng (không xoắn như 2D) |
| DH11-007, DH10-016, DH11-011, DH10-002, DH12-020 | kết tủa trắng là khối bo tròn, tương phản thấp (không viền) |
| DH10-001, DH11-002, HH10-NLH-013 | ống nâng khi hơ; ngọn lửa nhỏ; ở p1 quầng `gl` che vật rắn |
| HH12-IA-011 | Na (xám nhạt) nổi nhỏ; tủ hút chỉ là khung |
| HH12-IIA-012 | quầng ht ellipsoid vàng mờ; hơi mờ |
| HH12-EST-002 | lớp l2 là trụ mỏng, khó phân biệt |
| HH10-TDPU-014 | khí `gz` chỉ vài hạt mờ ở miệng ống |
| 7 cảnh nhiều ống ở 390 px | vừa khung, không tràn; miệng ống sát mép trên (DH11-007, DH10-016) |
## Số liệu thật
- `tsc`: không lỗi · `npm test`: 28 file, 196/196 · build đạt; JS gói đầu 718,83 kB, chunk scene3d 11,05 kB, tổng 1.737.698 B (ngưỡng 2.097.152; size-guard dist đạt).
- Lưu ý đo ảnh: khung hình đầu của swiftshader chậm, ảnh giai đoạn 0 chụp sau 2,5 s đôi khi thiếu vật rắn; chụp lại với 9 s thì có (NLH-013, DH10-014) — là hạn chế của môi trường chụp, không phải lỗi đã xác nhận trên máy thật.
- Nền 3D: canvas dùng màu cố định #e2edf0, KHÔNG đổi theo theme; ở theme tối khung cảnh vẫn nền sáng (cả 2D lẫn 3D). Chưa sửa vì thuộc token/giao diện (src/ui, labviet-design).
- FPS: chưa đo (không GPU thật).
## Thay đổi hợp đồng
không
## Chưa kiểm chứng
- GPU thật, máy yếu thật, trình duyệt khác, cảnh dưới 390 px, tương phản khi chiếu; chỉ ba ảnh minh họa được commit: reports/coder-2-shots/rv-*.jpg.
