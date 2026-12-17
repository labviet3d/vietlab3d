// Danh mục dụng cụ: đọc nguyên từ apparatus.json (tên, công dụng, cách dùng, lỗi thường gặp, an toàn); mục nào thiếu trường thì không hiện trường đó.
import apparatus from '../data/apparatus.json'
import './apparatus-tab.css'

interface Item { id: string; vi: string; intl?: string; svg?: string; use?: string; how?: string; err?: string; safe?: string }
const ITEMS = apparatus as Item[]

export function ApparatusTab() {
  return (
    <section aria-labelledby="apparatus-title">
      <h2 id="apparatus-title">Dụng cụ thí nghiệm</h2>
      <p className="muted">{ITEMS.length} dụng cụ. Bấm vào tên để xem cách dùng và lưu ý an toàn.</p>
      <ul className="apparatus-grid">
        {ITEMS.map((a) => (
          <li key={a.id} className="apparatus-card">
            {a.svg && <span className="apparatus-card__icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: a.svg }} />}
            <div>
              <h3>{a.vi}{a.intl && <small> · {a.intl}</small>}</h3>
              {a.use && <p>{a.use}</p>}
              {(a.how || a.err || a.safe) && <details><summary>Cách dùng và an toàn</summary>
                {a.how && <p><strong>Cách dùng:</strong> {a.how}</p>}
                {a.err && <p><strong>Lỗi thường gặp:</strong> {a.err}</p>}
                {a.safe && <p><strong>An toàn:</strong> {a.safe}</p>}
              </details>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
