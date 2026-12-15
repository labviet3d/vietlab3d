# ChemQuest 3D (VietLab3D)

Phòng thí nghiệm Hóa học 3D chạy trên trình duyệt cho học sinh lớp 8–12, dự thi **SV_STARTUP IX**.
Học sinh làm thí nghiệm ảo, rồi "phóng to" xuống mức vi mô để thấy mạng tinh thể và ion.

> **Trạng thái (2026-12-15):** sản phẩm có hai nền mã nguồn đang được hợp nhất. Bản HTML phát thảo đã chạy 110 thí nghiệm; bản React/TypeScript trong repo này đang viết lại bản đó để có kiểm thử và dễ bảo trì. Chatbot, tài khoản, lớp học và chấm điểm tự động **mới ở mức thiết kế**. **Chưa thử với học sinh thật**, nên chưa có số liệu hiệu quả học tập. Nội dung hóa học và mức nguy hiểm **chưa được giáo viên duyệt**.

## Hai nền mã nguồn

| | Bản HTML phát thảo | Bản React/TypeScript (repo này) |
|---|---|---|
| Vị trí | một file đóng gói 1,96 MB, **ngoài git** (dùng làm tham chiếu hành vi và bản dự phòng Demo Day) | `src/` |
| Phạm vi | **110 thí nghiệm** (lớp 10/11/12 = 30/42/38), quy trình 5 bước, phiếu học tập, 12 dạng câu hỏi, 12 dạng bài tính, tab giáo viên, phòng thí nghiệm tự do | đang chuyển dần: lõi hóa học, thư viện 110 mục, khung giao diện 6 tab, cảnh 3D và vi mô cho kim loại + axit |
| Kiểm thử | chưa có bộ kiểm thử tự động đi kèm (theo hiểu biết của nhóm) | có (Vitest); số liệu từng vòng ở `reports/` |
| Đã đo | tải 0,3–0,4 giây, 0 lỗi console, ≈60 FPS ở chế độ 2D (headless). **FPS 3D chưa đo được** vì không có GPU | chưa đo hiệu năng trên máy trường học |
| Không có | chatbot, offline, backend, tài khoản | như bên trái, và chưa phủ hết 110 thí nghiệm |

Số liệu của bản HTML (đo 2026-12-15): 134 phương trình, **127 cân bằng, 7 bị bỏ qua** (2 biểu thức hằng số cân bằng, 5 polymer hoặc hệ số n), **0 sai** về nguyên tử và điện tích. Chỉ là kiểm tra cân bằng, không phải kiểm tra đúng hóa học.

Mức nguy hiểm của 110 thí nghiệm (đề xuất của nhóm, chưa duyệt): `SAFE_DEMO` 18, `SUPERVISED` 52, `VIRTUAL_ONLY` 27, `HIGH_RISK` 13.

Mô hình chuẩn là bản HTML (khối lượng mol nguyên theo SGK); bản React phải khớp nó, được kiểm bằng "golden test" trong repo.

## Tính năng đã có

- **Kim loại + axit** (Mg, Zn, Fe, Cu, và Ca, Al, H₂SO₄ loãng trong bản HTML): chỉnh khối lượng, nồng độ, thể tích, nhiệt độ, dạng kim loại (khối, hạt, bột); khí H₂, kim loại tan dần, màu dung dịch đổi. Tốc độ chỉ là **định tính**.
- **Cảnh 3D** (react-three-fiber): ống nghiệm, bọt khí và hạt kim loại bằng `InstancedMesh`, hạt rơi từ miệng ống **chỉ khi đổi kim loại, khối lượng hoặc dạng**; đèn cồn có ngọn lửa tăng theo nhiệt độ; kẹp gỗ nâng ống lên hơ lửa.
- **Mức vi mô**: cảnh riêng với mạng tinh thể, ion, thanh tỉ lệ; không dùng chung tọa độ với cảnh phòng thí nghiệm; có ghi chú "không vẽ theo tỉ lệ tuyến tính".
- **Thư viện 110 thí nghiệm** theo lớp, chương, bài (`src/data`), kèm mức nguy hiểm và cảnh báo.
- **An toàn và luyện kỹ năng**; đối chiếu năng lực, phẩm chất GDPT 2018.
- **Lõi hóa học** (`src/core`): lớp `Substance` đa hình và luật phản ứng đọc đặc tính của chất, thêm thí nghiệm bằng dữ liệu thay vì mã mới. Mới phủ **một phần** 110 thí nghiệm; chưa phân loại tỉ lệ phủ.

