# PLAN: kế hoạch ngắn hạn theo module

Chỉ `labviet-research` sửa file này. Coder không sửa; báo kết quả ở `reports/coder-N.md`. Kế hoạch tổng thể: `SYSTEM_DESIGN.md`. Quy ước: `AGENTS.md`.

## Sprint 1: 15–19/12/2026 (nền tảng)

Giao việc chi tiết: `briefs/s1-coder-1.md`, `briefs/s1-coder-2.md`. Nhánh: `coder-1/s1-core`, `coder-2/s1-shell`, mỗi nhánh một worktree.

### Coder-1 · M3, M2, M1 (vùng 1)
| Mã | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| T1.1 | Script tách 36 khối script từ `docs/chemistry-lab-standalone (3).html` ra `legacy/js` | chạy lại được, ra đủ file theo thứ tự | chưa |
| T1.2 | Số liệu cơ sở legacy thành JSON vàng: 110 thí nghiệm, 134 phương trình cân bằng, 231 luật, 98 hạt, 52 hóa chất | file vàng + script tái lập | chưa |
| T1.4 | `src/data/library.json` + kiểu `LibraryItem` trong `src/contract.ts` (**bàn giao H1, hạn 17/12**) | 110 mục, test schema đạt | chưa |
| T1.3 | Chuyển `library.js` sang `src/core/library.ts` (đọc phương trình, kiểm cân bằng, lọc, sắp, cây) | 134/134 khớp legacy | chưa |
| T1.5 | Chuyển `data.js`, `reactions.js`, `simulation.js` sang `src/core` | khớp legacy trên lưới đầu vào | chưa |
| T1.6 | Lớp `Substance` + luật `MetalAcid`; thêm Al và H₂SO₄ loãng chỉ bằng dữ liệu | test đạt | chưa |

### Coder-2 · M5, M6, M7 (vùng 2)
| Mã | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| T2.1 | Kiểm kê `src/ui`, `src/scene`, `src/micro`: giữ gì, bỏ gì | báo cáo ≤20 dòng | chưa |
| T2.2 | Khung ứng dụng 6 tab (Thư viện, Dụng cụ, Luyện tập, Bài tính, Tiến độ, Giáo viên), giao diện sáng | chạy được, tab rỗng có khung | chưa |
| T2.4 | Khung 5 bước (Dự đoán → Vận dụng) với một mục mẫu cứng | bước 1–2 chạy | chưa |
| T2.3 | Tab Thư viện đọc `library.json` (sau H1): tìm kiếm, lọc, cây lớp→chương→bài | hiển thị 110 mục | chờ H1 |

### Bàn giao giữa hai coder
- **H1** (coder-1 → coder-2, hạn 17/12): `library.json` và `LibraryItem`. Coder-2 làm T2.1, T2.2, T2.4 trước, không chờ.
- **H2** (hạn 19/12): API thư viện `src/core/library.ts` (lọc, tìm, cây) cho tab Thư viện.

### Cổng nghiệm thu Sprint 1 (research kiểm qua báo cáo)
1. `npx tsc --noEmit`, `npm test`, `npm run build` đều đạt, số thật trong báo cáo.
2. 110 mục thư viện; 134/134 phương trình cân bằng khớp legacy.
3. Tab Thư viện hiển thị 110 mục trên nhánh coder-2 (ảnh chụp hoặc mô tả).
4. Mỗi coder một nhánh sạch, commit không có dòng Co-Authored-By.

## Việc đang chờ chủ dự án (chặn một phần kế hoạch)
| # | Việc | Chặn |
|---|---|---|
| Q1 | Chính sách phòng thí nghiệm tự do: giữ, giới hạn bộ chất, hay hoãn | chuyển `sandbox` (G1) |
| Q2 | Có đưa nội dung 57 thí nghiệm dạy học của bản HTML vào repo công khai không | commit `library.json` đầy đủ (T1.4) |
| Q3 | Nhà cung cấp chatbot tầng 2 và chấp nhận gửi câu hỏi học sinh ra nước ngoài không | M4 tầng 2 (G2) |
| Q4 | Người viết đoạn kiến thức và duyệt Golden Eval (giáo viên) | M4 đánh giá, M9 |
| Q5 | Nguồn rời của HTML (js/, tools/build_library.py, tests/, Excel và Word gốc) | không chặn; thay thế bản tách khi có |

Q2 lưu ý: nếu chưa quyết, coder-1 vẫn làm T1.4 trên nhánh riêng; chủ dự án chỉ cần quyết trước khi duyệt PR.

## Sprint 2 (dự kiến 22/12–02/01)
Theo `SYSTEM_DESIGN.md` mục G1: chuyển grading/calc-bank/questions/ops-core; scenes.json, procs.json; tab Luyện tập, Bài tính, Tiến độ, Giáo viên; bắt đầu cảnh 2D; truy xuất chatbot tầng 1. Chi tiết viết sau khi nhận báo cáo Sprint 1.
