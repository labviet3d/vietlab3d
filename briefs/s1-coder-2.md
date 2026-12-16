# Sprint 1 · coder-2 (giao diện, cảnh, vi mô) · 15–19/12/2026

Đọc trước: `AGENTS.md`, `SYSTEM_DESIGN.md` (mục 3, 5.2, 5.5), `PLAN.md`. Vùng ghi: vùng 2 trong `AGENTS.md`. Nhánh: `coder-2/s1-shell` trong worktree riêng. Không push vào `main`, không tự mở PR.

## Bối cảnh
Hướng B: chuyển bản HTML phát thảo (110 thí nghiệm) sang React + TypeScript. Bạn lo phần giao diện. Bản HTML (`docs/chemistry-lab-standalone (3).html`) là tham chiếu hành vi: mở bằng trình duyệt để xem bố cục 6 tab (Thư viện 10–11–12, Dụng cụ, Luyện tập, Bài tính, Tiến độ, Dành cho giáo viên) và quy trình 5 bước (Dự đoán, Quan sát, Giải thích, Kết nối, Vận dụng). Mã tách từ HTML nằm ở `legacy/js` (coder-1 tạo ở T1.1, không commit); bạn có thể đọc nó để xem cách hiển thị.

## Nhiệm vụ
- **T2.1** Kiểm kê `src/ui`, `src/scene`, `src/micro` hiện có (nền React của kim loại + HCl: cảnh 3D, đèn cồn, kẹp gỗ, hạt rơi, vi mô tinh thể). Ghi vào báo cáo (≤20 dòng): giữ cái gì, bỏ cái gì, vì sao. Chưa xóa gì lớn khi chưa có thay thế.
- **T2.2** Khung ứng dụng 6 tab với giao diện sáng, bố cục lấy cảm hứng từ legacy (tiêu đề, thanh tab, panel). Tab chưa làm hiển thị khung "đang chuyển". Cảnh kim loại + HCl hiện có phải vẫn chạy được (đặt trong một tab hoặc mục thí nghiệm).
- **T2.4** Khung 5 bước cho một thí nghiệm mẫu (dữ liệu cứng tạm thời): bước 1 Dự đoán (chọn đáp án, nút khóa) và bước 2 Quan sát (khung cảnh + nút Bắt đầu/Tạm dừng/Làm lại). Các bước 3–5 hiện khung.
- **T2.3** (**chờ H1 từ coder-1, dự kiến 17/12**) Tab Thư viện đọc `src/data/library.json`: tìm kiếm, lọc lớp/mức/loại, cây lớp → chương → bài, thẻ thí nghiệm có nhãn mức nguy hiểm; bấm một thẻ vào khung thí nghiệm. Dùng API `src/core/library.ts` (H2, 19/12) khi có; trước đó có thể lọc tạm trong giao diện và ghi chú để đổi.

## Quy tắc
- Chỉ đọc `src/contract.ts`, `src/core`, `src/data`. Cần đổi hợp đồng hay thêm dependency: ghi vào báo cáo mục "Cần từ phiên khác", không tự sửa.
- Không sửa `package.json`. Sprint này không cần gói mới; nếu cần, nói trong báo cáo.
- Giao diện tiếng Việt; chữ rõ, tương phản đủ, điều khiển bằng bàn phím được; nhẹ cho máy yếu (không thêm thư viện UI nặng).
- Cảnh vĩ mô và vi mô không dùng chung tọa độ. Bọt khí và hạt dùng `InstancedMesh`.
- Chưa làm cảnh 2D/3D cho 110 thí nghiệm (sprint sau). Không thay đổi hành vi của cảnh kim loại + HCl đã có, trừ khi để gắn vào khung.

## Cuối sprint
Ghi `reports/coder-2.md` theo khuôn trong `AGENTS.md`. Dán đầu ra thật của `npx tsc --noEmit`, `npm test`, `npm run build`; ghi đã kiểm bằng trình duyệt hay chưa (nếu chỉ headless thì nói rõ, không có FPS thật). Việc nào chưa xong ghi rõ "chưa".