**Chưa có trong bản React:** các thí nghiệm ngoài kim loại + axit, phòng thí nghiệm tự do, quy trình 5 bước đầy đủ, chatbot, backend, offline.

## Trợ lý AI (chatbot): đã thiết kế, chưa lập trình

Học sinh hỏi ngay trong lúc làm thí nghiệm và nhận câu trả lời đúng ngữ cảnh.

| Tầng | Cách hoạt động | Gọi mô hình? |
|---|---|---|
| 1. Câu hỏi soạn sẵn | Biết học sinh đang ở thí nghiệm nào, đưa gợi ý bấm nhanh; gõ tự do thì so khớp từ khóa với đáp án đã duyệt (chạy ngay trên trình duyệt) | Không |
| Ngoài chủ đề | Từ chối lịch sự bằng luật | Không |
| 2. Mô hình ngôn ngữ | Chỉ khi câu hỏi đúng chủ đề mà tầng 1 không có đáp án; sau khi kiểm hạn mức | Có |

- Chatbot **giải thích**, không **tạo kết quả hóa học**: số mol, màu, khí, tốc độ do mã tất định tính.
- Không hướng dẫn quy trình, lượng hay tỉ lệ cho chất độc hoặc nổ.
- Mục tiêu tầng 1 tự trả lời ≥70% câu hỏi: **mục tiêu, chưa đo**.
- Tầng 2 dự kiến chạy trên máy chủ (không gọi từ trình duyệt), có hạn mức, đặt trước và đối soát token, nút ngắt, và không gọi mô hình khi kiểm soát lỗi. Nhà cung cấp mô hình chưa chốt; **chưa được chủ dự án duyệt** (rủi ro dữ liệu học sinh gửi ra nước ngoài chưa quyết).

## Backend: phương án đề xuất (chưa lập trình)

Supabase làm toàn bộ backend (đăng nhập, cơ sở dữ liệu có phân quyền theo dòng, hàm máy chủ cho chatbot); file tĩnh host trên Cloudflare; không Redis, không LangChain/LangGraph lúc chạy. Đang chờ chủ dự án duyệt và một ngày thử nghiệm. Chi tiết: [`SYSTEM_DESIGN.md`](SYSTEM_DESIGN.md).

## Vì sao cần phòng thí nghiệm ảo

- Có phản ứng nguy hiểm hoặc không nên làm ở trường; các phản ứng này **chỉ mô phỏng, không có thao tác thật**.
- Có phản ứng tốn hóa chất hoặc quá chậm để quan sát trong một tiết; thời gian mô phỏng được nén.
- Mức vi mô không nhìn được bằng mắt thường.
- Học sinh luyện kỹ năng và đọc cảnh báo an toàn trước khi vào phòng thí nghiệm thật.

## Chạy thử

Cần Node.js 20 trở lên.

```bash
npm install
npm run dev        # mở http://localhost:5173
npm test           # kiểm thử (Vitest)
npx tsc --noEmit   # kiểm tra kiểu
npm run build      # tsc + vite build vào dist/
```

WSL2 mở bằng trình duyệt Windows: `npm run dev -- --host 0.0.0.0`.

## Kiến trúc mã nguồn

Vite + React + TypeScript + three.js (`@react-three/fiber`, `@react-three/drei`), kiểm thử bằng Vitest.

