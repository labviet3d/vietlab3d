import { withSubscripts } from './formula'
import type { LibraryItem } from '../contract'
import { docOf } from '../data/docs'
import { LEVELS } from '../core/library'

const Lines = ({ n }: { n: number }) => <>{Array.from({ length: n }, (_, i) => <div className="ws-line" key={i} />)}</>

/** Phiếu học tập: ẩn trên màn hình, chỉ hiện khi in (xem shell.css @media print). */
export function Worksheet({ item }: { item: LibraryItem }) {
  return (
    <article className="worksheet" aria-hidden="true">
      <h2>Phiếu học tập · {item.name}</h2>
      <p>Mã {item.code} · Lớp {item.grade} · {item.lesson} · Mức: {LEVELS[item.level].label}</p>
      <p>Họ tên: ………………………………  Lớp: …………  Ngày: …………</p>
      {item.level >= 3 && <p><strong>CHỈ MÔ PHỎNG: không làm thí nghiệm này ngoài đời thật.</strong></p>}
      <h3>1. Dự đoán (trước khi xem)</h3>
      <p>Có phản ứng không? Hiện tượng dự đoán? Cơ sở dự đoán?</p><Lines n={3} />
      <h3>2. Quan sát</h3>
      <p>Ghi hiện tượng quan sát được (màu, khí, kết tủa, nhiệt):</p><Lines n={4} />
      <h3>3. Giải thích</h3>
      {item.eqs.length > 0 && <p>Phương trình gợi ý để đối chiếu: {withSubscripts(item.eqs.join(' ; '))}</p>}
      <Lines n={3} />
      <h3>4. Kết nối và vận dụng</h3>
      {docOf(item).question && <p>{docOf(item).question}</p>}
      <Lines n={4} />
    </article>
  )
}
