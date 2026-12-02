# ChemQuest 3D (VietLab3D)

Phòng thí nghiệm Hóa học 3D chạy trên trình duyệt cho học sinh lớp 8–12, dự thi **SV_STARTUP IX**.
Học sinh làm thí nghiệm ảo, rồi "phóng to" xuống mức vi mô để thấy mạng tinh thể và ion.

> **Trạng thái:** bản demo đang phát triển. Một thí nghiệm chạy được (kim loại + dung dịch HCl). Trợ lý AI (chatbot), chấm điểm tự động, tài khoản và máy chủ **đã thiết kế nhưng chưa lập trình**. Chưa đo với học sinh thật nên chưa có số liệu hiệu quả.

## Trợ lý AI (chatbot) hỗ trợ học tập

Đây là một trong năm trụ cột của sản phẩm: học sinh hỏi ngay trong lúc làm thí nghiệm hoặc quan sát vi mô, và nhận câu trả lời đúng ngữ cảnh. **Trạng thái: đã thiết kế (mục 2.5 tài liệu thiết kế), chưa lập trình.** Chatbot chưa có trong bản demo.

**Hai tầng, để rẻ, nhanh và an toàn:**

| Tầng | Cách hoạt động | Gọi mô hình ngôn ngữ? |
|---|---|---|
| 1. Câu hỏi soạn sẵn (FAQ) | Hệ thống biết học sinh đang ở thí nghiệm nào, hoặc đang xem chất nào ở lớp vi mô nào, rồi đưa ra các gợi ý bấm nhanh. Gõ tự do thì so khớp từ khóa, đạt ngưỡng 80% mới trả lời. | Không |
| Ngoài chủ đề | Từ chối lịch sự, không tốn lượt gọi. | Không |
| 2. Mô hình ngôn ngữ | Chỉ khi câu hỏi đúng chủ đề mà tầng 1 không có đáp án. Gửi ngữ cảnh tối thiểu, giới hạn độ dài trả lời, giới hạn số lượt hỏi. | Có |

**Ràng buộc quan trọng:**

- Chatbot **giải thích**, không **tạo ra kết quả hóa học**. Số mol, màu, khí, tốc độ luôn do động cơ tất định tính; chatbot chỉ diễn giải kết quả đó.
- Không hướng dẫn quy trình, lượng hay tỉ lệ cho chất độc hoặc nổ, và không giúp "trộn tự do".
- Mọi câu hỏi tầng 1 không trả lời được sẽ được ghi lại để bổ sung vào bộ FAQ.
- Chỉ số mục tiêu: tỉ lệ tầng 1 tự trả lời được từ 70% trở lên. **Đây là mục tiêu, chưa đo.**
- Chưa chọn nhà cung cấp mô hình (Gemini hoặc OpenAI); sẽ quyết định cùng nhóm.

## Vì sao cần phòng thí nghiệm ảo

- Có phản ứng nguy hiểm hoặc không nên làm ở trường (ví dụ Cu + HNO₃ sinh khí độc). Các phản ứng này **chỉ mô phỏng, không có thao tác thật**.
- Có phản ứng tốn hóa chất hoặc quá chậm để quan sát trong một tiết. Tốc độ mô phỏng được nén lại.
- Mức vi mô (nguyên tử, ion) không thể nhìn bằng mắt thường.
- Học sinh luyện kỹ năng và đọc cảnh báo an toàn trước khi vào phòng thí nghiệm thật.

## Hiện có gì

| Tính năng | Mô tả |
|---|---|
| Kim loại + HCl | Chọn Mg, Zn, Fe, Cu; chỉnh khối lượng, nồng độ và thể tích HCl, nhiệt độ. Có khí H₂, kim loại tan dần, dung dịch đổi màu. Cu không phản ứng. |
| Dạng kim loại | Khối, hạt, bột: diện tích bề mặt lớn thì phản ứng nhanh hơn (định tính). |
| Hiệu ứng thả kim loại | Hạt kim loại rơi từ miệng ống nghiệm **chỉ khi đổi kim loại, khối lượng hoặc dạng**. Đổi nồng độ, thể tích, nhiệt độ thì hạt giữ nguyên trong ống. |
| Đèn cồn và kẹp gỗ | Tăng nhiệt độ thì ngọn lửa lớn lên; kẹp gỗ giữ ống ở khoảng 2/3 từ dưới lên và nâng ống lên hơ lửa. |
| Mức vi mô | Cảnh riêng: mạng tinh thể, ion, thanh tỉ lệ. Không dùng chung tọa độ với cảnh phòng thí nghiệm. |
| An toàn và luyện kỹ năng | Bảng cảnh báo theo thí nghiệm; bài luyện kỹ năng trước khi làm; mục "vì sao mô phỏng". |
| Danh mục theo lớp | 54 mục: 53 hồ sơ thí nghiệm nguy hiểm lớp 10–12 (nhập từ tài liệu nhóm) và 1 mục của nhóm. Phần lớn chỉ là thẻ thông tin. |
| Năng lực, phẩm chất | Đối chiếu với chương trình GDPT 2018 trong `src/data/curriculum.ts`. |
| Trợ lý AI (chatbot) | **Chưa có**, xem mục "Trợ lý AI" ở trên. |
| Cu + HNO₃ (đặc, loãng) | **Đang phát triển.** Hợp đồng dữ liệu, dữ liệu và giao diện đã có; động cơ hóa học và cảnh vi mô còn thiếu. |

