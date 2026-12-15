# Vòng 4, coder-2 (cảnh + giao diện): chọn kim loại, so sánh ống. Vùng ghi: src/scene/**, src/ui/** và reports/coder-2.md
Đọc AGENTS.md, src/contract.ts, src/data/metals.ts (CHỈ ĐỌC), reports/coder-2.md. Engine đang được coder-1 mở rộng song song; chỉ gọi computeReaction theo contract. Ý tưởng từ repo tham khảo, KHÔNG chép code.
1. UI: thêm bộ chọn kim loại (Mg, Zn, Fe, Cu) lưu trong input.metal; nhãn dùng METALS[id].nameVi. Bảng kết quả dùng ký hiệu kim loại từ `limiting`/`excess.species` (hiện đang hard-code "Zn"); phương trình đổi theo kim loại: M + zHCl -> MClz + (z/2)H2 (Cu: "Cu + HCl: không phản ứng"). Đổi nhãn "Khối lượng Zn" thành "Khối lượng kim loại".
2. Hiện tượng quan sát (tiếng Việt, tự sinh từ state, vài dòng dưới bảng): có/không bọt khí, kim loại tan dần, ống nóng lên khi rate cao, dung dịch lục nhạt với Fe, Cu không đổi; khi xong ghi chất hết/chất dư.
3. Cảnh: mảnh kim loại dùng solidColor theo kim loại, kích thước theo mZn; Cu không có bọt (rate=0) và không nhỏ đi.
4. (Nếu còn thời gian, ưu tiên thấp) hiển thị 2 ống cạnh nhau để so sánh 2 kim loại cùng điều kiện; chỉ làm nếu không đổi chữ ký Lab/Controls, nếu cần đổi thì ghi đề xuất vào báo cáo cho leader.
Chạy `npx tsc --noEmit`, `npm test`, `npm run build`. Ghi reports/coder-2.md mục "Vòng 4". Chưa xem bằng mắt thì ghi rõ.
