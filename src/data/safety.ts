// Leader-owned. General safety notes only: no quantities, mixing ratios or procedures for hazardous substances.
// Hazard level labels follow docs/thí nghiệm nguy hiểm 10,11,12.docx; levels here are PROPOSED, a teacher must review.
export type HazardLevel = 'SAFE_DEMO' | 'SUPERVISED' | 'VIRTUAL_ONLY' | 'HIGH_RISK'
export interface SafetyInfo { level: HazardLevel; ppe: string[]; hazards: string[]; firstAid: string[]; whyVirtual: string[] }
export const SAFETY_METAL_HCL: SafetyInfo = {
  level: 'SUPERVISED',
  ppe: ['Kính bảo hộ', 'Găng tay', 'Áo blouse'],
  hazards: [
    'HCl là acid ăn mòn, gây bỏng da và mắt.',
    'Khí H₂ sinh ra dễ cháy nổ khi gặp lửa: đèn cồn chỉ đun phần đáy ống, giữ lửa xa miệng ống đang thoát khí.',
    'Phản ứng tỏa nhiệt, ống nghiệm có thể nóng.',
    'Không cúi sát miệng ống, không hướng miệng ống vào người.',
  ],
  firstAid: ['Dính acid: rửa nhiều nước sạch rồi báo giáo viên.', 'Bắn vào mắt: rửa mắt liên tục bằng nước và báo giáo viên ngay.'],
  whyVirtual: [
    'Làm thử nhiều lần với mọi nồng độ, nhiệt độ mà không tốn hóa chất.',
    'Thấy được điều mắt thường không thấy (mức vi mô).',
    'Phản ứng chậm hoặc cần hóa chất đắt: mô phỏng tua nhanh được.',
    'Luyện thao tác an toàn trước khi vào phòng thí nghiệm thật.',
  ],
}

// Cu + HNO3 (docx level 3 = VIRTUAL_ONLY). Proposed, a teacher must review. No quantities, no procedure.
export const SAFETY_CU_HNO3: SafetyInfo = {
  level: 'VIRTUAL_ONLY',
  ppe: ['Thí nghiệm này chỉ làm mô phỏng: không thực hiện trong lớp học'],
  hazards: [
    'HNO₃ gây bỏng nặng và là chất oxi hóa mạnh, có thể gây cháy khi tiếp xúc chất hữu cơ.',
    'Khí NO₂ rất độc; NO cũng độc. Thực tế chỉ làm trong tủ hút, thông gió tốt, do người có chuyên môn.',
    'Muối đồng độc với sinh vật thủy sinh: không đổ ra môi trường.',
  ],
  firstAid: ['Mọi tình huống thật liên quan acid hoặc khí độc: rời khỏi khu vực, báo giáo viên và dùng nước sạch rửa vùng tiếp xúc.'],
  whyVirtual: [
    'Sinh khí độc (NO, NO₂) nên không phù hợp để học sinh tự thực hiện.',
    'Mô phỏng cho thấy cả khí không màu hóa nâu và đổi màu dung dịch mà không có nguy cơ.',
    'So sánh song song acid đặc và loãng trong cùng một màn hình.',
  ],
}