## Chạy thử

Cần Node.js 20 trở lên.

```bash
npm install
npm run dev        # mở http://localhost:5173
npm test           # chạy kiểm thử (Vitest)
npm run build      # kiểm tra kiểu (tsc) rồi build vào dist/
```

Chạy trong WSL2 và muốn mở bằng trình duyệt Windows: `npm run dev -- --host 0.0.0.0`.
Máy yếu: cảnh dùng `InstancedMesh` cho bọt khí và hạt kim loại nên nhẹ, nhưng chưa đo FPS trên máy trường học.

## Kiến trúc

Vite + React + TypeScript + three.js (`@react-three/fiber`, `@react-three/drei`), kiểm thử bằng Vitest.

```
src/
  contract.ts     Hợp đồng giữa động cơ và giao diện: ReactionInput, ReactionState
  engine/         Động cơ hóa học (hàm thuần): tính mol, chất hạn chế, tốc độ, tiến trình theo thời gian
  scene/          Cảnh 3D phòng thí nghiệm: ống nghiệm, bọt khí, hạt kim loại, đèn cồn, kẹp gỗ
  micro/          Cảnh vi mô: mạng tinh thể, ion, thanh tỉ lệ
  ui/             Bảng điều khiển, luyện kỹ năng, cảnh báo, học tập
  data/           Dữ liệu: kim loại, an toàn, chương trình, thí nghiệm, danh mục theo lớp
  main.tsx        Khung ứng dụng, chuyển cảnh phòng thí nghiệm / vi mô
scripts/          import-catalog.py: nhập hồ sơ thí nghiệm từ .docx thành JSON
briefs/           Bản giao việc cho từng vòng phát triển
reports/          Báo cáo của từng người làm
```

### Nguyên tắc thiết kế

1. **AI không tạo ra kết quả hóa học.** Số mol, chất hạn chế, tốc độ, màu, khí đều do động cơ tất định (`computeReaction`) tính từ dữ liệu đã kiểm. Không gọi mô hình ngôn ngữ để quyết định kết quả.
2. **Tốc độ chỉ mang tính định tính.** Công thức tốc độ tỉ lệ với κ·m^(2/3)·[H⁺]·2^((T−25)/10) và hệ số dạng kim loại. Thời gian hoạt ảnh được nén cho dễ xem. Đây **không phải số đo thực nghiệm**.
3. **Các cảnh tách riêng.** Cảnh phòng thí nghiệm và cảnh vi mô không dùng chung tọa độ, để tránh sai số số thực khi chênh nhiều bậc độ lớn.
4. **Giới hạn nội dung nguy hiểm.** Không cho trộn tự do hóa chất, không đưa lượng, tỉ lệ hay quy trình điều chế chất độc hoặc nổ. Thí nghiệm nguy hiểm chỉ ở mức `VIRTUAL_ONLY`, mô tả định tính.
5. **Giao diện tiếng Việt**, danh pháp IUPAC theo GDPT 2018.

### Mức nguy hiểm

`SAFE_DEMO` < `SUPERVISED` < `VIRTUAL_ONLY` < `HIGH_RISK`. Kim loại + HCl loãng ở mức `SUPERVISED`; Cu + HNO₃ ở mức `VIRTUAL_ONLY`.

## Dữ liệu cần giáo viên kiểm

Toàn bộ mục trong danh mục đang để `reviewed: false`:

- tên chương, bài ở lớp 11–12 chưa đối chiếu sách giáo khoa;
- mức nguy hiểm là đề xuất của nhóm;
- nội dung luyện kỹ năng và lời cảnh báo;
- lớp 8–9 chưa có tài liệu nên gần như trống.

Mọi đóng góp về dữ liệu hóa học cần có nguồn và được giáo viên Hóa xem lại.

## Lộ trình

| Hạng mục | Trạng thái |
|---|---|
| Kim loại + HCl, mức vi mô, an toàn, danh mục theo lớp | Có bản demo, chưa thử với học sinh |
| Cu + HNO₃ (so sánh đặc/loãng cạnh nhau) | Đang làm |
| HCl + NaOH với chỉ thị; CuSO₄ + NaOH | Chưa làm |
| **Chatbot hai tầng** (FAQ theo ngữ cảnh, sau đó mô hình ngôn ngữ) | Chưa làm, ưu tiên cao sau khi xong thí nghiệm Cu + HNO₃ |
| Chấm báo cáo theo rubric, tài khoản và tiến độ | Chưa làm (nằm trong thiết kế) |

Mốc cuộc thi: Demo Day 23/01/2027, bán kết 02/2027, chung kết 04/2027.

## Công cụ AI đã dùng

Mã nguồn được viết với sự hỗ trợ của Claude Code (điều phối) và Codex CLI (hai phiên viết mã song song theo thư mục). Kết quả hóa học trong sản phẩm không do AI sinh ra lúc chạy.

## Đóng góp

Repo công khai nhưng **mọi thay đổi vào `main` phải qua pull request và được chủ dự án duyệt**. Không merge khi chưa có phê duyệt. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Chưa chọn giấy phép. Khi chưa có file `LICENSE`, mã nguồn vẫn thuộc về nhóm tác giả; chưa ai được phép dùng lại. Nhóm sẽ chọn giấy phép trước khi nộp bản cuối.
