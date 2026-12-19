# AGENTS.md: quy ước làm việc nhiều phiên (đọc trước khi làm)

Repo: https://github.com/labviet3d/vietlab3d (công khai, nhánh `main` bị khóa: cần chủ dự án duyệt PR).

## Ba phiên và vai trò

| Phiên | Vai trò | Được ghi vào | Không được |
|---|---|---|---|
| `labviet-research` | Nghiên cứu, hỏi ý kiến chủ dự án, lập kế hoạch. **Từ 2026-12-19 kiêm cố vấn thiết kế** (UI/UX, đồ họa 2D/3D, sư phạm trực quan hóa, thiết kế cho AI-người dùng): đưa tiêu chuẩn thiết kế, chấm ảnh/số đo, ra brief; mọi quyết định thẩm mỹ lớn hoặc đổi hướng hỏi chủ dự án | `PLAN.md`, `SYSTEM_DESIGN.md`, `CLAUDE.md`, `AGENTS.md`, `briefs/`, `README.md` | **Không đọc mã `src/`.** Đọc `reports/coder-*.md`, ảnh chụp, và tài liệu tham chiếu của chủ dự án trong `docs/` (kể cả bản HTML phát thảo, chỉ để rút ý tưởng/hành vi, không sửa). Không sửa mã. |
| `coder-1` | Lõi, dữ liệu, chatbot, hạ tầng | vùng 1 (bảng dưới), `reports/coder-1.md` | Không sửa vùng 2. Không sửa các file kế hoạch. |
| `coder-2` | Giao diện, cảnh 2D/3D, vi mô, offline | vùng 2, `reports/coder-2.md` | Không sửa vùng 1. Không sửa các file kế hoạch. |

Chủ dự án là người quyết định cuối cùng và là người duyệt mọi PR.

## Vùng ghi (không chồng nhau)

| Vùng | Đường dẫn | Chủ |
|---|---|---|
| 1 | `src/core/**`, `src/data/**`, `src/chat/**`, `src/engine/**` (cũ, đang gộp vào `core`), `src/contract.ts`, `supabase/**`, `scripts/**`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `legacy/**` | coder-1 |
| 2 | `src/ui/**`, `src/scene/**`, `src/micro/**`, `src/main.tsx`, `index.html`, `public/**` | coder-2 |

- `src/contract.ts` là hợp đồng giữa hai vùng. **coder-1 giữ nó.** Chỉ được **thêm** (không đổi tên, không xóa kiểu đang có) trong cùng một sprint. Mọi thay đổi phải ghi trong báo cáo, mục "Thay đổi hợp đồng".
- coder-2 chỉ **đọc** `src/contract.ts` và `src/core`/`src/data`. Cần đổi hợp đồng thì ghi vào báo cáo mục "Cần từ coder-1".
- Thêm dependency: chỉ coder-1 sửa `package.json`. coder-2 ghi tên gói cần vào báo cáo mục "Cần dependency".
- **Backend Supabase (phương án B, đề xuất; xem `SYSTEM_DESIGN.md` mục 2 và B0–B9):** `supabase/**` (migrations, RLS, RPC, Edge Functions) thuộc coder-1. Chỉ làm khi chủ dự án đã duyệt D9–D11 và gán việc trong brief. Không tạo project Supabase hay tài nguyên đám mây, không đẩy migration lên môi trường thật, không dùng API trả phí, không đặt khóa (`service_role`, DeepSeek) vào repo hay bundle giao diện; mọi khóa nằm ở secrets của Supabase hoặc `.env` cục bộ ngoài git. Spike B0 cần chủ dự án cho phép tạo project Free.
- coder-2 chỉ viết phần client của backend (`supabase-js`, phiên ẩn danh, giao diện chat) sau khi coder-1 công bố hợp đồng API trong `src/contract.ts`. Kiểm tra: client không bao giờ chứa khóa bí mật.
- Gặp file ngoài vùng của mình cần sửa: dừng, ghi vào báo cáo, không sửa.

## Git

