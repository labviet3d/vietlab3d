# Coder 2 — Cảnh 3D và giao diện vòng 2

## Tệp đã sửa

- `src/ui/controls.css` chia cảnh và bảng điều khiển thành hai cột trên màn hình rộng và xếp dọc ở chiều rộng tối đa 640 px. Bảng cuộn riêng khi thiếu chiều cao.
- `src/ui/index.tsx` giữ giá trị hiện tại và đơn vị cho cả bốn thanh trượt, đồng thời thêm nút **Làm lại**.
- `src/scene/replay.ts` định nghĩa sự kiện phát lại dùng chung giữa giao diện và cảnh.
- `src/scene/index.tsx` dựng lại ống nghiệm để chạy hoạt ảnh từ đầu khi bấm **Làm lại**, giữ nguyên thông số và góc nhìn. Giới hạn 24 bọt và DPR trong khoảng 1–1,5, giảm số phân đoạn hình học và chỉ cập nhật dữ liệu bọt lên GPU khi có bọt. Giữ nguyên chữ ký `Lab` và `Controls`.
- `src/ui/controls.test.tsx` bổ sung kiểm tra giá trị kèm đơn vị và nút phát lại trong HTML kết xuất.

## Kiểm tra

- `npx tsc --noEmit` thành công.
- `npm test` thành công, 17 kiểm thử trên 2 tệp.
- `npm run build -- --outDir /tmp/chemquest-coder-2-dist` thành công. Vite cảnh báo gói JavaScript vượt 500 kB sau khi rút gọn.
- Thử mở Chromium headless qua Playwright. Sandbox chặn khởi động với lỗi `Operation not permitted`. **Chưa xem bằng mắt** ống nghiệm, bọt, màu và bố cục. Chưa xác minh phát lại trong trình duyệt hoặc đo tốc độ khung hình.

## Vòng 4

- `src/ui/index.tsx`, `src/ui/controls.css`: bộ chọn kim loại, phương trình, kết quả và hiện tượng theo kim loại. Chỉnh định vị Canvas để tương thích với nút kính hiển vi trong main.
- `src/scene/index.tsx`: màu kim loại theo dữ liệu chung, Cu giữ nguyên và không sủi bọt. So sánh hai ống là mục tùy chọn, chưa triển khai.
- `npx tsc --noEmit`, `npm test` (22 kiểm thử trên 3 tệp) và `npm run build -- --outDir /tmp/chemquest-r4` đều đạt. Vite cảnh báo gói JS vượt 500 kB. Chưa xem bằng mắt.

## Vòng 5

- `src/scene/index.tsx`, `src/scene/grains.ts`, `src/ui/controls.css`, `src/ui/index.tsx`: nền và bàn sáng, viền thủy tinh và mặt dung dịch rõ màu hơn, bóng tiếp xúc dưới ống, hạt góc cạnh rơi theo hai pha. Phản ứng bắt đầu sau khi hạt cuối cùng chạm đáy. Thêm mô tả dưới nút **Làm lại**.
- `src/scene/grains.test.ts`: kiểm tra bố trí tái lập được và vị trí hạt cuối giai đoạn rơi.
- `npx tsc --noEmit`, `npm test` (31 kiểm thử trên 4 tệp), `npm run build -- --outDir /tmp/chemquest-r5` đều đạt. Vite cảnh báo gói JS vượt 500 kB.
- **Chưa xem bằng mắt**. Chromium bị sandbox chặn với lỗi `Operation not permitted`; chưa có ảnh trước/sau. Bỏ qua gợn nước tùy chọn.

## Vòng 6

- `src/ui/index.tsx`, `src/ui/controls.css`, `src/ui/training.tsx`, `src/ui/learning.tsx`: bộ chọn dạng kim loại và lớp, khung cảnh báo, luyện kỹ năng 5 bước với cổng khóa và trạng thái phiên, lý do mô phỏng, kho tìm theo tên và nhóm theo chương, yêu cầu cần đạt, kết quả theo khối lớp và gợi ý dùng kính hiển vi. Thẻ có mô phỏng chuyển tiêu điểm đến bài đang có trong panel. Chuyển giữa hai cảnh qua nút của main.
- `src/scene/index.tsx`, `src/scene/grains.ts`, `src/scene/playback.ts`: thanh, hạt và vụn được vẽ bằng instance; tốc độ x1/x2/x4 chỉ đổi đồng hồ phản ứng, giữ thời gian rơi. Giữ chữ ký `Lab` và `Controls`.
- `src/ui/controls.test.tsx`, `src/scene/grains.test.ts`: kiểm tra khóa thanh trượt, bỏ qua, nhãn dạng, lọc theo lớp và giới hạn hạt.
- `npx tsc --noEmit`, `npm test` (42 kiểm thử trên 4 tệp) và `npm run build -- --outDir /tmp/chemquest-r6 --emptyOutDir` đều đạt. Vite cảnh báo gói JS vượt 500 kB. Bốn cặp màu chữ và nền đã kiểm tra có tương phản 8,67:1 đến 12,57:1.
- **Chưa xem bằng mắt**. Chưa kiểm tra thao tác trực tiếp, hiệu năng khung hình hay độ rõ của ống và dung dịch trên WebGL.

