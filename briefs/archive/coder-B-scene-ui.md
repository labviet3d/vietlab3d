# Coder B: cảnh 3D + giao diện demo Zn + 2HCl (leader: 3d-laboratory-d0)
Đọc PLAN.md, src/contract.ts, src/main.tsx trước.
VÙNG ĐƯỢC GHI: chỉ src/scene/** và src/ui/**. Không sửa file khác (contract.ts, main.tsx, src/engine/**, package.json); không git, không cài thêm thư viện (đã có three, @react-three/fiber, @react-three/drei). Engine là stub đang được Coder A làm thật; chỉ gọi computeReaction từ '../engine'.
VIỆC:
- src/scene/index.tsx: export function Lab({input}) (chạy trong <Canvas> ở main.tsx): bàn, ống nghiệm thủy tinh, cột dung dịch theo vHCl, mảnh Zn nhỏ dần theo znRemainingFrac, bọt khí theo rate (InstancedMesh), màu theo solutionColor, ánh sáng, OrbitControls. Thời gian reset khi input đổi.
- src/ui/index.tsx: export function Controls({input,onChange}): 4 thanh trượt tiếng Việt (Nồng độ HCl, Thể tích HCl, Khối lượng Zn, Nhiệt độ; đúng khoảng trong contract) + bảng kết quả: mol Zn/HCl, chất hết, chất dư, H2 tối đa, phương trình Zn + 2HCl -> ZnCl2 + H2↑.
Chạy `npx tsc --noEmit` và `npm run build`; kiểm tra bằng mắt với `npm run dev` nếu được.
BÁO CÁO: reports/coder-B.md (file đã sửa, lệnh đã chạy + kết quả thật, điều chưa chắc).
