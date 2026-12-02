# Coder A: engine hóa học Zn + 2HCl (leader: 3d-laboratory-d0)
Đọc PLAN.md và src/contract.ts trước.
VÙNG ĐƯỢC GHI: chỉ src/engine/**. Không sửa file khác (kể cả contract.ts, package.json); không git, không cài thêm thư viện. Cần đổi gì thì báo leader.
VIỆC: thay stub trong src/engine/index.ts bằng computeReaction thật (giữ tên export và chữ ký). Đầu vào ngoài khoảng (cHCl 0.1-3, vHCl 10-100, mZn 0.1-5, tempC 20-80) thì chặn về biên.
- nZn = mZn/65.38; nHCl = cHCl*vHCl/1000; tỉ lệ 1 Zn : 2 HCl -> limiting, excess, nH2Max.
- rate (0-1) ~ cHCl * 2^((tempC-25)/10), chuẩn hóa/chặn về 0-1; ghi chú trong code: mô hình ĐỊNH TÍNH, không phải động học thật.
- progressAt(tSec): nH2 tăng đơn điệu từ 0 tới nH2Max, nhanh hơn khi rate lớn; znRemainingFrac giảm từ 1 (về 0 nếu Zn hết, ngược lại về mức Zn dư).
- solutionColor: hex không màu hơi xanh nhạt.
- src/engine/index.test.ts (Vitest): Zn dư, HCl dư, vừa đủ, nhiệt độ cao làm rate tăng, chặn biên, nH2 đơn điệu.
Chạy `npm test` và `npx tsc --noEmit`.
BÁO CÁO: reports/coder-A.md (file đã sửa, lệnh đã chạy + kết quả thật, điều chưa chắc).