## Vòng 6b

- `src/scene/index.tsx` và `src/scene/playback.ts`: giữ ống nghiệm, chỉ thả hạt khi thay đổi kim loại, dạng, khối lượng hoặc bấm **Làm lại**. Các thanh trượt khác đặt lại phản ứng ngay tại đáy. Mực dung dịch chuyển dần theo thể tích.
- `src/scene/alcohol-lamp.tsx` thêm đèn cồn cho cảnh HCl, tắt ở 20 °C, với hai lớp lửa và ánh sáng ấm. `src/ui/index.tsx`, `src/ui/learning.tsx`, `src/ui/controls.css` cập nhật mô tả và cảnh báo.
- `src/scene/playback.test.ts` kiểm tra khóa thả hạt, pha bắt đầu, biên và tính đơn điệu của lửa, và điều kiện hiện đèn.
- `npx tsc --noEmit`, `npm test` (44 kiểm thử, 5 tệp) và `npm run build -- --outDir /tmp/chemquest-r6b --emptyOutDir` đều đạt. Vite cảnh báo gói JS vượt 500 kB. Chưa xem bằng mắt.

### Cập nhật theo brief bổ sung kẹp gỗ

- `src/scene/tube-clamp.tsx`, `src/scene/alcohol-lamp.tsx`, `src/scene/index.tsx`, `src/scene/playback.ts`: ống và kẹp gỗ chuyển động chung trong 0,6 giây, mang theo hạt, dung dịch và bọt. Khi ống nâng, đèn trượt vào ngay bên dưới. Khi ống hạ về mặt bàn ở 20 °C, đèn tắt và trượt sang bên để tránh chồng hình. Biên độ lửa bị giới hạn theo khoảng trống thực tế dưới ống. Góc máy mặc định có khoảng trống cho cả hai vị trí.
- `src/scene/playback.test.ts`: thêm kiểm tra độ cao, khoảng hở ở đỉnh lửa, easing lên/xuống và độ cao không đổi khi chỉnh nồng độ hoặc thể tích.
- `npx tsc --noEmit`, `npm test` (51 kiểm thử, 7 tệp) và `npm run build -- --outDir /tmp/chemquest-r6b-updated` đều đạt. Chưa xem bằng mắt.

## Vòng 7

- `src/ui/index.tsx`, `src/ui/nitric.tsx`, `src/ui/learning.tsx`, `src/ui/training.tsx`, `src/ui/controls.css`: bộ chọn HCl, HNO₃ loãng, HNO₃ đặc và so sánh song song; cảnh báo chỉ mô phỏng; luyện kỹ năng riêng cho bài khí độc nếu chưa mở khóa; chỉ có hai thanh trượt mô phỏng Cu. Bảng, hiện tượng theo giai đoạn, oxi hóa - khử và câu hỏi dùng dữ liệu hợp đồng. Nối hai thẻ lớp 11 với bộ chọn khi catalog chuyển sang `available`.
- `src/scene/cases.ts`, `src/scene/index.tsx`, `src/scene/playback.ts`: chế độ song song dùng hai state độc lập và chia sẻ state với UI. Loãng bên trái, đặc bên phải. Cảnh dùng dữ liệu engine cho màu dung dịch, mức nâu của khí, tốc độ và độ tan. Đổi thí nghiệm hoặc chế độ so sánh sẽ thả lại Cu. Ẩn đèn cồn trong cả hai cảnh HNO₃.
- `src/scene/cases.test.ts`, `src/scene/playback.test.ts`, `src/ui/controls.test.tsx`, `src/ui/nitric.test.tsx`: kiểm tra hai state, khóa phát lại, bộ lọc kho, điều khiển giới hạn, cảnh báo và bảng kết quả với dữ liệu mẫu theo hợp đồng.
- `npx tsc --noEmit`, `npm test` (49 kiểm thử, 7 tệp) và `npm run build -- --outDir /tmp/chemquest-r7 --emptyOutDir` đều đạt. Vite cảnh báo gói JS vượt 500 kB.
- Checkout lúc kiểm tra chưa có nhánh Cu + HNO₃ trong engine. Giao diện báo chưa có kết quả khi engine chưa trả dữ liệu tương ứng. Hai thẻ kho vẫn là `planned`. Chưa xác minh tích hợp với engine thật. **Chưa xem bằng mắt** vì Chromium bị sandbox chặn khởi động với lỗi `Operation not permitted`.

- Sau khi hoàn thành phần bổ sung 6b, kiểm tra lại hai cảnh HNO₃. Các ống đặt trên mặt bàn, không có đèn hay kẹp nâng. `npx tsc --noEmit`, `npm test` (51 kiểm thử, 7 tệp), `npm run build -- --outDir /tmp/chemquest-r7-recheck` đều đạt. Vite vẫn cảnh báo gói JS vượt 500 kB. Checkout vẫn chưa có nhánh HNO₃ trong engine. Chromium tiếp tục bị chặn khởi động, nên chưa xác minh bằng mắt bố cục hoặc chuyển động.
