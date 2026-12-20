import amounts from '../../data/amounts.json'
import library from '../../data/library-lite.json'
import names from '../../data/substance-names.json'
import scenes from '../../data/scenes.json'

type Row = { name: string; total: number; done: number; note?: string }

/** Bảng dữ liệu do tác giả đề xuất, CHƯA giáo viên duyệt (đếm từ cờ trong dữ liệu; mục không có cờ coi là chưa duyệt). */
export function unreviewedRows(): Row[] {
  const lib = library as { groupReviewed?: boolean }[]
  const nm = Object.values(names as Record<string, { reviewed?: boolean }>)
  const sc = Object.values(scenes as Record<string, { csq?: string; csqReviewed?: boolean }>).filter((s) => s.csq)
  const am = amounts as { cards: Record<string, unknown>; constants?: Record<string, unknown> }
  return [
    { name: 'Nhóm chất của thẻ', total: lib.length, done: lib.filter((i) => i.groupReviewed).length },
    { name: 'Tên chất (danh pháp)', total: nm.length, done: nm.filter((n) => n.reviewed).length },
    { name: 'Khoảng giá trị thanh trượt lượng chất', total: Object.keys(am.cards).length, done: 0, note: 'không có cờ duyệt trong dữ liệu' },
    { name: 'Hằng số tham chiếu (Ka, Kb, E°…)', total: Object.keys(am.constants ?? {}).length, done: 0, note: 'chưa đối chiếu SGK' },
    { name: 'Hiệu ứng hậu quả mức ≥3 (csq: khói, lóe, ăn mòn)', total: sc.length, done: sc.filter((s) => s.csqReviewed).length },
    { name: 'Kiểu kết tủa, kiểu bọt khí, hướng electron/ion', total: 0, done: 0, note: 'hình minh họa, không có cờ duyệt; giáo viên xem video 2D để góp ý' },
  ]
}

export default function Unreviewed() {
  const rows = unreviewedRows()
  return (
    <div className="overflow-x-auto rounded-3xl bg-s1 p-3"><table className="w-full border-collapse text-left">
      <caption className="pb-2 text-left text-ink-2">Dữ liệu do tác giả đề xuất; mục “chưa duyệt” cần giáo viên xác nhận trước khi dùng như kiến thức chính thức.</caption>
      <thead><tr className="border-b border-line text-ink-2"><th scope="col" className="p-2">Dữ liệu</th><th scope="col" className="p-2">Tổng</th><th scope="col" className="p-2">Đã duyệt</th><th scope="col" className="p-2">Chưa duyệt</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.name} className="border-b border-line align-top">
        <td className="p-2">{r.name}{r.note && <span className="block text-[0.875rem] text-ink-2">{r.note}</span>}</td>
        <td className="p-2">{r.total || '—'}</td><td className="p-2">{r.done}</td>
        <td className="p-2 font-semibold">{r.total ? r.total - r.done : 'chưa duyệt'}</td></tr>)}</tbody>
    </table></div>
  )
}