```
src/
  contract.ts   hợp đồng giữa lõi và giao diện
  core/         lõi hóa học (hàm thuần, TypeScript): chất, luật phản ứng, mô phỏng
  engine/       động cơ cũ, đang gộp vào core
  data/         thư viện 110 mục, kim loại, an toàn, chương trình, danh mục
  scene/        cảnh 3D phòng thí nghiệm
  micro/        cảnh vi mô
  ui/           giao diện: 6 tab, thư viện, khung 5 bước
  main.tsx      khung ứng dụng
scripts/        công cụ nhập dữ liệu
briefs/         bản giao việc theo vòng
reports/        báo cáo của từng người làm
```

Nhánh làm việc có thể đi trước `main`; xem `PLAN.md` và `reports/` để biết trạng thái từng nhánh.

### Nguyên tắc thiết kế

1. **AI không tạo ra kết quả hóa học.** Kết quả do mã tất định tính từ dữ liệu đã kiểm.
2. **Tốc độ chỉ mang tính định tính**, thời gian hoạt ảnh được nén; không phải số đo thực nghiệm.
3. **Các cảnh tách riêng**: phòng thí nghiệm và vi mô không dùng chung tọa độ.
4. **Giới hạn nội dung nguy hiểm.** Không đưa lượng, tỉ lệ hay quy trình điều chế chất độc hoặc nổ. Mức: `SAFE_DEMO` < `SUPERVISED` < `VIRTUAL_ONLY` < `HIGH_RISK`. Phòng thí nghiệm tự do của bản HTML đang được cân nhắc giữ lại với điều kiện kèm theo (chỉ định tính, ghi nhãn "mô phỏng", giáo viên duyệt bộ chất); **chưa chốt**.
5. **Giao diện tiếng Việt**, danh pháp IUPAC theo GDPT 2018.

## Dữ liệu cần giáo viên kiểm

Toàn bộ mục trong thư viện đang để `reviewed: false`:

- tên chương, bài ở lớp 11–12 chưa đối chiếu sách giáo khoa;
- mức nguy hiểm là đề xuất của nhóm;
- nội dung luyện kỹ năng và lời cảnh báo;
- 57 thí nghiệm dạy học của bản HTML chưa rà bản quyền nội dung.

Mọi đóng góp về dữ liệu hóa học cần có nguồn và được giáo viên Hóa xem lại.

## Lộ trình

| Hạng mục | Trạng thái |
|---|---|
| Lõi TypeScript, thư viện 110 mục, khung giao diện | Xong vòng 1 (tự báo; chưa hợp nhất hai nhánh) |
| Hợp nhất mô hình, câu hỏi và bài tính, dữ liệu cảnh; chatbot tầng 1 ở client | Vòng 2 (16–26/12/2026) |
| Backend Supabase, chatbot tầng 2, hạn mức | Đề xuất, chờ duyệt |
| Phủ 110 thí nghiệm bằng cảnh 3D; offline | Chưa lên lịch |
| Tài khoản, lớp học, chấm báo cáo theo rubric | Sau Demo Day |

Mốc cuộc thi: Demo Day 23/01/2027, bán kết 02/2027, chung kết 04/2027.

## Công cụ AI đã dùng

Mã nguồn được viết với sự hỗ trợ của Claude Code (một phiên nghiên cứu và hai phiên viết mã theo thư mục, chủ dự án duyệt mọi thay đổi). Kết quả hóa học trong sản phẩm không do AI sinh ra lúc chạy.

## Đóng góp

Repo công khai nhưng **mọi thay đổi vào `main` phải qua pull request và được chủ dự án duyệt**. Không merge khi chưa có phê duyệt. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Chưa chọn giấy phép. Khi chưa có file `LICENSE`, mã nguồn vẫn thuộc về nhóm tác giả; chưa ai được phép dùng lại. Nhóm sẽ chọn giấy phép trước khi nộp bản cuối.
