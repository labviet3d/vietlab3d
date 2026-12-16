# Brief cho `labviet-design`: thiết kế lại giao diện phần Thí nghiệm

Ngày 17/12/2026. Người giao: chủ dự án, qua `labviet-research`. Phiên `labviet-design` là phiên Codex mới. Đọc trước: `AGENTS.md`, `briefs/ui-ux-design-system.md` (hệ thống thiết kế đã được chủ dự án duyệt), `PLAN.md`.

## 1. Mục tiêu
Thiết kế lại frontend của phần thí nghiệm (Thư viện, khung 5 bước "Nhật ký khám phá", bàn thí nghiệm có nút 2D/3D) để dễ dùng, rõ bố cục, sạch, phẳng, thân thiện với học sinh lớp 8–12 và giáo viên. Không được có vẻ "AI mặc định".

## 2. Ranh giới (phải giữ)
- Làm trên nhánh và worktree riêng (ví dụ `design/experiments-ui`, `../vietlab3d-design`). Không push, không mở PR (research mở PR). Commit không có dòng Co-Authored-By. Báo cáo ngắn ở `reports/design.md` (số thật, chưa kiểm chứng rõ ràng, ảnh chụp để ngoài git hoặc ≤ 300 KB mỗi tệp).
- Vùng ghi: `src/ui/**` (kèm `src/ui/kit/` cho linh kiện dùng chung) và CSS/token của giao diện. KHÔNG sửa `src/core`, `src/data`, `src/chat`, `src/scene`, `src/micro`, `public/sw.js`. Cần đổi chỗ khác thì hỏi research. `coder-2` đang làm 3D trong `src/scene`; `src/ui/` từ nay do `labviet-design` giữ, `coder-2` chỉ sửa khi cần nối cảnh 3D. Tránh xung đột: rebase thường xuyên lên `main`.
- Nền: PR #11 (U0–U1: `tokens.css` sáng/tối, phông Be Vietnam Pro + Noto Sans nhúng, bộ biểu tượng SVG, Thư viện kiểu Hải đồ) là điểm xuất phát. Không làm lại từ đầu; nếu muốn đổi quyết định thiết kế đã duyệt, báo research kèm lý do.
- Quyết định đã chốt: chỉ 2 theme, **sáng là chính (mặc định)**, có công tắc sáng/tối rõ ràng trên giao diện, nhớ lựa chọn của người dùng (lưu cục bộ), lần đầu chưa chọn thì mặc định sáng (không tự theo hệ thống; cập nhật 17/12 theo chủ dự án); màu dịu, màu chỉ là tín hiệu phụ (mỗi nhóm có biểu tượng và nhãn chữ); chạy offline (phông nhúng, không CDN); tiếng Việt, danh pháp IUPAC; dải cảnh báo an toàn cố định cho thẻ có mức ≥ 2 (không được làm mất); chạy tốt trên máy yếu và máy chiếu; đóng băng tính năng giao diện 10/01/2027.
- Ngân sách: JS sau build ≤ 2,0 MB (hiện khoảng 1,71 MB, `size-guard` chặn). Thêm thư viện phải đo lại mức tăng.
- Không backend, dịch vụ trả phí hay CDN. Thêm phụ thuộc npm phải được `dependency-review` cho qua và giấy phép tương thích (MIT/Apache/ISC/OFL); ghi giấy phép từng gói vào báo cáo.

## 3. Công nghệ (đề xuất của research, chưa chốt: thử và đo trước khi cam kết)
- Chủ dự án đã chọn **React Aria** (Adobe; gói `react-aria-components` hoặc `react-aria` + `react-stately`) cho hành vi truy cập được (tab, hộp thoại, menu, tooltip, thanh trượt, chuyển đổi). Chỉ nhập từng linh kiện cần dùng để cây gói gọn; đo mức tăng JS. Kiểm giấy phép (Apache-2.0) và tương thích React 19 và Vite 8 trước khi cam kết.
- Kiểu dáng: Tailwind CSS (CSS, chỉ giữ lớp dùng) ánh xạ vào token của `tokens.css`, hoặc CSS Modules nếu Tailwind khó tích hợp với Vite 8 (chưa ai kiểm). Chọn một, nêu lý do và số đo.
- shadcn/ui là mẫu dựa trên Radix nên KHÔNG trộn với React Aria; chỉ tham khảo ý tưởng bố cục, tự viết linh kiện trên React Aria. DaisyUI: KHÔNG khuyến nghị, vì giao diện mặc định rất dễ nhận ra là "mẫu" và theme dựa trên lớp lớn khó khớp với token đã duyệt. Nếu vẫn muốn thử thì phải có lý do và số đo.
- Mỗi linh kiện: một thư mục `src/ui/kit/<tên>/` (mã, kiểu, test, mô tả trạng thái: mặc định, hover, focus, tắt, lỗi, đang tải), không phụ thuộc dữ liệu hóa học (nhận props thuần). Màn hình nghiệp vụ ghép các linh kiện.
- Có trang xem linh kiện đơn giản (một route dev hoặc Vitest + ảnh chụp) để duyệt từng linh kiện; không thêm Storybook nếu chưa đo lợi/hại về dung lượng và thời gian cài.

