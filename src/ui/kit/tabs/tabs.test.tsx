import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { KitTabs } from './index'

it('renders accessible tabs and linked panels, including disabled state', () => {
  const html = renderToStaticMarkup(<KitTabs label="Nhật ký" items={[
    { id: 'observe', label: 'Quan sát', content: 'Ghi nhận hiện tượng' },
    { id: 'conclude', label: 'Kết luận', content: 'Nội dung khóa', isDisabled: true },
  ]} />)
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Nhật ký"|aria-label="Nhật ký"[^>]*role="tablist"/)
  expect(html).toContain('role="tab"')
  expect(html).toContain('role="tabpanel"')
  expect(html).toContain('aria-disabled="true"')
})
