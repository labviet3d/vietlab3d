# PLAN — ChemQuest 3D (cập nhật 2026-12-01)

Leader: Claude `3d-laboratory-d0`. Coder: `coder-1` (vùng `src/engine/**`, `src/micro/**`), `coder-2` (vùng `src/scene/**`, `src/ui/**`). Leader giữ `src/contract.ts`, `src/data/**`, `src/main.tsx`, cấu hình, `scripts/`, `briefs/`. Quy tắc vùng ghi và báo cáo ở `AGENTS.md`.

## Đã xong (đã tự kiểm tra: tsc sạch, 22 test đạt)
- Demo Zn + 2HCl: engine, cảnh 3D, giao diện, nút Làm lại, tốc độ nhìn được (vòng 1–3).
- Dữ liệu leader: kim loại (Mg, Zn, Fe, Cu) và hệ số dạng; an toàn; giáo trình (3 năng lực, 3 phẩm chất); danh mục 54 mục (53 hồ sơ nhập từ docx + 1 mục nhóm) có phân lớp.

## Quyết định của chủ dự án (2026-12-01)
1. Làm xong Zn + HCl trước, rồi mới mở rộng thí nghiệm.
2. Thí nghiệm kế tiếp: Cu + HNO₃ (lớp 11, mức VIRTUAL_ONLY, đặc và loãng).
3. Nhập 53 hồ sơ docx làm danh mục; chỉ mô phỏng thí nghiệm đã chọn, còn lại là thẻ thông tin.
4. Lớp 8–9: chưa có tài liệu; để trống, chỉ lớp 10–12 (và ví dụ Zn + HCl ở lớp 8).

## Lộ trình
| Giai đoạn | Nội dung | Người làm | Trạng thái |
|---|---|---|---|
| 4 | Nhiều kim loại (Mg, Zn, Fe, Cu), động học theo thời gian; chọn kim loại, hiện tượng | coder-1 (engine), coder-2 (UI) | brief sẵn, chưa chạy |
| 5 | Theme sáng, kẽm hạt rơi từ miệng ống | coder-2 | brief sẵn, chưa chạy |
| 6 | Dạng kim loại (diện tích bề mặt), cảnh báo, luyện kỹ năng, "vì sao mô phỏng", kho theo lớp, mức vi mô | coder-1, coder-2 | brief sẵn, chưa chạy |
| Xem demo | Chủ dự án mở demo, ghi lỗi nhìn thấy | chủ dự án | vòng 6 đã xong, chờ bạn xem |
| 7 | Cu + HNO₃ (đặc/loãng, chỉ mô phỏng): engine khí NO/NO₂, dung dịch đổi màu, khí hóa nâu, so sánh song song, vi mô, cảnh báo | coder-1 (engine, vi mô), coder-2 (UI, cảnh) | brief sẵn, chưa chạy (`briefs/round7-*.md`) |

## Việc cần người thật (không giao cho coder)
- Giáo viên Hóa đối chiếu: chương/bài, mức nguy hiểm (`reviewed:false` toàn bộ), nội dung luyện kỹ năng, lời cảnh báo.
- Tài liệu lớp 8–9.
- Xem demo bằng mắt trên trình duyệt thật (cả hai coder đều không mở được trình duyệt).
- Thử với học sinh để có số liệu thực; mô hình tốc độ hiện chỉ định tính, không dùng làm số đo.

## Rủi ro đã biết
- Hai coder lệch hợp đồng: leader chạy tsc/test/build sau mỗi vòng.
- Mô phỏng chất độc/nguy hiểm: chỉ ở mức định tính, không số liệu thao tác; không cho trộn tự do (xem docx §1.1).
- Repo tham khảo `Chemistry-lab-01` không có giấy phép: chỉ lấy ý tưởng, không chép code.
