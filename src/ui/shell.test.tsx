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
    expect(html).toContain('Bàn thí nghiệm')
    expect(html).toContain('chờ giáo viên duyệt')
  })

  it('mở trang xem kit bằng ?kit', () => {
    vi.stubGlobal('window', { location: { search: '?kit' } })
    try {
      const html = renderToStaticMarkup(<Shell />)
      expect(html).toContain('Đang mở bộ linh kiện')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('Steps', () => {
  it('hiển thị trạng thái tải trong hồ sơ khi tài liệu chưa được nạp', () => {
    const html = renderToStaticMarkup(<Steps item={ITEM} />)
    expect(STEPS).toHaveLength(5)
    expect(html).toContain('Đang tải hồ sơ thí nghiệm')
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
