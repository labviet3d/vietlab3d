# Brief cho `labviet-design-2D`: thiết kế lại cảnh thí nghiệm 2D

Ngày 17/12/2026. Người giao: chủ dự án, qua `labviet-research`. Đọc trước: `AGENTS.md`, `briefs/ui-ux-design-system.md`, `briefs/design-experiments-ui.md` (cùng quy trình, chống "AI slop", vòng chấm khó tính; áp dụng cho bạn), `PLAN.md`. Phiên anh em: `labviet-design` (Codex) làm khung giao diện và linh kiện `src/ui/kit/` bằng React Aria; bạn làm phần HÌNH của cảnh 2D.

## 1. Mục tiêu
Làm lại hình vẽ 2D của các thí nghiệm (110/110 thẻ có cảnh 2D) cho đẹp, rõ, nhất quán, dễ đọc trên máy chiếu và điện thoại, hợp theme sáng (chính) và tối. 2D là nền cho cả 110 thẻ và là đường lùi khi máy yếu không chạy 3D, nên phải nhẹ, ổn định, và nhất quán với bộ biểu tượng/dụng cụ.

## 2. Ranh giới
- Worktree và nhánh riêng: `git worktree add ../vietlab3d-design-2d -b design/scenes-2d origin/main`. Không push, không PR. Commit không Co-Authored-By. Báo cáo `reports/design-2d.md` (SHA, số thật, chưa kiểm chứng, mục "HỎI").
- Vùng ghi: phần vẽ 2D trong `src/scene/` (research không đọc mã; bước đầu tiên của bạn là LIỆT KÊ tệp 2D và tệp 3D, rồi ghi ranh giới vào báo cáo). KHÔNG sửa: mã 3D (`scene3d*`, `capability*`), dải cảnh báo an toàn và logic đọc mức nguy hiểm (`safety*`; hình 2D phải giữ nguyên chức năng báo nguy hiểm), `src/core`, `src/data`, `src/chat`, `public/sw.js`, `package.json`/lockfile (xin ngoại lệ qua research nếu cần thêm gói). `coder-2` (đang giữ 3D) và `labviet-design` (giữ `src/ui`) cùng làm việc: rebase/merge `origin/main` thường xuyên; không đổi hợp đồng dữ liệu `scenes.json` (chỉ đọc).
- Giữ: tất cả 110 cảnh vẫn hiển thị đúng trạng thái (`VisualState`/khóa trạng thái do lõi tất định tính ra); hình chỉ diễn đạt, không tự tạo kết quả hóa học; danh mục dụng cụ `apparatus.json`; nút/điều khiển thời gian vẫn hoạt động; ngân sách JS ≤ 2,0 MB (`ci-size-guard.sh dist`); offline.

## 3. Công nghệ
Đề xuất của chủ dự án: dùng khung/thư viện tốt nhất phù hợp. Đánh giá trước khi cam kết, ưu tiên nhẹ: giữ SVG làm lớp vẽ (sắc nét mọi cỡ, in được, truy cập được, DOM kiểm thử được), ánh xạ màu vào token (`tokens.css`) thay vì màu cứng để tự đổi theo theme. Cho hoạt ảnh (bọt khí, kết tủa lắng, đổi màu) cân nhắc CSS/Web Animations thuần hoặc thư viện nhỏ như Motion; mỗi thư viện đo mức tăng JS và giấy phép, tôn trọng `prefers-reduced-motion`. Không đưa Canvas/WebGL 2D nặng vào nếu SVG đủ. Cấm: ảnh raster lớn, CDN, thư viện > ~50 KB gzip nếu không chứng minh được lợi ích.

## 4. Thiết kế
Có hệ ngôn ngữ hình riêng: dụng cụ (ống nghiệm, cốc, bình, đèn cồn, kẹp, giá) cùng nét viền mảnh, góc, tỉ lệ và bóng; chất lỏng/chất rắn/khí/kết tủa có kiểu vẽ nhất quán; màu dung dịch lấy từ dữ liệu trạng thái, nhưng độ tương phản với nền cảnh phải đủ ở cả hai theme (chất rắn trắng, dung dịch không màu phải nhìn thấy được: viền, họa tiết, nhãn); nhãn hóa chất bằng chữ rõ, đọc được trên máy chiếu, công thức đúng chỉ số dưới/trên; chú thích chữ cho mọi thông tin chỉ thể hiện bằng màu. Cấm kiểu "AI mặc định" như brief `design-experiments-ui.md` mục 4 (gradient tím-xanh, bóng kính, emoji…).

## 5. Quy trình
Theo lô (ví dụ: 1) bộ dụng cụ + chất cơ bản và 10 cảnh đại diện kiểu bình khác nhau; 2) mở rộng theo kiểu bình/khóa trạng thái, báo bảng số cảnh đã làm/110; 3) phần còn lại). Mỗi lô: tsc, test, build, size-guard; chụp ảnh nhỏ (≤ 300 KB mỗi tệp) ở 2 theme và 390/1280 px; so với bản cũ và bản legacy HTML (`docs/chemistry-lab-standalone (3).html`, ngoài git) cho các cảnh DH; chạy vòng chấm khó tính (học sinh lớp 10 trên điện thoại, giáo viên Hóa 40+ tuổi), tối đa 3 vòng, ghi lỗi còn lại. Vòng chấm là mô phỏng AI, không phải thử nghiệm người thật; đừng trình bày như vậy.

## 6. Chưa kiểm chứng
Hiện trạng mã 2D, mức độ trùng lặp giữa các cảnh, thư viện hoạt ảnh phù hợp, hiệu năng trên máy yếu, độ tương phản trên màn thật: chưa ai đo. Ghi rõ trong báo cáo.
