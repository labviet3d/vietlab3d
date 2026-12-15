# Brief Sprint 3 · coder-1 (vùng 1)
Đọc `AGENTS.md`, `PLAN.md` mục Sprint 3, báo cáo S2 của bạn. Không push/PR/merge; commit không Co-Authored-By; không backend.
1. **S3.0 (hạn 17/12, làm trước, chặn coder-2):** tạo nhánh `coder-1/s3-integration` từ `coder-1/s2-core`, merge cục bộ `coder-2/s2-ui` (giải xung đột; vùng 2 thuộc coder-2, chỉ sửa tối thiểu để build). Chạy tsc/test/build, ghi số thật + SHA vào `reports/coder-1.md`, nhắn coder-2 rebase.
2. **S3.4** `ops-core` từ legacy, hồi quy bằng hạt giống cố định như S2.2.
3. **S3.5** nối chatbot tầng 1 vào API client mà coder-2 dùng (hợp đồng: hàm nhận câu hỏi, trả lời/từ chối/miss; không gọi mạng). Viết bộ đánh giá held-out ≥30 câu: câu do người khác viết hoặc lấy từ nguồn không dùng để chỉnh luật; báo tỉ lệ tầng 1 trúng thật, không chỉnh ngưỡng trên chính bộ đo.
4. Không làm S2.7 (chờ Q7) và không nhập 57 mục dạy học thêm (chờ Q2).
Báo cáo: số tsc/test/build chạy lại, SHA, điều chưa kiểm chứng.
