# Vòng 6b, coder-2 (cảnh): chỉ thả hạt khi đổi lượng kim loại. Vùng ghi: src/scene/** , src/ui/** và reports/coder-2.md
Làm NGAY, TRƯỚC vòng 7 (cùng tệp src/scene/index.tsx; đừng làm song song hai vòng). Đọc AGENTS.md, reports/coder-2.md, src/scene/index.tsx, src/scene/grains.ts, src/scene/playback.ts. Không sửa contract, engine, micro, main.tsx.

YÊU CẦU CỦA CHỦ DỰ ÁN
Hiện tại `<TestTube key=...>` ở src/scene/index.tsx có key gồm cả cHCl, vHCl, tempC nên đổi bất kỳ thanh trượt nào cũng dựng lại ống và thả hạt rơi lại. Đổi thành:
1. CÓ hiệu ứng hạt rơi từ miệng ống (như vòng 5) chỉ khi: đổi khối lượng kim loại (mZn), đổi kim loại (metal), đổi dạng kim loại (form), lần tải đầu tiên, và bấm "Làm lại". (Vòng 7 sẽ thêm `experiment` vào nhóm này; để sẵn chỗ thêm dễ.)
2. KHÔNG thả lại khi đổi nồng độ HCl (cHCl), thể tích HCl (vHCl) hoặc nhiệt độ (tempC): các hạt giữ nguyên ở đáy ống như đã nằm sẵn, không rơi, không gợn nước. Ống nghiệm không được dựng lại (giữ góc nhìn, không nhấp nháy).
3. Khi đổi một trong ba thông số trên, phản ứng chạy lại từ đầu với thông số mới (đồng hồ phản ứng về 0, kim loại còn nguyên lượng ban đầu, bọt/tốc độ/màu theo state mới) và bắt đầu NGAY, không có độ trễ chờ hạt rơi vì hạt đã ở đáy.
4. Cách làm gợi ý (đổi nếu có cách gọn hơn): tách `dropKey(input, replay)` (chỉ gồm metal, form, mZn, replay) làm key của nhóm hạt/pha rơi; còn thay đổi cHCl/vHCl/tempC chỉ đặt lại đồng hồ phản ứng về điểm ngay sau pha rơi (bỏ qua pha rơi). Đặt hàm thuần ở src/scene/playback.ts hoặc grains.ts để test được. Mực dung dịch thay đổi theo vHCl vẫn mượt; hạt luôn nằm ở đáy dù mực nước đổi.
5. Test (Vitest): hàm dropKey trả CÙNG khóa với hai đầu vào chỉ khác cHCl/vHCl/tempC; KHÁC khóa khi khác mZn, metal, form hoặc replay; hàm xác định pha đầu của đồng hồ (có rơi / bỏ qua rơi) đúng cho từng loại thay đổi. Giữ mọi test cũ.
Chạy `npx tsc --noEmit`, `npm test`, `npm run build`. Ghi reports/coder-2.md mục "Vòng 6b" (cách làm, test, điều chưa xem bằng mắt).