- Mỗi coder làm trong **git worktree riêng** để hai nhánh không giẫm lên nhau:
  ```bash
  cd ~/Project/Learning-AI-engineer/3D-laboratory
  git worktree add ../vietlab3d-coder-1 -b coder-1/<tên-nhiệm-vụ> research/plan-1
  git worktree add ../vietlab3d-coder-2 -b coder-2/<tên-nhiệm-vụ> research/plan-1
  cd ../vietlab3d-coder-1 && npm ci     # (hoặc coder-2)
  ```
  Cơ sở là nhánh `research/plan-1` (chứa kế hoạch) cho đến khi PR kế hoạch được merge vào `main`; sau đó tạo nhánh mới từ `main`.
- Chỉ commit vào nhánh của mình (`coder-1/...`, `coder-2/...`). **Không push vào `main`, không merge, không tự mở PR.** Chủ dự án mở và duyệt PR.
- Commit: tiêu đề ngắn, một thay đổi một commit, **không có dòng Co-Authored-By hay dòng ghi công công cụ**.
- Các file kế hoạch (`PLAN.md`, `SYSTEM_DESIGN.md`, `briefs/`, `CLAUDE.md`) nằm ở thư mục gốc `~/Project/Learning-AI-engineer/3D-laboratory`. Bản trong worktree chỉ là ảnh chụp lúc tạo nhánh; **bản mới nhất ở thư mục gốc** (đường dẫn tuyệt đối), đọc ở đó và đừng sửa.

## Báo cáo (research chỉ đọc cái này)

Cuối mỗi nhiệm vụ, ghi đè `reports/coder-N.md` (tối đa 40 dòng) theo khuôn:

```
# coder-N · <nhiệm vụ> · <ngày>
Nhánh: <tên>   Commit cuối: <hash>
## Đã làm        (mỗi nhiệm vụ T-x.y: xong / một phần / chưa, một dòng)
## Số liệu thật  (dán đầu ra thật: tsc, npm test: số đạt/tổng, npm run build; số liệu đối chiếu legacy)
## Thay đổi hợp đồng   (kiểu thêm/đổi trong src/contract.ts; hoặc "không")
## File đã thêm/sửa/xóa (nhóm theo thư mục, không liệt kê từng dòng)
## Chưa kiểm chứng    (điều chưa chạy, chưa thử trên thiết bị)
## Cần từ phiên khác / từ chủ dự án   (câu hỏi, dependency, quyết định)
```

Không viết "đã chạy" nếu chưa chạy. Số liệu phải là đầu ra thật.

## Quy ước kỹ thuật

- Giao diện bằng **tiếng Việt**, danh pháp IUPAC theo GDPT 2018.
- **AI không tạo kết quả hóa học.** Số mol, chất dư, thể tích khí, màu, hiện tượng do mã tất định tính. Chatbot chỉ diễn giải.
- Không đưa lượng, tỉ lệ trộn hay quy trình điều chế cho chất độc hoặc nổ. Không cho nhập chất tự do ở thí nghiệm VIRTUAL_ONLY/HIGH_RISK.
- Cảnh vĩ mô và cảnh vi mô không dùng chung tọa độ. Bọt khí, hạt dùng `InstancedMesh`.
- Mô hình tốc độ phản ứng chỉ **định tính**; không trình bày như số đo.
- Mọi logic mới có test (Vitest). Lệnh: `npm test`, `npx tsc --noEmit`, `npm run build`.
- Thư mục `docs/` và `report/` không nằm trong git (tài liệu thiết kế, hồ sơ thi, bản HTML tham chiếu).
- `briefs/archive/` là bản giao việc cũ (Codex, vòng 1–7), chỉ để tham khảo.

## Nguồn tham chiếu (legacy)

Bản HTML phát thảo `docs/chemistry-lab-standalone (3).html` là **tham chiếu hành vi**: 110 thí nghiệm, logic thuần JS. Hướng đã chọn: chuyển dần sang React + TypeScript trong repo này (hướng B). Mã tách từ HTML nằm ở `legacy/` (không commit) và chỉ để đối chiếu. Số liệu cơ sở cần khớp: 110 thí nghiệm, 134 phương trình (127 cân bằng, 7 bỏ qua, 0 sai), 231 luật phòng tự do, 98 loại hạt, 52 hóa chất.
