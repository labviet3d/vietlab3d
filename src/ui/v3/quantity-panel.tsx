import { useEffect, useState } from 'react'
import type { Adjustable, AmountsOutput } from '../../contract'
import { withSubscripts } from '../formula'
import { Icon } from '../icons'
import { Button } from './button'
import { SliderRow } from './slider-row'

export { withSubscripts }
type Names = Record<string, { name: string }>
/** Công thức có chỉ số dưới, kèm tên IUPAC đúng như thẻ ghi nếu có (chưa duyệt); không có tên thì chỉ công thức. */
export const withName = (f: string, names: Names) => withSubscripts(f) + (names[f] ? ` (${names[f].name})` : '')
let namesCache: Names | null = null // bảng tên tải trễ (chỉ cần khi mở Lượng chất), không nằm trong gói đầu
function useNames(): Names {
  const [names, setNames] = useState<Names>(namesCache ?? {})
  useEffect(() => { if (!namesCache) import('../../data/substance-names.json').then((m) => { namesCache = m.default as Names; setNames(namesCache) }).catch(() => {}) }, [])
  return names
}
const nf = (n: number, digits = 2) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits }).format(n)

function Tile({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <div className="grid content-start gap-0.5 rounded-2xl bg-s2 p-3">
    <dt className="text-[0.8125rem] leading-tight text-ink-2">{label}{hint && <span className="block text-[0.75rem]">{hint}</span>}</dt>
    <dd className="m-0 font-semibold break-words text-ink">{children}</dd>
  </div>
}

/** Lượng chất v3: mỗi tham số một hàng (SliderRow), kết quả là thẻ chỉ số; mọi số dùng dấu phẩy. Toàn bộ số do lõi (amounts.ts) tính, giao diện không tính hóa học. */
export function QuantityPanel({ supported, reason, parameters, output, onChange, onReset }: {
  supported: boolean; reason?: string; parameters: Adjustable[] | null; output: AmountsOutput | null
  onChange: (id: string, value: number) => void; onReset: () => void
}) {
  const names = useNames()
  const ready = supported && parameters !== null && output !== null
  return <section className="quantity-panel v3-native grid gap-4 rounded-3xl bg-s1 p-4 text-ink" aria-labelledby="quantity-title">
    <header className="flex items-center justify-between gap-3">
      <h3 id="quantity-title" className="text-lg font-bold">Lượng chất</h3>
      {ready && <Button onPress={onReset}>Đặt lại</Button>}
    </header>
    {!ready
      ? <p role="status" className="flex items-start gap-2 text-ink-2"><span className="mt-0.5 shrink-0"><Icon name="khoa" size={20} /></span>{reason || 'Chưa có thông số được hỗ trợ cho thí nghiệm này.'}</p>
      : <>
        <div className="grid gap-3 rounded-2xl bg-s2 p-3">
          <h4 className="text-[0.8125rem] font-semibold text-ink-2">Chất tham gia</h4>
          {parameters.map((p) => <SliderRow key={p.id} label={p.label} unit={p.unit} min={p.min} max={p.max} step={p.step} defaultValue={p.default}
            value={output.values[p.id]} onChange={(v) => onChange(p.id, v)} />)}
        </div>
        <p className="text-[0.8125rem] text-ink-2">Mô phỏng gần đúng để học, không phải số đo thật. Khoảng điều chỉnh là giá trị minh họa, chờ giáo viên duyệt.</p>
        <div className="quantity-panel__results grid gap-3" aria-live="polite">
          <h4 className="text-[0.9375rem] font-bold">Kết quả mô phỏng · sau phản ứng</h4>
          <p className="rounded-2xl border border-accent bg-sel px-3 py-2 font-semibold">{withSubscripts(output.visual.phenomena.join(' ')) || 'Không có hiện tượng được ghi nhận.'}</p>
          <dl className="grid grid-cols-2 gap-2">
            <Tile label="Chất hết trước" hint="chất giới hạn">{output.results.limiting ? withName(output.results.limiting, names) : 'Không có'}</Tile>
            <Tile label="Chất còn thừa" hint="chất dư">{output.results.excess ? `${withName(output.results.excess.f, names)} · ${nf(output.results.excess.massG)} g` : 'Không còn'}</Tile>
            <Tile label="Lượng khí">{!output.results.gasMl ? 'Không tạo khí' : `${nf(output.results.gasMl)} mL`}</Tile>
            <Tile label="Kết tủa / chất rắn bám">{!output.results.precipitateG ? 'Không có' : `${nf(output.results.precipitateG)} g`}</Tile>
          </dl>
        </div>
        <details className="rounded-2xl bg-s2 px-3">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Sản phẩm và ghi chú mô hình</summary>
          <ul className="grid gap-1 pb-2">{output.results.products.map((pr, i) => <li key={`${pr.f}-${pr.role}-${i}`}>{withSubscripts(pr.f)}: {nf(pr.massG)} g</li>)}</ul>
          {output.notes.map((n) => <p key={n} className="pb-2 text-[0.875rem] text-ink-2">{n}</p>)}
        </details>
      </>}
  </section>
}
