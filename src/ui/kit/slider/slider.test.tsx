import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { KitSlider } from './index'

describe('KitSlider', () => {
  it('exposes a labeled range and supports disabled/error states', () => {
    const html = renderToStaticMarkup(<KitSlider label="Thời gian" minValue={0} maxValue={60} value={24} />)
    expect(html).toContain('type="range"')
    expect(html).toContain('aria-label="Thời gian"')
    expect(html).toContain('aria-valuetext="24"')
    const disabled = renderToStaticMarkup(<KitSlider label="Tốc độ" minValue={1} maxValue={3} isDisabled />)
    expect(disabled).toContain('disabled=""')
    const invalid = renderToStaticMarkup(<KitSlider label="Thời gian" minValue={0} maxValue={60} error="Giá trị không hợp lệ" />)
    expect(invalid).toContain('role="alert"')
  })
})
