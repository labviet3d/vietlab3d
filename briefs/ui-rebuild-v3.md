# Brief: làm lại toàn bộ giao diện (UI v3), giữ lõi

Trạng thái: **ĐÃ DUYỆT, đang giao P0 (2026-12-18).** Ngày 2026-12-18. Nguồn tham khảo: `docs/frontend-design/astra-ai-lab/` (ngoài git, `docs/` bị .gitignore).

## Quyết định của chủ dự án (2026-12-18)
1. Làm lại **toàn bộ giao diện, giữ lõi** (`src/core`, dữ liệu, engine, test, ngoại tuyến).
2. Được **dùng lại token và đoạn mã của Astra rồi chỉnh sửa cho hợp**, tham khảo ý tưởng.
3. **Không backend** cho Demo Day.
4. **Sáng làm chính**, có công tắc tối.
5. **Dùng Tailwind CSS v4** (chủ dự án duyệt 2026-12-18; MIT). Làm việc ngay, không chờ gộp PR #31: nhánh nền = `integration/ui-v2`.

## Rào chắn bản quyền (research đặt để thực hiện quyết định số 2)
Tài liệu tự ghi mã, ảnh, thương hiệu thuộc Astra AI d.o.o. (Slovenia); điều khoản sử dụng của họ **chưa ai đọc xong** (ảnh chụp chỉ có phần đầu). Vì vậy:
- Không đưa vào repo: ảnh, logo, linh vật "Cosmo", văn bản, tên "Radar", mã màu thương hiệu nguyên bản, tệp trong `resources/images`.
- Token, CSS, shader, hàm: chỉ **vay mượn có chỉnh sửa thực chất** (đổi tên, đổi giá trị, viết lại cấu trúc), không dán nguyên khối. Chỗ thuộc three.js (RoomEnvironment, PMREM) là mã mở: dùng tự do.
- Phông Figtree, JetBrains Mono (OFL) dùng được; phải có Be Vietnam Pro/Noto cho tiếng Việt đầy đủ như hiện tại (kiểm subset).
- Mỗi tệp có phần vay mượn ghi một dòng nguồn vào `NOTICE-design.md` (gốc ở đâu, đã đổi gì). Research rà NOTICE trước khi gộp.
- Repo công khai: **không commit** `docs/frontend-design/`.

## Nên học (nguyên tắc → việc cụ thể)
| Nguyên tắc | Áp dụng cho ta |
|---|---|
| Thông số đổi là cảnh đổi ngay | Cảnh phản ánh trạng thái BAN ĐẦU theo lượng chất ngay khi kéo (đã giao coder-2); thêm thanh số liệu trên cảnh |
| Một nút chính mỗi màn | Đã có ở khung 5 bước; áp dụng cho Thư viện và Lộ trình |
| Hộp "Màn chơi" + đường đi khóa dần + "n trên N" | **Lộ trình** theo lớp (chuỗi thẻ có sẵn), màn vào chính; "Chơi tự do" là nút phụ |
| Bề mặt nâng bằng nền sáng hơn một bậc, không đổ bóng | Hệ token bề mặt (sáng: nền, thẻ, nút phụ, chọn) |
| Mobile là bố cục riêng: cảnh cố định phía trên, thanh dưới 3 ô | Khung Quan sát trên điện thoại |
| Kính = vật liệu đen + viền mực theo góc nhìn, không dùng truyền sáng | 3D: bình dễ thấy, rẻ (sửa lỗi "chất nhạt như bình trống") |
| Chỉ vẽ khi có thay đổi; giới hạn DPR; dừng khi ẩn; phục hồi khi mất WebGL | 3D trên máy trường học |
| Không tệp mô hình, hình học dựng bằng mã | Giữ JS nhỏ, ngoại tuyến |
| Màu chỉ ở nội dung và nút chính | Giữ phong cách sạch, phẳng |

## Không làm
Giao diện tối mặc định; chuỗi ngày học, huy hiệu, linh vật; gia sư AI mở; tài khoản, thanh toán, theo dõi quảng cáo (TikTok/Singular), Sentry/OTel gửi ra ngoài; Next.js. Tailwind v4 được dùng (đã duyệt) nhưng chỉ qua plugin Vite, token là CSS custom properties `@theme`, giữ React Aria; không thêm phụ thuộc UI nào khác nếu chưa hỏi.

## Giữ nguyên (bất khả xâm phạm)
Ràng buộc an toàn (dải cảnh báo đúng mức ở mọi bước, không lượng/quy trình cho chất độc/nổ, không trộn tự do); AI không tạo kết quả hóa học; thẻ chưa giáo viên duyệt vẫn `reviewed:false`; ngoại tuyến; ngưỡng JS (initial ≤1.100.000 B, tổng ≤2.500.000 B); kiểm tra CI; mọi chữ tiếng Việt, danh pháp IUPAC.

## Phân công và giai đoạn (mốc: đóng băng giao diện 10/01, Demo Day 23/01)
Nhánh: mỗi coder tiếp tục nhánh của mình, nền `integration/ui-v2` (PR #31 vẫn mở, kiểm tra đã đạt); research đẩy `integration/ui-v2` như cũ.
- **P0, 19–21/12:** coder-1: token (sáng/tối, tự đặt giá trị), bề mặt, nút, chip, tab phân đoạn, thanh số liệu; trang mẫu nội bộ so sánh. coder-2: sửa lỗi cảnh đổi ngay theo lượng chất (đang làm) + bản thử kính viền-mực và vẽ-khi-đổi cho 3D.
- **P1, 22–28/12:** coder-1: khung ứng dụng, Thư viện, Lộ trình, khung 5 bước trên token mới, mobile Quan sát. coder-2: 2D/3D nhận token mới, HUD số liệu trên cảnh.
- **P2, 29/12–05/01:** hoàn thiện, chuyển nốt tab (Dụng cụ, Luyện tập, Bài tính, Tiến độ, Giáo viên), offline, đo thật (flow-check, offline-check, tương phản bằng số).
- **P3, 06–10/01:** sửa lỗi, đóng băng 10/01. 11–22/01: chỉ sửa lỗi nghiêm trọng, thử với người thật nếu có.
Mỗi giai đoạn: `verify-branch.sh` đạt, ảnh stage thật, báo cáo SHA; vòng chấm độc lập (mô phỏng AI) tối đa 2 vòng mỗi giai đoạn, lỗi ngoài ảnh phải **đo trong trình duyệt**.

## Rủi ro
Thời gian rất gắt (3 tuần UI); đổi hết giao diện có thể làm lệch hành vi đã kiểm: giữ test, flow-check, offline-check chạy ở mỗi lô. Tài liệu Astra do AI viết, có chỗ "suy luận": đối chiếu trước khi dùng. Điều khoản Astra chưa đọc. FPS 3D chưa đo trên GPU thật.
