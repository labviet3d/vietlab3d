import { useEffect, useState } from 'react'
import { clearRecords, listRecords, summarize } from './progress'
import type { ProgressRecord } from './progress'

const pct = (v: number | null) => (v === null ? 'chưa có' : `${Math.round(v * 100)}%`)

export function ProgressTab() {
  const [rs, setRs] = useState<ProgressRecord[] | null>(null)
  useEffect(() => { listRecords().then(setRs) }, [])
  if (!rs) return <p role="status">Đang tải…</p>
  const s = summarize(rs)
  return (
    <section aria-label="Tiến độ">
      <h2>Tiến độ học tập</h2>
      <p className="muted">Lưu ngay trên máy này (IndexedDB), không gửi đi đâu.</p>
      <dl className="stats">
        <div><dt>Thí nghiệm đã xem</dt><dd>{s.viewed}</dd></div>
        <div><dt>Dự đoán đã khóa</dt><dd>{s.predictions}</dd></div>
        <div><dt>Dự đoán đúng</dt><dd>{pct(s.predictionRate)}</dd></div>
        <div><dt>Điểm luyện tập</dt><dd>{pct(s.practiceRate)}</dd></div>
      </dl>
      {rs.length > 0 && (
        <table>
          <caption>Hoạt động gần đây</caption>
          <thead><tr><th scope="col">Thời gian</th><th scope="col">Thí nghiệm</th><th scope="col">Hoạt động</th></tr></thead>
          <tbody>
            {[...rs].sort((a, b) => b.ts - a.ts).slice(0, 50).map((r, i) => (
              <tr key={i}>
                <td>{new Date(r.ts).toLocaleString('vi-VN')}</td><td>{r.name}</td>
                <td>{r.type === 'view' ? 'Đã xem' : r.type === 'predict'
                  ? `Dự đoán: ${r.choice}${r.correct === null ? '' : r.correct ? ' (đúng)' : ' (chưa đúng)'}` : `Luyện tập: ${r.score}/${r.total}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" onClick={() => { if (confirm('Xóa toàn bộ tiến độ trên máy này?')) clearRecords().then(() => setRs([])) }}>Xóa dữ liệu</button>
    </section>
  )
}
