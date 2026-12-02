// Leader-owned. Qualitative facts for the Cu + HNO3 pair (docx profiles HH11-NS-008 conc, HH11-NS-009 dilute).
// VIRTUAL_ONLY: never offer concentration/temperature inputs or free mixing for these. Numbers below are model
// constants for the animation, not instructions, and are NOT shown to students.
export const CU_M = 63.546
export interface HnoCase {
  id: 'cu-hno3-dilute' | 'cu-hno3-conc'; titleVi: string; equation: string
  acidPerCu: number   // mol HNO3 consumed per mol Cu
  gasPerCu: number    // mol gas per mol Cu
  gas: 'NO' | 'NO2'
  nominalAcidM: number // INTERNAL model constant (mol/L), not displayed
  seconds: number      // default animation duration, qualitative: concentrated is more vigorous
  phenomenaVi: string[]
  redox: string[]
}
export const HNO3_CASES: Record<HnoCase['id'], HnoCase> = {
  'cu-hno3-conc': {
    id: 'cu-hno3-conc', titleVi: 'Đồng với HNO₃ đặc', equation: 'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O',
    acidPerCu: 4, gasPerCu: 2, gas: 'NO2', nominalAcidM: 14, seconds: 10,
    phenomenaVi: ['Cu tan dần.', 'Sủi khí màu nâu đỏ mạnh (NO₂).', 'Dung dịch chuyển sang màu xanh lam (Cu²⁺).'],
    redox: ['Cu → Cu²⁺ + 2e⁻', 'N⁺⁵ + 1e⁻ → N⁺⁴'],
  },
  'cu-hno3-dilute': {
    id: 'cu-hno3-dilute', titleVi: 'Đồng với HNO₃ loãng', equation: '3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O',
    acidPerCu: 8 / 3, gasPerCu: 2 / 3, gas: 'NO', nominalAcidM: 2, seconds: 25,
    phenomenaVi: ['Cu tan dần.', 'Sủi khí không màu (NO) trong dung dịch.', 'Khí NO gặp không khí ở miệng ống hóa nâu (NO₂).', 'Dung dịch chuyển sang màu xanh lam.'],
    redox: ['Cu → Cu²⁺ + 2e⁻', 'N⁺⁵ + 3e⁻ → N⁺²'],
  },
}
export const CU_RANGES = { mCu: [0.1, 2], vAcid: [5, 30] } as const // g, mL: small teaching amounts for the model only
export const BROWN_NO2 = '#b5541c'
export const COLORLESS_SOLUTION = '#f2f8fb'
export const BLUE_CU2 = '#4aa3df'
export const EXPLAIN_VI = [
  { q: 'Vì sao Cu không tác dụng với HCl loãng nhưng tan trong HNO₃?', a: 'H⁺ trong HCl loãng không đủ mạnh để oxi hóa Cu; trong HNO₃ chất oxi hóa là N⁺⁵ (ion NO₃⁻), mạnh hơn H⁺ nên oxi hóa được Cu.' },
  { q: 'Vì sao khí NO ở miệng ống nghiệm hóa nâu?', a: 'NO không màu gặp O₂ của không khí tạo NO₂ màu nâu đỏ: 2NO + O₂ → 2NO₂.' },
  { q: 'Vì sao sản phẩm khí khác nhau giữa HNO₃ đặc và loãng?', a: 'Nồng độ acid quyết định mức khử của N⁺⁵: đặc thường cho NO₂ (N⁺⁴), loãng thường cho NO (N⁺²).' },
] as const