THÊM (chủ dự án muốn, làm cùng vòng 6b): ĐÈN CỒN CÓ LỬA TĂNG THEO NHIỆT ĐỘ
6. Trong cảnh bàn thí nghiệm (experiment là metal-hcl) thêm một đèn cồn: thân bình thủy tinh có cồn bên trong, nút giữ bấc, bấc; đặt trên bàn, NGAY DƯỚI ống nghiệm (xem KẸP GỖ bên dưới). Có ngọn lửa:
   - Chiều cao và độ sáng ngọn lửa tăng theo input.tempC (20 đến 80 °C): ở 20 °C chưa cháy (đèn tắt, không lửa); từ khoảng 25 °C lửa nhỏ; 80 °C lửa lớn nhất. Ánh xạ mượt theo thanh trượt, tính bằng hàm thuần (ví dụ flameLevel(tempC) trong src/scene/playback.ts hoặc tệp mới, có test: đơn điệu, 0 ở 20 °C, lớn nhất ở 80 °C).
   - Lửa gồm 2 lớp (lõi xanh nhạt, ngoài vàng cam), có nhấp nháy nhẹ trong useFrame, vật liệu phát sáng; có ánh sáng ấm nhẹ (pointLight, cường độ theo flameLevel) và hơi nóng nhấp nhô (tùy chọn). Không tạo đối tượng mới mỗi khung hình.
   - Ngọn lửa chỉ hơ phần ĐÁY ống từ bên dưới, không bao giờ vươn vào trong ống hay lên miệng ống (khí H₂ thoát ở miệng; xem SAFETY_METAL_HCL.hazards). Đỉnh lửa ở mức lớn nhất chỉ chạm sát đáy ống.
   - Khi tempC cao, hiệu ứng nhiệt hiện sẵn (bọt nhanh hơn) vẫn theo engine, không tự tính thêm.
   - Đèn cồn chỉ hiện với metal-hcl. Vòng 7 (Cu + HNO₃, không có thanh trượt nhiệt độ) KHÔNG hiện đèn cồn.
   - Đổi tempC không thả hạt lại (đúng mục 2 ở trên).
7. UI: thêm dòng nhỏ cạnh thanh trượt nhiệt độ: "Nhiệt độ cao hơn: lửa đèn cồn lớn hơn." Điều chỉnh chữ trong khung cảnh báo và bước luyện kỹ năng nếu đang ghi "không dùng lửa gần ống nghiệm" cho khớp quy tắc mới: lửa chỉ đun đáy ống, giữ xa miệng ống; vẫn giữ câu hỏi luyện tập về H₂ dễ cháy.
8. Test: flameLevel đơn điệu và đúng biên; khi tempC = 20 thì không có lửa; khi experiment là cu-hno3-* thì không có đèn cồn (nếu chưa có experiment thì ghi chú để làm ở vòng 7).

KẸP GỖ GIỮ ỐNG VÀ NÂNG LÊN HƠ LỬA (chủ dự án yêu cầu thêm; thay cho ý "đèn cạnh ống" ở trên)
9. Kẹp gỗ ống nghiệm (hai má kẹp gỗ có lò xo/khớp, có cán dài) kẹp ống ở khoảng 2/3 chiều cao ống tính từ đáy lên, tức phần gần miệng hơn đáy, cán kẹp nhô ra một bên đủ xa để tay cầm (có thể vẽ cán kết thúc bằng tay nắm đơn giản hoặc chỉ cán gỗ; không cần vẽ bàn tay).
10. Kẹp và ống là MỘT nhóm chuyển động chung (group): hạt kim loại, dung dịch, bọt nằm trong nhóm này nên đi theo ống.
11. Khi tempC > 20 (đèn cháy): kẹp nâng ống lên khỏi mặt bàn và giữ ống trên ngọn lửa, đáy ống nằm ngay phía trên đỉnh lửa (đèn cồn đặt ngay dưới). Khi tempC = 20 (đèn tắt): ống hạ về đứng trên bàn. Chuyển động nâng/hạ mượt (~0,6 s, easing), tính bằng hàm thuần có test (độ cao ống theo flameLevel hoặc theo bật/tắt).
12. Hiệu ứng thả hạt (vòng 5) vẫn phải đúng khi ống đang ở vị trí nâng: hạt rơi từ miệng ống tại vị trí hiện tại của ống, không rơi xuyên kẹp. Đổi tempC không thả hạt lại (mục 2).
13. Camera: OrbitControls vẫn thấy được ống ở cả vị trí hạ và nâng (chỉnh target/khoảng cách nếu cần); đèn cồn và kẹp không che mặt dung dịch ở góc nhìn mặc định.
14. Chỉ áp dụng cho metal-hcl; Cu + HNO₃ ở vòng 7 không có đèn, không có kẹp nâng (ống đứng trên bàn, không thanh trượt nhiệt độ).
15. Test thêm: độ cao nâng đúng ở các mốc tempC (20: hạ; > 20: nâng), nhóm nâng không đổi khi chỉ đổi cHCl/vHCl.
