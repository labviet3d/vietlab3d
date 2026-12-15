# Vòng 5, coder-2 (cảnh + giao diện): giao diện sáng hơn, kẽm hạt rơi vào ống. Vùng ghi: src/scene/**, src/ui/** và reports/coder-2.md
Làm SAU vòng 4 (cùng vùng ghi, cùng file; đừng làm song song hai vòng). Đọc AGENTS.md, src/contract.ts, src/data/metals.ts (CHỈ ĐỌC), reports/coder-2.md. Không đổi chữ ký Lab({input}) và Controls({input,onChange}); không sửa contract/engine.

1. THEME SÁNG HƠN (người dùng thấy hiện tại quá tối):
   - Nền cảnh hiện #172535: đổi sang tông sáng (ví dụ gradient xám xanh nhạt / trắng ngà), bàn thí nghiệm màu sáng (gỗ nhạt hoặc xám trắng), tăng ánh sáng môi trường vừa phải.
   - Ống nghiệm thủy tinh và dung dịch gần như không màu phải VẪN THẤY RÕ trên nền sáng: thêm viền/độ phản chiếu nhẹ, bóng đổ dưới đáy ống, kiểm tra tương phản.
   - controls.css: bảng điều khiển nền sáng, chữ tối, đạt tương phản chữ >= 4,5:1. Giữ bố cục hẹp/rộng hiện có.
2. KẼM HẠT (không phải một khối): kẽm phân tích dạng hạt nhỏ, góc cạnh, hơi dẹt.
   - Thay mảnh icosahedron đơn bằng nhiều hạt dùng InstancedMesh (hình học thô như dodecahedron/icosahedron detail 0 bị bóp méo ngẫu nhiên theo seed cố định, kích cỡ và xoay khác nhau). Số hạt theo khối lượng, ví dụ ceil(mZn / 0,15), tối đa 40; tổng thể tích hạt ~ tỉ lệ với mZn.
   - Màu theo METALS[input.metal ?? 'Zn'].solidColor, kim loại bóng nhẹ.
   - Tan dần: mỗi hạt nhỏ đi theo znRemainingFrac (có lệch nhẹ giữa các hạt để trông tự nhiên); khi phản ứng xong chỉ còn phần dư nếu kim loại dư; Cu không nhỏ đi.
3. HIỆU ỨNG THÊM VÀO: mỗi lần bắt đầu (đổi thông số hoặc bấm "Làm lại") các hạt rơi từ miệng ống xuống:
   - Bắt đầu phía trên miệng ống, rơi theo trọng lực (gia tốc), thời gian rơi tổng khoảng 0,8-1,2 s, mỗi hạt lệch thời điểm vài chục ms.
   - Khi chạm mặt dung dịch: chậm lại như trong chất lỏng (lực cản), chìm xuống đáy, nằm chồng lên nhau ở đáy (không xuyên nhau, xếp quanh đáy cong).
   - Có thể thêm gợn nước nhỏ ở mặt dung dịch khi hạt chạm; ưu tiên thấp.
   - Phản ứng (bọt khí, tan dần) chỉ bắt đầu SAU khi hạt chạm đáy, nên đồng bộ đồng hồ phản ứng với giai đoạn rơi (trễ ~1 s), không sửa engine.
   - Giữ nhẹ cho máy yếu: không tạo đối tượng mới mỗi khung hình, cập nhật ma trận instance tại chỗ.
4. Giao diện: thêm mô tả ngắn dưới nút Làm lại: "Làm lại: thả hạt kim loại vào ống".
Chạy `npx tsc --noEmit`, `npm test`, `npm run build`. Ghi reports/coder-2.md mục "Vòng 5". Nếu không xem được bằng mắt, ghi rõ chưa xem; nếu mở được, chụp màn hình trước/sau.
