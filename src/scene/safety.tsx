import type { LibraryItem } from '../contract'
import library from '../data/library.json'
import { LEVELS } from '../core/library'

const ITEMS = library as LibraryItem[]

/** Dải cảnh báo an toàn của một thí nghiệm: null nếu mức 1 (SAFE_DEMO). Đọc mức từ library.json, không tự đặt. */
export function safetyText(code: string): string | null {
  const it = ITEMS.find((x) => x.code === code)
  if (!it || it.level < 2) return null
  const tail = it.level >= 3 ? 'CHỈ MÔ PHỎNG: không thử ngoài đời.' : 'Chỉ xem qua mô phỏng, không thử ngoài đời; làm thật chỉ khi có giáo viên giám sát.'
  return `${LEVELS[it.level].name}. ${tail}`
}

/** Dải cố định phía trên cảnh (không popup, không che cảnh). */
export function SafetyBand({ code }: { code: string }) {
  const t = safetyText(code)
  return t ? <p className="safety-band" role="note"><strong>Cảnh báo an toàn:</strong> {t}</p> : null
}
