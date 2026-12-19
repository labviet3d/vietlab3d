import type { Adjustable, AmountsOutput } from '../../contract'
import type { LibraryItem } from '../../contract'
import { adjustables, amountSupport, computeWith } from '../../core/amounts'
import libraryLite from '../../data/library-lite.json'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { QuantityPanel } from './index'

// Deliberately fake fixture; tests only verify display/locking, never chemistry.
const FAKE_PARAMETER_FOR_TEST_ONLY: Adjustable = { id: 'fake-mass', label: 'Khối lượng giả', unit: 'g', min: 1, max: 5, step: 0.5, default: 2 }
const FAKE_OUTPUT_FOR_TEST_ONLY: AmountsOutput = {
  values: { 'fake-mass': 2 }, clamped: {}, ignored: [],
  results: {
    limiting: 'Chất giả A', excess: { f: 'Chất giả B', mol: 0.1, massG: 2 }, extentMol: 0.2,
    consumed: { 'Chất giả A': 0.2 }, products: [{ f: 'Sản phẩm giả C', mol: 0.2, massG: 4, role: 'dissolved' }],
    gasMl: 123, precipitateG: 0.4,
  },
  visual: { finished: true, occurs: true, solidRemainingFrac: 0.5, gasMl: 123, solutionColor: '#ffffff', precipitateFrac: 0.4, liquidFrac: 0.5, phenomena: ['Dữ liệu giả: quan sát mẫu'] },
  notes: ['Dữ liệu giả chỉ dùng trong test.'],
}

describe('QuantityPanel', () => {
  it('renders core-provided values for an allowed card without computing them', () => {
    const html = renderToStaticMarkup(<QuantityPanel supported reason="" parameters={[FAKE_PARAMETER_FOR_TEST_ONLY]}
      output={FAKE_OUTPUT_FOR_TEST_ONLY} onChange={vi.fn()} onReset={vi.fn()} />)
    expect(html).toContain('Lượng chất')
    expect(html).toContain('Khối lượng giả')
    expect(html).toContain('Chất hết trước')
    expect(html).toContain('Chất giả A')
    expect(html).toContain('Mô phỏng gần đúng để học, không phải số đo thật')
    expect(html).toContain('giá trị minh họa, chờ giáo viên duyệt')
    expect(html).not.toContain('disabled=""')
  })

  it.each(['Chỉ SAFE_DEMO', 'Thí nghiệm chưa có mô hình'])('shows the reason and no slider for unsupported cards: %s', (reason) => {
    const html = renderToStaticMarkup(<QuantityPanel supported={false} reason={reason} parameters={null} output={null}
      onChange={vi.fn()} onReset={vi.fn()} />)
    expect(html).toContain(reason)
    expect(html).not.toContain('type="range"')
    expect(html).not.toContain('type="number"')
  })

  it('does not invent model values when the core returns null', () => {
    const html = renderToStaticMarkup(<QuantityPanel supported onChange={vi.fn()} onReset={vi.fn()} parameters={null} output={null} />)
    expect(html).toContain('Chưa có thông số được hỗ trợ')
    expect(html).not.toContain('type="range"')
  })

  it('shows controls only for the eighteen level-one (SAFE_DEMO) cards supported by the deterministic core', () => {
    const items = libraryLite as unknown as LibraryItem[]
    const supported = items.filter((item) => amountSupport(item).supported).map((item) => item.code).sort()
    const levelOne = items.filter((item) => item.level === 1 && item.label === 'SAFE_DEMO').map((item) => item.code).sort()
    expect(levelOne).toHaveLength(18)
    expect(supported).toEqual(levelOne) // đúng 18 thẻ mức 1; mọi thẻ mức ≥2 khóa
    for (const item of items) {
      const support = amountSupport(item), parameters = adjustables(item), output = computeWith(item)
      const html = renderToStaticMarkup(<QuantityPanel supported={support.supported} reason={support.reason}
        parameters={parameters} output={output} onChange={vi.fn()} onReset={vi.fn()} />)
      expect(html.includes('type="range"')).toBe(support.supported)
      if (!support.supported) expect(html).toContain(support.reason)
    }
  })
})

import { withSubscripts } from './index'
describe('withSubscripts', () => {
  it('chỉ đổi chữ số liền sau chữ cái/ngoặc; giữ nguyên số khác', () => {
    expect(withSubscripts('CuSO4 hết; Ca(OH)2; CO2: 49.6 mL (25 °C); ống 2')).toBe('CuSO₄ hết; Ca(OH)₂; CO₂: 49.6 mL (25 °C); ống 2')
    expect(withSubscripts('C6H8O7')).toBe('C₆H₈O₇')
  })
})

import { withName } from './index'
import names from '../../data/substance-names.json'
describe('withName', () => {
  it('kèm tên IUPAC của thẻ khi có, chỉ công thức khi không', () => {
    expect(withName('CuSO4', names)).toBe('CuSO₄ (copper(II) sulfate)')
    expect(withName('Zn', names)).toBe('Zn')
  })
})
