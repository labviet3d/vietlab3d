// Leader-owned. Maps experiments to grade blocks and GDPT 2018 outcomes.
// reviewed:false = PROPOSED by the team, a chemistry teacher must check against the textbook (Kết nối tri thức).
export const COMPETENCIES = [
  'Nhận thức hóa học',
  'Tìm hiểu thế giới tự nhiên dưới góc độ hóa học',
  'Vận dụng kiến thức, kĩ năng đã học',
] as const
export const QUALITIES = ['Chăm chỉ', 'Trung thực', 'Trách nhiệm'] as const // the ones this lab exercises; not all five
export interface LabEntry {
  id: string; titleVi: string; grades: number[]; chapterHint: string
  outcomes: { competency: typeof COMPETENCIES[number]; text: string }[]
  qualities: typeof QUALITIES[number][]
  reviewed: boolean
}
export const CURRICULUM: LabEntry[] = [
  {
    id: 'metal-hcl', titleVi: 'Kim loại tác dụng với dung dịch HCl loãng', grades: [8, 12],
    chapterHint: 'Chưa đối chiếu SGK: chủ đề acid (lớp 8); đại cương kim loại (lớp 12)',
    outcomes: [
      { competency: 'Nhận thức hóa học', text: 'Viết và cân bằng PTHH kim loại + acid; so sánh mức hoạt động của Mg, Zn, Fe, Cu.' },
      { competency: 'Tìm hiểu thế giới tự nhiên dưới góc độ hóa học', text: 'Quan sát, ghi hiện tượng; rút ra ảnh hưởng của nồng độ, nhiệt độ, diện tích bề mặt đến tốc độ.' },
      { competency: 'Vận dụng kiến thức, kĩ năng đã học', text: 'Tính số mol, xác định chất hết/chất dư, thể tích H₂; thực hành an toàn.' },
    ],
    qualities: ['Chăm chỉ', 'Trung thực', 'Trách nhiệm'],
    reviewed: false,
  },
]
