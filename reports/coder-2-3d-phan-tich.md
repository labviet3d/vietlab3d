# Coder-2: phân tích 3D cho phần lớn 110 thẻ (không sửa mã) — 20/12/2026
Dữ liệu: `phan-tich-3D-110.csv` (110 dòng, cùng thư mục `coder-2-2d-shots/`), từ `scenes.json`, `library-lite.json`, `phan-loai-thao-tac-110.csv`, `src/scene/3d/*`, `dist/`.

**Hiện trạng.** 39/110 thẻ có 3D (`SCENES_3D`). Điểm quan trọng: cảnh 3D ĐÃ chạy theo dữ liệu (`Vessel` đọc `phaseAt` + `planOf`), chứ không viết tay từng thẻ; `SCENES_3D` chỉ là danh sách cho phép theo chất lượng hình. 3D chỉ có 2 dụng cụ (`tube`, `beaker`) + khung tủ hút. Chưa có: bình tam giác, lọ khí, đèn Bunsen, pin/điện phân, reactor. 22 khóa dữ liệu chưa được 3D đọc (gc/ga màu-độ đậm khí trong lọ: 15 thẻ; fl lửa trong lọ: 6; d1–d3: 6; e electron: 5; b1/b2: 4; fs, mir, et, spk, mb, el, bu, vo, ac: 1–2 thẻ).

**Phân loại 71 thẻ chưa có 3D.**
| Nhóm | Thẻ | Cần gì |
|---|---|---|
| A chung | 34 | không thêm gì (ống/cốc + thao tác đã có) |
| B chung + hiệu ứng | 10 | đọc thêm khóa chưa có (gc/ga, fs, mir…) |
| C chung + bình mới | 11 | profile lọ khí / bình tam giác (tách số lọ và bình tam giác chưa đếm riêng) |
| D viết tay hoặc giữ 2D | 16 | reactor 6, pin/điện phân 7 (cell 5 + DH10-004 cốc ba, DH12-011 cốc đôi), Bunsen 3 |
**Ước lượng: 55/71 (77%) dựng được bằng cảnh chung ⇒ 94/110 (85%) có 3D; 16 thẻ D chỉ làm nếu có dụng cụ riêng: Bunsen (1 mô hình → 3 thẻ), pin/điện phân (1 mô hình + electron → 7 thẻ), sơ đồ reactor (1 → 6 thẻ).** Thẻ D nên giữ 2D ở lô đầu (2D đã chỉnh kỹ, hồ sơ thi dùng 2D).
Theo mức nguy hiểm (chưa có 3D): mức 1: 3, mức 2: 32, mức 3: 23, mức 4: 13; dựng chung được: 2 / 26 / 18 / 9.

**Kiến trúc đề xuất.** (1) Bỏ danh sách cho phép, đổi thành danh sách loại trừ + cờ theo mức; (2) thêm profile `jar`, `flask` vào `SPEC` (lathe như `beaker`); (3) thêm 3 hiệu ứng đọc khóa mới: nền khí gc/ga (lọ), lửa `fl` trong lọ (đã có lửa đèn cồn), bóng bay b1/b2; (4) Bunsen/pin là mô hình riêng sau; (5) ánh sáng tham khảo Astra (đèn key + rim, bóng tiếp xúc, kính Fresnel + edge-ink) theo `3d-glassware-liquids.md` §2–3: thêm vào `Engine` cho mọi cảnh, KHÔNG chép mã nguyên văn (điều khoản chưa đọc, chỉ vay ý tưởng). Kiểm chất lượng bằng ảnh + `contrast-3d.py` + `object-share-3d.py` trước khi mở từng thẻ.

**Chi phí.** JS 3D hiện 949.879 B (chunk `scene-*.js`, gồm three/r3f/drei; mã của ta ≈54 KB nguồn); tải trễ nên JS đầu (768.420 B) không đổi. Ước tính thêm +20…40 KB cho jar/flask + 3 hiệu ứng (Bunsen/pin +15 KB nữa). Còn dư tới trần tổng: 2.500.000 − 2.094.428 = 405.572 B. Hiện đo max 25 draw call, 9.816 tam giác/thẻ; đề xuất trần mới ≤35 call, ≤15.000 tam giác, ≤1 texture/thẻ (lọ 2 lớp + khí + nhãn). Heap rò: đã đo 20 lần bật/tắt, phẳng.

**Rủi ro.** 1) An toàn: thẻ mức 4 (13 thẻ, 9 dựng chung được) — 3D thao tác thật hơn (rót, thả, đun), dễ giống quy trình; đề xuất mức 1–3 có 3D (mức 3 như hiện nay: chỉ xem, dải cảnh báo), mức 4 giữ 2D; CẦN chủ dự án quyết định. 2) Chất lỏng nhạt/trong suốt trông xấu ở 3D (đã loại 3 thẻ thử: HC-016, ROH-022, NIT-004; heuristic màu chỉ đánh dấu 1/55 thẻ, thực tế 3–6 thẻ cần chạy thử) → giữ 2D qua danh sách loại trừ. 3) Máy yếu: giữ `canUse3D` + `data-fx`; trần call/tam giác ở trên; FPS vẫn CHƯA đo (không GPU). 4) Nhãn 3D (Tag sprite) trùng nhau ở lọ/tủ hút 2–3 bình; cần kiểm từng thẻ nhiều bình. 5) Dữ liệu thiếu hiện tượng hình (`du-lieu-thieu.csv`) thì 3D cũng thiếu: không bịa; giáo viên chưa duyệt kiểu kết tủa/khí.
**Chưa làm/chưa biết:** FPS thật; thời gian: ước 5–7 ngày công cho nhóm A+B+C (55 thẻ, kiểm ảnh từng thẻ chiếm phần lớn) + 4–5 ngày cho Bunsen/pin/reactor nếu làm; đóng băng giao diện 10/01/2027.
