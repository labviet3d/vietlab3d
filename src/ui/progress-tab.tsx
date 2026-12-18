import { useEffect, useState } from 'react'
import { clearRecords, listRecords, summarize } from './progress'
import type { ProgressRecord } from './progress'
import { Button } from './v3/button'
import { CARD, PAGE } from './v3/classes'

const pct = (v: number | null) => (v === null ? 'chưa có' : `${Math.round(v * 100)}%`)

export function ProgressTab() {
  const [rs, setRs] = useState<ProgressRecord[] | null>(null)
  useEffect(() => { listRecords().then(setRs) }, [])
  if (!rs) return <p role="status">Đang tải…</p>
  const s = summarize(rs)
  return (
    <section aria-label="Tiến độ" className={PAGE}>
      <h2 className="text-2xl font-bold">Tiến độ học tập</h2>
      <p className="text-ink-2">Lưu ngay trên máy này (IndexedDB), không gửi đi đâu.</p>
      <dl className="grid grid-cols-2 gap-3 min-[900px]:grid-cols-4">
        <div className="rounded-2xl bg-s1 p-3"><dt className="text-[0.875rem] text-ink-2">Thí nghiệm đã xem</dt><dd className="m-0 text-3xl font-bold tabular-nums">{s.viewed}</dd></div>
        <div className="rounded-2xl bg-s1 p-3"><dt className="text-[0.875rem] text-ink-2">Dự đoán đã khóa</dt><dd className="m-0 text-3xl font-bold tabular-nums">{s.predictions}</dd></div>
        <div className="rounded-2xl bg-s1 p-3"><dt className="text-[0.875rem] text-ink-2">Dự đoán đúng</dt><dd className="m-0 text-3xl font-bold tabular-nums">{pct(s.predictionRate)}</dd></div>
        <div className="rounded-2xl bg-s1 p-3"><dt className="text-[0.875rem] text-ink-2">Điểm luyện tập</dt><dd className="m-0 text-3xl font-bold tabular-nums">{pct(s.practiceRate)}</dd></div>
      </dl>
      {rs.length > 0 && (
        <div className="overflow-x-auto rounded-3xl bg-s1 p-3"><table className="w-full border-collapse text-left">
          <caption className="pb-2 text-left text-lg font-bold">Hoạt động gần đây</caption>
          <thead><tr className="border-b border-line text-ink-2"><th scope="col" className="p-2 font-semibold">Thời gian</th><th scope="col" className="p-2 font-semibold">Thí nghiệm</th><th scope="col" className="p-2 font-semibold">Hoạt động</th></tr></thead>
          <tbody>
            {[...rs].sort((a, b) => b.ts - a.ts).slice(0, 50).map((r, i) => (
              <tr key={i} className="border-b border-line align-top">
                <td className="p-2">{new Date(r.ts).toLocaleString('vi-VN')}</td><td className="p-2">{r.name}</td>
                <td className="p-2">{r.type === 'view' ? 'Đã xem' : r.type === 'predict'
                  ? `Dự đoán: ${r.choice}${r.correct === null ? '' : r.correct ? ' (đúng)' : ' (chưa đúng)'}` : `Luyện tập: ${r.score}/${r.total}`}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <div><Button onPress={() => { if (confirm('Xóa toàn bộ tiến độ trên máy này?')) clearRecords().then(() => setRs([])) }}>Xóa dữ liệu</Button></div>
    </section>
  )
}
