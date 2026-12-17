import type { Adjustable, AmountsOutput } from '../../contract'
import { I18nProvider } from 'react-aria-components'
import { useEffect, useState } from 'react'
import { KitSlider } from '../kit/slider'
import './quantity-panel.css'

const SUB = '₀₁₂₃₄₅₆₇₈₉'
/** Hiển thị công thức/ghi chú từ lõi với chỉ số dưới (CuSO4 → CuSO₄); chỉ đổi chữ số đứng liền sau chữ cái hoặc ngoặc đóng. */
export const withSubscripts = (text: string) => text.replace(/(?<=[A-Za-z)\]])\d+/g, (d) => [...d].map((c) => SUB[+c]).join(''))
type Names = Record<string, { name: string }>
/** Công thức có chỉ số dưới, kèm tên IUPAC đúng như thẻ ghi nếu có (chưa duyệt); không có tên thì chỉ công thức. */
export const withName = (f: string, names: Names) => withSubscripts(f) + (names[f] ? ` (${names[f].name})` : '')
// Bảng tên tải trễ (chỉ cần khi mở Lượng chất), không nằm trong gói đầu.
let namesCache: Names | null = null
function useNames(): Names {
  const [names, setNames] = useState<Names>(namesCache ?? {})
  useEffect(() => { if (!namesCache) import('../../data/substance-names.json').then((m) => { namesCache = m.default as Names; setNames(namesCache) }).catch(() => {}) }, [])
  return names
}
const numberVi = (n: number, digits = 2) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits }).format(n)

export function QuantityPanel({ supported, reason, parameters, output, onChange, onReset }: {
  supported: boolean
  reason?: string
  parameters: Adjustable[] | null
  output: AmountsOutput | null
  onChange: (id: string, value: number) => void
  onReset: () => void
}) {
  const names = useNames()
  const ready = supported && parameters !== null && output !== null
  return <I18nProvider locale="vi-VN"><section className="quantity-panel" aria-labelledby="quantity-title">
    <header className="quantity-panel__heading"><h3 id="quantity-title">Lượng chất</h3>
      <p>Mô phỏng gần đúng để học, không phải số đo thật.</p></header>
    <p className="quantity-panel__disclaimer">Khoảng điều chỉnh và lượng mặc định là giá trị minh họa, chờ giáo viên duyệt.</p>
    {!ready ? <p className="quantity-panel__empty" role="status">{reason || 'Chưa có thông số được hỗ trợ cho thí nghiệm này.'}</p> : <>
      <p className="quantity-panel__hint">Kéo thanh hoặc nhập số; cả hai cùng đổi một giá trị.</p>
      <fieldset className="quantity-panel__fields">
        <legend className="sr-only">Thông số lượng chất</legend>
        {parameters.map((parameter) => <div className="quantity-panel__parameter" key={parameter.id}>
          <KitSlider label={`${parameter.label} (${parameter.unit})`} minValue={parameter.min} maxValue={parameter.max}
            step={parameter.step} value={output.values[parameter.id]} onChange={(value) => onChange(parameter.id, value)} />
          <label className="quantity-panel__number">Giá trị bằng số
            <span className="quantity-panel__number-control"><input type="number" min={parameter.min} max={parameter.max}
              step={parameter.step} value={output.values[parameter.id]} aria-label={`${parameter.label} (${parameter.unit})`}
              onChange={(event) => { const value = event.currentTarget.valueAsNumber; if (Number.isFinite(value)) onChange(parameter.id, value) }} />
              <span>{parameter.unit}</span></span>
            <small>Mặc định minh họa: {numberVi(parameter.default)} {parameter.unit}</small>
          </label>
        </div>)}
        <button type="button" className="quantity-panel__reset" onClick={onReset}>Đặt lại</button>
      </fieldset>
      <h4 className="quantity-panel__result-title">Kết quả mô phỏng · sau phản ứng</h4>
      <dl className="quantity-panel__results" aria-label="Kết quả mô phỏng" aria-live="polite">
        <div><dt>Chất hết trước<small>(chất giới hạn) Phản ứng dừng khi chất này hết.</small></dt><dd>{output.results.limiting ? withName(output.results.limiting, names) : 'Không có'}</dd></div>
        <div><dt>Chất còn thừa<small>(chất dư) Còn lại sau khi phản ứng dừng.</small></dt><dd>{output.results.excess ? `${withName(output.results.excess.f, names)} · ${numberVi(output.results.excess.massG)} g` : 'Không có'}</dd></div>
        <div><dt>Lượng khí</dt><dd>{!output.results.gasMl ? 'Không tạo khí' : `${numberVi(output.results.gasMl)} mL`}</dd></div>
        <div><dt>Kết tủa / chất rắn bám</dt><dd>{!output.results.precipitateG ? 'Không có' : `${numberVi(output.results.precipitateG)} g`}</dd></div>
        <div><dt>Hiện tượng</dt><dd>{withSubscripts(output.visual.phenomena.join(' ')) || 'Không có hiện tượng được ghi nhận.'}</dd></div>
      </dl>
      <details className="quantity-panel__details"><summary>Sản phẩm và ghi chú mô hình</summary>
        <ul>{output.results.products.map((product, index) => <li key={`${product.f}-${product.role}-${index}`}>{withSubscripts(product.f)}: {numberVi(product.massG)} g</li>)}</ul>
        {output.notes.map((note) => <p key={note}>{note}</p>)}
      </details>
    </>}
  </section></I18nProvider>
}
