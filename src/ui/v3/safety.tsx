import type { LibraryItem } from '../../contract'
import { LEVELS } from '../../core/library'
import { Icon } from '../icons'
import { SafetyBanner } from '../kit/safety-banner'

export const safetyLine = (level: number) =>
  level >= 3 ? 'CHỈ MÔ PHỎNG: không thử ngoài đời.' : 'Chỉ xem qua mô phỏng, không thử ngoài đời; làm thật chỉ khi có giáo viên giám sát.'

/** Khối an toàn dùng cho MỌI bước: mức >=2 là dải cảnh báo đúng mức (kit); mức 1 là nhãn dịu (không phải cảnh báo). Giữ nguyên nội dung đã chốt. */
export function SafetyBlock({ level }: { level: LibraryItem['level'] }) {
  if (level >= 2) return <SafetyBanner level={level} title={`Cảnh báo an toàn · ${LEVELS[level].name}`}>{safetyLine(level)}</SafetyBanner>
  return <div className="xstage__safe v3-native flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border-2 border-lv1 bg-s2 px-3 py-2 text-ink">
    <strong className="inline-flex items-center gap-1.5 text-lv1"><Icon name="hoanthanh" size={18} /> Mức 1 · An toàn minh họa.</strong>
    <span>Chỉ làm thật ở trường khi có giáo viên hướng dẫn.</span>
    <details className="xstage__why3d"><summary className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-2 text-accent underline">Vì sao?</summary><span className="text-ink-2">Mức này do tác giả đề xuất, chờ giáo viên duyệt.</span></details>
  </div>
}
