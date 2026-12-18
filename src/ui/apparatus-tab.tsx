// Danh mục dụng cụ: đọc nguyên từ apparatus.json (tên, công dụng, cách dùng, lỗi thường gặp, an toàn); mục nào thiếu trường thì không hiện trường đó.
import apparatus from '../data/apparatus.json'
import { PAGE } from './v3/classes'

interface Item { id: string; vi: string; intl?: string; svg?: string; use?: string; how?: string; err?: string; safe?: string }
const ITEMS = apparatus as Item[]

export function ApparatusTab() {
  return (
    <section aria-labelledby="apparatus-title" className={`${PAGE} max-w-6xl`}>
      <h2 id="apparatus-title" className="text-2xl font-bold">Dụng cụ thí nghiệm</h2>
      <p className="text-ink-2">{ITEMS.length} dụng cụ. Bấm vào tên để xem cách dùng và lưu ý an toàn.</p>
      <ul className="grid gap-3 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3">
        {ITEMS.map((a) => (
          <li key={a.id} data-card="apparatus" className="flex min-w-0 gap-3 rounded-3xl bg-s1 p-4">
            {a.svg && <span className="shrink-0 text-accent" aria-hidden="true" dangerouslySetInnerHTML={{ __html: a.svg }} />}
            <div>
              <h3 className="font-bold">{a.vi}{a.intl && <small className="font-normal text-ink-2"> · {a.intl}</small>}</h3>
              {a.use && <p className="py-1">{a.use}</p>}
              {(a.how || a.err || a.safe) && <details><summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Cách dùng và an toàn</summary>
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
