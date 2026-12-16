# coder-2 · Sprint 3 · S3.1 (hoàn tất), S3.10–S3.12 · 2026-12-16
Nhánh: coder-2/s3-ui (trên coder-1/s3-integration 43fab13)   Commit mã: cb1478e
## Đã làm
- S3.1 hoàn tất (e0106d4): `scene/compute.ts` chỉ còn `computeReactionCore` (lõi tự điều hướng cu-hno3-* sang src/core/nitric.ts); `scene/cases.ts` và test dùng lõi. Không còn import `src/engine` ở vùng 2 (src/engine chỉ còn test của nó, thuộc vùng 1). Duyệt Chrome headless: thẻ NS-008 → nút bàn 3D → chế độ đặc, bật so sánh song song loãng/đặc, thấy khí nâu ở ống đặc; chuyển về kim loại+HCl; 0 lỗi. Ảnh: không commit (scratch). Chưa kiểm số liệu phương trình/màu so với engine cũ bằng mắt.
- S3.10: `ui/chat.tsx` nút "Hỏi đáp" (mọi tab) gọi `ask()` của src/chat, đồng bộ, không mạng. answer/faq: hiện nội dung (đã bỏ thẻ HTML legacy); refuse: nêu lý do từ coder-1; miss: "Chưa đủ thông tin" + gợi ý hỏi giáo viên (calc → tab Bài tính). Mọi câu đều có nút "Xem thí nghiệm: …" (nguồn của answer, hoặc khớp từ trong thư viện) hoặc "Mở Thư viện". Ảnh: reports/coder-2-shots/chat.png.
- S3.11: reports/coder-2-demo.md (kịch bản 5 phút: bàn 3D kim loại+axit, DH11-007 kết tủa, DH12-012 điện phân, hỏi đáp, tiến độ, giáo viên; danh sách thẻ không nên mở).
- S3.12 xong kiểm tra, chưa thêm gì (xem dưới).
## Số liệu thật (chạy lại sau cb1478e)
- (S3.1, e0106d4) `tsc`: No errors found · `npm test`: 24 file, 122/122 · `npm run build`: đạt (JS 1,6 MB, cảnh báo chunk >500 kB có từ trước)
## S3.12 Offline (Chrome headless, vite preview, tắt mạng bằng CDP sau khi tải trang)
- Đã chạy ngắt mạng: 6 tab, thẻ → dự đoán → cảnh 2D phát/tạm dừng, bước 3–5, Luyện tập + Bài tính (chấm), Tiến độ (IndexedDB), bàn 3D, hỏi đáp: **chạy đủ, 0 lỗi, 0 yêu cầu ra ngoài localhost**.
- **Tải lại trang khi mất đường tới máy chủ thì hỏng** (chưa có service worker). Giả lập CDP chặn cả localhost nên khắc nghiệt hơn thật; với máy chủ tĩnh ngay trên laptop demo (không Internet) vẫn chạy.
- `file://` KHÔNG dùng được: bản build gọi /assets/… bằng module ES (Chrome chặn trên file://). Cần máy chủ tĩnh cục bộ.
- Đề xuất (chưa làm, không thêm dependency): (a) service worker viết tay ~30 dòng cache toàn bộ /assets + index.html ở lần chạy đầu, để dùng sau khi mất mạng; (b) nếu cần mở bằng file:// hoặc USB: đặt `base: './'` (vite.config.ts thuộc coder-1) + đóng gói một tệp (cần dependency, chủ dự án duyệt).
## Xem tay thêm
- 57 cảnh DH: 55 xem đủ, 2 (DH12-020, DH12-022) xem một phần; tổng cộng 110 cảnh đều có ảnh, 108 xem tay (53 đối chiếu legacy + 55 DH). Lỗi nhẹ ghi trong kịch bản demo (không có cảnh trống/hỏng).
## Lưu ý test không ổn định
- Khi máy bận (load average ~30, nhiều phiên chạy cùng lúc) `npm test` có lúc báo 1–11 lỗi ở test nặng của coder-1 (lưới 384 mô phỏng, held-out chat, quiz); chạy lại lúc rảnh: 122/122 (4 lần liên tiếp). Chưa xác định nguyên nhân chắc chắn (nghi hết thời gian khi CPU quá tải); không phải do thay đổi vùng 2.

## S3.13 Service worker (nhánh coder-2/sw-3d, tách từ origin/main 1bff382)
- `public/sw.js` (~35 dòng, không dependency) + đăng ký trong `src/main.tsx` chỉ khi production. Cache `/` và các `/assets/*` lúc cài; trang ưu tiên mạng, tài nguyên cache trước. Tên cache = tên tệp entry có băm (`?v=`), bản build mới → cache mới, cache cũ bị xoá khi activate (đã thử: build đổi → chỉ còn 1 cache mới).
- Kiểm Chrome headless (vite preview, hồ sơ sạch): tải lần đầu → SW active → tắt hẳn server → tải lại: 111 thẻ, cả 6 tab có nội dung, mở thẻ được, 0 lỗi. Lỗi đã sửa: `Vary` làm cache.match trượt → `ignoreVary`.
- Giới hạn: chỉ cùng origin `/`; lần mở đầu cần có mạng; chưa thử trình duyệt khác/Safari/HTTP không phải localhost (SW cần HTTPS hoặc localhost); không đổi `base` nên không mở bằng file://.

## S3.6 bước 1: 3D cho 2 cảnh (DH10-005 Zn + CuSO₄, DH10-012 Zn + HCl hai nồng độ)
- `src/scene/scene3d.tsx` (`Scene3D`, whitelist `SCENES_3D`): ống nghiệm dùng lại `glassProfile` của Lab, dung dịch/vật rắn/bọt khí đọc từ scenes.json qua `stateAt`, cùng thanh thời gian với 2D (nút "Xem 3D (thử nghiệm)" / "Xem 2D"; mặc định 2D). Mới hỗ trợ ống nghiệm và khóa lq/lv/sk/sc/sa/sp/bb/bc; ck/cc, đèn, khí chưa vẽ.
- Máy yếu → 2D (`src/scene/capability.ts`, 4 test): ≤2 nhân CPU, hoặc ≤2 GB RAM (nếu trình duyệt báo), hoặc không có WebGL, hoặc WebGL phần mềm (SwiftShader/llvmpipe). `?3d=1` ép bật để thử trên Chrome headless.
- Ảnh: `reports/coder-2-shots/s36-DH10-005-p0.png`, `s36-DH10-005-p2.png`, `s36-DH10-012-p1.png` (swiftshader). Chrome headless: 2 cảnh vào 3D được, 3 giai đoạn, 0 lỗi console. FPS chưa đo (không có GPU thật). Mực dung dịch 3D = lv×1,6 (khác 2D để dễ nhìn).

## Thay đổi hợp đồng
không
## Chưa kiểm chứng
- Chưa thử Chrome có GPU/máy yếu (FPS chưa đo), trình duyệt khác, trình đọc màn hình, hộp thoại in thật. Hỏi đáp: chỉ kiểm vài câu; câu về muối ăn → "chưa đủ thông tin" (đã biết, coder-1).
## Cần từ phiên khác / chủ dự án
- Quyết định có làm service worker không; coder-1: `base` nếu cần file://.
