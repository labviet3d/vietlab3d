import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import { Shell, TABS } from './shell'
import { Worksheet } from './worksheet'
import { STEPS, Steps } from './steps'

const ITEM = (raw as LibraryItem[])[0]

describe('Shell', () => {
  it('có 6 tab, tab đầu được chọn, hiển thị đủ 110 thí nghiệm', () => {
    const html = renderToStaticMarkup(<Shell />)
    expect(TABS).toHaveLength(6)
    expect(html.match(/role="tab"/g)).toHaveLength(6)
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('110 / 110 thí nghiệm')
    expect(html).toContain('Bàn thí nghiệm 3D')
  })

  it('mở trang xem kit bằng ?kit', () => {
    vi.stubGlobal('window', { location: { search: '?kit' } })
    try {
      const html = renderToStaticMarkup(<Shell />)
      expect(html).toContain('Linh kiện phòng thí nghiệm')
      expect(html).toContain('Chỉ quan sát mô phỏng. Không tự tiến hành thí nghiệm này.')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('Steps', () => {
  it('5 bước, 4 phương án dự đoán thật theo thẻ; chỉ bước Dự đoán mở khi chưa khóa', () => {
    const html = renderToStaticMarkup(<Steps item={ITEM} />)
    expect(STEPS).toHaveLength(5)
    expect(html.match(/<button[^>]*disabled=""[^>]*>\d\./g)).toHaveLength(4)
    expect(html).toContain('Khóa dự đoán')
    expect(html.match(/name="predict"/g)).toHaveLength(4)
  })
})

describe('Worksheet', () => {
  it('có tên, mã, đủ 4 phần, và cảnh báo khi mức ≥3', () => {
    const html = renderToStaticMarkup(<Worksheet item={ITEM} />)
    expect(html).toContain(ITEM.name)
    expect(html).toContain(ITEM.code)
    expect(html.match(/<h3>/g)).toHaveLength(4)
    expect(ITEM.level >= 3).toBe(html.includes('CHỈ MÔ PHỎNG'))
  })
})

describe('Cu + HNO₃ trong Thư viện', () => {
  it('hai mục NS-008/009 tồn tại để mở bàn 3D', () => {
    const codes = (raw as LibraryItem[]).map((i) => i.code)
    expect(codes).toContain('HH11-NS-008')
    expect(codes).toContain('HH11-NS-009')
  })
})
