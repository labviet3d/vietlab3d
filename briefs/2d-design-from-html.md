# Brief: cải tiến 2D toàn bộ từ bản HTML phát thảo (chủ dự án giao 2026-12-19)

Cố vấn thiết kế: `labviet-research`. Tài liệu nguồn: `docs/chemistry-lab-standalone (3).html` (bản phát thảo của chính nhóm; dùng để rút hành vi và ý tưởng, mã tách theo từng phần rõ ràng, giữ tất định và ranh giới `src/scene` ≠ `src/ui`). Dữ liệu cảnh của HTML dùng cùng trường với lõi (lq, lv, sk, pc, pa, bb, fl, ht, st, sm…).

## Những gì bản HTML làm mà 2D hiện tại CHƯA có hoặc làm yếu
1. **Bộ "cho hóa chất vào" (drawFx) theo thao tác:** `pour` (chai nghiêng trên miệng + dòng chảy nét đứt chạy), `drop` (ống nhỏ giọt có quả bóp, 2 giọt rơi xuôi), `spoon` (thìa xúc nghiêng, ~9 hạt bột rơi), `place` (kẹp gắp thả mẩu rắn xuống mặt), `bubble` (ống dẫn khí chữ L cắm vào, bọt đi lên). → Trùng đúng yêu cầu của chủ dự án; dùng các hình này làm hình dạng DỤNG CỤ (chai, pipet, thìa, kẹp, ống dẫn khí) cho chuyển động tất định theo `pa` của ta.
2. **Ba kiểu kết tủa:** bông (floc: cụm xốp mềm, viền mờ), vón cục (curd: hạt tròn đặc có điểm sáng, cho AgCl/AgBr/AgI), mịn (fine: hạt nhỏ, mặt lắng phẳng); độ dày lớp lắng theo `pa`; **hạt đang lắng chỉ khi tốc độ thay đổi kết tủa ≠ 0** (đang phản ứng), số hạt theo mức đồ họa. Trắng/nhạt có viền xanh xám để thấy trên nền sáng.
3. **Bọt theo loại khí (GASP):** H₂ nhiều-nhỏ-nhanh-lắc nhiều; CO₂ ít-to-chậm-phình mạnh; O₂, Cl₂, NH₃, SO₂, NO₂, NO, H₂S, N₂ mỗi loại số lượng/cỡ/tốc độ nổi/độ lắc/độ phình riêng; bọt có điểm sáng + viền trắng; bọt bám quanh chất rắn khi `sa > 0`.
4. **Lửa:** hình giọt nước dao động theo sin nhiều tần số (15 và 23 rad/s), **lõi xanh ở chân** khi là đèn, quầng sáng radial, màu theo chất (flameCol), nhóm lửa (flameGroup); cùng bộ **hơi nước** (4 dải sin), **nhiệt** (dải sóng cam trên miệng), **khói** (cuộn tròn nở dần, mờ dần), **tia lửa điện**.
5. **Thủy tinh có độ dày:** viền xanh lục mờ rộng 9 px (clip), viền xanh đậm 2,4 px, vệt sáng trái dày + vệt phải mảnh, mặt thoáng elip nhìn hơi từ trên xuống, **vạch chia độ mL** trên cốc/bình tam giác. **Bóng nền elip** dưới mỗi dụng cụ.
6. **Chú thích hiện theo pha (drawTags):** mỗi chú thích có cửa sổ pha [từ, đến] và vị trí (trên/giữa/đáy), nằm trong hộp trắng có đường kẻ tới vật, tự tránh chồng nhau. → Dạy học tốt: người học thấy đúng lời giải thích LÚC hiện tượng xảy ra.
7. **Mức đồ họa 0/1/2** (QL): số bọt/hạt, bóng, vạch độ: máy yếu giảm tự động.
8. **Hóa chất trong thí nghiệm tự do:** thao tác có hoàn tác, ống nhận/đổ, mô tả kết quả bằng chữ (`describe`).

## Việc giao (coder-2; coder-1 hỗ trợ giao diện)
- **N1. Hình dụng cụ thao tác:** vẽ lại 5 dụng cụ (chai nghiêng rót, pipet có bóp, thìa, kẹp gắp, ống dẫn khí) theo phong cách cận cảnh hiện tại (nét sáng mảnh, nền dịu, không viền ink dày) và gắn vào chuyển động M1/M2 đã có; chọn dụng cụ theo kết quả `planOf` (rắn rắc → thìa; viên → kẹp; giọt → pipet; rót → chai; sục khí → ống dẫn).
- **N2. Kết tủa 3 kiểu** theo dữ liệu (nếu thẻ có tên kết tủa/độ vón: AgX → curd; hiđroxit → floc; BaSO₄, CaCO₃ mịn → fine; thiếu dữ liệu → mặc định bông nhẹ, ghi `du-lieu-thieu.csv`), hạt chỉ lắng khi đang kết tủa.
- **N3. Bảng khí GASP** áp cho mọi thẻ có bọt: map theo công thức khí (trong nhãn/hiện tượng); khí không rõ → bọt mặc định.
- **N4. Lửa/hơi/nhiệt/khói** theo `flameShape`: lõi xanh ở chân cho đèn, màu theo chất, dao động; sửa mọi thẻ có lửa (vị trí dưới đáy, cỡ hợp lý, đèn tiến vào lúc bắt đầu).
- **N5. Chú thích theo pha:** nếu dữ liệu thẻ có trường chú thích theo pha thì dùng chip có đường dẫn đúng cửa sổ; không có thì giữ dải nhãn hiện có; không tự viết chú thích hóa học.
- **N6. Vạch mL** trên cốc/bình tam giác khi có thể tích từ dữ liệu; **bóng nền** theo dụng cụ.
- **N7. Mức đồ họa 0/1/2** thống nhất với `canUse3D`/máy yếu: số hạt/bọt/hạt lơ lửng/bóng giảm ở mức thấp.

## Quyết định cần chủ dự án (research hỏi)
1. Có đưa **chú thích theo pha** (N5) vào mọi thẻ khi dữ liệu có sẵn, thay cho dải nhãn tĩnh dưới đáy?
2. **Thí nghiệm tự do** (chọn dụng cụ rót/nhỏ giọt/thìa/kẹp bằng tay như HTML): mặc định KHÔNG làm cho Demo Day (D8/D24; đụng quy tắc không trộn tự do); chỉ làm thao tác theo thẻ.
3. **Mức đồ họa** (N7): tự động theo máy hay có công tắc người dùng "Giảm hiệu ứng"?
