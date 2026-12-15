import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Shell, TABS } from './shell'
import { STEPS, Steps } from './steps'

describe('Shell', () => {
  it('có 6 tab, tab đầu được chọn, hiển thị đủ 110 thí nghiệm', () => {
    const html = renderToStaticMarkup(<Shell />)
    expect(TABS).toHaveLength(6)
    expect(html.match(/role="tab"/g)).toHaveLength(6)
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('110 / 110 thí nghiệm')
    expect(html).toContain('Bàn thí nghiệm 3D')
  })
})

describe('Steps', () => {
  it('5 bước; chỉ bước Dự đoán mở khi chưa khóa; nút khóa tắt khi chưa chọn', () => {
    const html = renderToStaticMarkup(<Steps title="x" sample={false} />)
    expect(STEPS).toHaveLength(5)
    expect(html.match(/<button[^>]*disabled=""[^>]*>\d\./g)).toHaveLength(4)
    expect(html).toContain('Khóa dự đoán')
    expect(html).toContain('dữ liệu mẫu')
  })
})
