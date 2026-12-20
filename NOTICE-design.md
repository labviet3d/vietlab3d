# NOTICE-design: nguồn tham khảo của giao diện v3

Giao diện v3 (`src/ui/v3/**`) do dự án tự viết. Tài liệu tham khảo ngoài git (`docs/frontend-design/astra-ai-lab/`, của Astra AI d.o.o., điều khoản sử dụng chưa đọc xong) chỉ được ĐỌC để lấy ý tưởng. Không có ảnh, logo, linh vật, văn bản, tên thương hiệu hay mã màu nguyên bản nào được đưa vào repo; không có đoạn mã nào được dán nguyên khối.

| Tệp của ta | Gốc tham khảo | Đã đổi gì |
|---|---|---|
| `src/ui/v3/tokens.css` (bề mặt) | Ý tưởng "bề mặt nâng bằng nền sáng/tối hơn một bậc, không đổ bóng, màu chỉ ở nội dung và nút chính" (README và `notes/ui-components.md` của tài liệu tham khảo) | Chỉ lấy nguyên tắc. Toàn bộ giá trị màu, tên token (`--v3-*`), số bậc bề mặt, bán kính, token nhóm chất và mức an toàn do dự án tự đặt; tương phản đo bằng số (xem `reports/design.md`). Tối là bản phụ, sáng là chính |
| `src/ui/v3/press.ts`, `.v3-press` trong `tokens.css` | Ý tưởng phản hồi chạm "vệt sáng từ điểm chạm + thu nhẹ khi nhấn" (`resources/gripple.js`) | Viết lại hoàn toàn: không chèn phần tử DOM, dùng biến CSS `--px/--py` + `radial-gradient` + hoạt ảnh CSS; thu `scale(.97)` khi nhấn; tắt khi `prefers-reduced-motion`. Không dùng mã, tên lớp hay hằng số của bản gốc |
| `src/ui/v3/tabs.tsx` | Ý tưởng tab phân đoạn có "tấm nền trượt" (`notes/ui-components.md`) | Dựng trên React Aria `Tabs/TabList/Tab`; vị trí tấm trượt đo bằng `offsetLeft/offsetWidth` rồi `translateX`; giao diện, lớp CSS do ta đặt |
| `src/ui/v3/button.tsx`, `tag.tsx`, `metric.tsx`, `slider-row.tsx`, `sheet.tsx` | Không vay mượn từ Astra; theo tài liệu React Aria Components (Adobe, Apache-2.0) | Thành phần do ta thiết kế (nút chính/phụ/kính nhẹ, disabled có chữ, mức an toàn 1–4 có biểu tượng và viền riêng, thanh số liệu `role=meter`, hàng thanh trượt, ngăn kéo đáy) |

Phụ thuộc mới: `tailwindcss` và `@tailwindcss/vite` 4.3.5 (MIT), chỉ nạp theme + utilities (không preflight). Phông: Be Vietnam Pro và Noto Sans như cũ (OFL); chưa thêm phông nào mới.

## Bố cục Quan sát (P1 lô 3)
Ý tưởng bố cục lấy từ khung phòng thí nghiệm của tài liệu tham khảo Astra: sân khấu lớn bên trái, cột thẻ bên phải, số liệu nổi góc sân khấu, cụm nút dạng viên ở đáy, di động dính sân khấu phía trên. Chỉ mượn ý tưởng bố trí; mã, chữ, màu, hình đều tự viết.

## Cảnh 3D (3D-6, 20/12/2026)
Ý tưởng lấy từ ghi chú `notes/3d-glassware-liquids.md` về Astra: đèn chính + đèn viền (rim) tách kính khỏi nền, bóng tiếp xúc mềm dưới bình, kính viền mực (ink), các "kiểu máy quay" (bàn / giàn / cận ống / cận lửa) đổi có easing. Mọi mã (`src/scene/3d/**`) do ta tự viết: bóng tiếp xúc là đĩa alpha 64×64 sinh bằng mã (`effects/shadow.tsx`), kính là shader tự viết, máy quay là `CameraRig` tự viết. Không chép GLSL, thông số số học nguyên văn, hình ảnh hay văn bản của Astra (điều khoản của họ chưa được đọc).
