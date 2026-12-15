# Vòng 4, coder-1 (engine): nhiều kim loại + động học theo thời gian. Vùng ghi: src/engine/** và reports/coder-1.md
Đọc AGENTS.md, src/contract.ts (leader vừa mở rộng, cộng thêm, tsc vẫn xanh), src/data/metals.ts (CHỈ ĐỌC), reports/coder-1.md.
Ý tưởng lấy từ một repo tham khảo (không có giấy phép: KHÔNG chép code, chỉ dùng ý tưởng).

1. computeReaction dùng `input.metal ?? 'Zn'` và METALS[metal]: M, z. n kim loại = mZn/M; nHCl = cHCl*vHCl/1000.
   Phản ứng: M + z HCl -> MCl_z + (z/2) H2. xi = min(nM, nHCl/z); nH2Max = xi*z/2. limiting/excess trả ký hiệu kim loại hoặc 'HCl'; vừa đủ (sai số 2%) vẫn như cũ.
2. Cu (reactive=false): reacts=false, nH2Max=0, rate=0, limiting='none', excess = kim loại còn nguyên, progressAt luôn {nH2:0, znRemainingFrac:1}.
3. Động học: thay tiến trình tuyến tính bằng mô phỏng bước thời gian cho progressAt(tSec): tốc độ r = kappa * m_còn_lại^(2/3) * [H+] * 2^((T-25)/10) (kappa trong METALS; [H+] = nHCl_còn_lại/V). Tích phân bước cố định (ví dụ dt = 0,05 s), có thể tính trước bảng rồi nội suy để progressAt rẻ và đơn điệu. Hằng số thời gian chỉnh sao cho: Zn mặc định (1 mol/L, 50 mL, 1 g, 25 °C) xong ~20 s mô phỏng; Mg nhanh hơn rõ; Fe chậm hơn rõ nhưng xong trong ≤ 60 s ở mức mặc định. Hoạt ảnh phải nhìn được: rate (0-1) vẫn dùng cho số bọt, định nghĩa là tốc độ tức thời tại t=0 chuẩn hóa, sàn 0,1 khi reacts. Phản ứng chậm dần khi chất hết (đó là mục đích của vòng này).
4. solutionColor = METALS[metal].saltColor.
5. Test: stoichiometry cho Mg, Zn, Fe (z=2, đủ cả Zn dư / acid dư); Cu không phản ứng; thứ tự thời gian xong Mg < Zn < Fe ở cùng điều kiện; nhiệt độ/nồng độ cao thì nhanh hơn; nH2 đơn điệu, về nH2Max; 3 ca thời gian của vòng 3 cập nhật theo mô hình mới (nói rõ test nào đổi).
Chạy `npm test` và `npx tsc --noEmit`. Ghi reports/coder-1.md mục "Vòng 4": công thức, bảng thời gian xong cho (Mg, Zn, Fe) x (mặc định, 3 mol/L 80 °C, 0,1 mol/L 20 °C), test đã đổi, điều chưa kiểm tra. Nhắc rõ mô hình là ĐỊNH TÍNH.