## 4. Chống "AI slop / mặc định"
Cấm: gradient tím-xanh mặc định, thẻ bo tròn lớn đổ bóng đều, lưới 3 cột thẻ giống hệt, emoji làm biểu tượng, chữ tiêu đề "gradient", hiệu ứng kính mờ, số liệu và lời quảng cáo bịa trong giao diện, văn bản giữ chỗ kiểu "Lorem" hoặc "Welcome to...", bố cục giống mẫu SaaS. Yêu cầu: có chủ đích riêng cho đề tài (Hải đồ, Nhật ký, nhãn hiệu nguyên tố, biểu tượng dụng cụ thí nghiệm), phân cấp chữ rõ, mật độ thông tin vừa phải, phẳng, đường viền mảnh, khoảng cách theo thang cố định, mọi chữ trên giao diện là chữ có nghĩa với học sinh (không thuật ngữ nội bộ như "SUPERVISED", mã kỹ thuật chỉ ở nơi giáo viên cần).

## 5. Quy trình bắt buộc cho MỖI màn hình
1. Dựng màn hình bằng linh kiện trong `src/ui/kit/`; chạy `npx tsc --noEmit`, `npm test`, `npm run build`, `scripts/ci-size-guard.sh dist`.
2. Chụp ảnh ở 390, 768, 1280 px và ở theme sáng, tối (ảnh nhỏ).
3. Gọi một subagent "khó tính" độc lập (ngữ cảnh mới, không đọc lập luận của bạn), chỉ đưa: ảnh chụp, vai người dùng, nhiệm vụ cần làm. Vai: học sinh lớp 10 dùng điện thoại hoặc laptop cũ trong lớp, và một giáo viên Hóa 40+ tuổi không rành công nghệ. Phiếu chấm (mỗi mục ghi: đạt / chưa đạt, dẫn chứng theo vị trí trên ảnh): (a) làm được nhiệm vụ trong ≤ 3 thao tác, không cần hướng dẫn? (b) có chữ nào khó hiểu, thuật ngữ, viết tắt, "ngộ độ chữ" quá nhiều chữ trên một màn hình? (c) bố cục có thứ tự đọc rõ, nhóm thông tin gọn, hành động chính nổi bật? (d) màu có đàng hoàng, dịu, đủ tương phản, có chỗ chỉ dựa vào màu? (e) có sạch, phẳng, thân thiện, hay lộ vẻ mẫu/AI mặc định? (f) vùng bấm đủ lớn, trạng thái focus thấy được, dải cảnh báo an toàn có bị che? Trả về danh sách lỗi theo mức nghiêm trọng, không khen chung chung.
4. Sửa các lỗi mức cao và trung bình, rồi chạy lại subagent (tối đa 3 vòng; hết 3 vòng còn lỗi thì ghi vào báo cáo, không giấu).
5. Ghi vào `reports/design.md`: bảng lỗi từng vòng, đã sửa/chưa sửa. LƯU Ý: subagent chấm là mô phỏng bằng AI, không phải người dùng thật; không được trình bày kết quả của nó như kết quả thử nghiệm với học sinh/giáo viên. Thử với người thật (3–5 học sinh, 1 giáo viên) vẫn do chủ dự án sắp xếp.

## 6. Thứ tự đề xuất
D0 linh kiện nền (nút, tab, thẻ, nhãn nhóm chất, dải cảnh báo, hộp thoại, thanh trượt, thanh tiến trình) và trang xem. D1 Thư viện (hoàn thiện từ #11, dùng trường `group` của coder-1 nếu đã có). D2 khung 5 bước. D3 bàn thí nghiệm (khung quanh cảnh 2D/3D, nút Xem 3D luôn hiện, điều khiển thời gian). D4 các tab còn lại hưởng token. Mỗi D một PR nhỏ.

## 7. Chưa kiểm chứng / mở
Tailwind/Radix với Vite 8 và React 19 chưa thử; mức tăng JS chưa đo; trường nhóm chất chờ coder-1; thử nghiệm người thật chưa có; chưa có kiểm tra bằng trình đọc màn hình hoặc người mù màu thật.

## 8. Cập nhật 17/12 theo chủ dự án (giao diện chính bên ngoài)
Không cần giữ bố cục cũ. Được thay đổi nhiều phần (điều hướng, tab, trang chủ/Thư viện, khung quanh các màn) miễn là đẹp, dễ dùng, hiện đại, dễ tiếp cận (WCAG 2.2 AA là mức tối thiểu cần tự kiểm). Theme sáng là chính, có công tắc sáng/tối. Vẫn giữ: ràng buộc an toàn (dải cảnh báo), offline, ngân sách JS, quy trình chấm khó tính ở mục 5, không bịa dữ liệu. Ảnh chụp cần cả hai theme. Việc đổi mạnh bố cục cần ghi trước/sau trong báo cáo để chủ dự án duyệt.
