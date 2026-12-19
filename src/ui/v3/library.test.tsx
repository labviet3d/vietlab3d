import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LibraryV3 } from './library'

describe('Thư viện v3', () => {
  const html = renderToStaticMarkup(<LibraryV3 onOpen={() => {}} onOpenBench={() => {}} />)
  it('110 thẻ, mỗi thẻ đúng một lần khi không lọc; nhãn nhóm Acid/Base; thẻ là nút bấm', () => {
    expect((html.match(/<li><button/g) ?? []).length).toBe(110)
    expect(html).toContain('Acid'); expect(html).toContain('Base'); expect(html).toContain('110 / 110 thí nghiệm')
  })
  it('mọi thẻ có LevelTag (mức 1–4) và trạng thái; có ô tìm kiếm', () => {
    expect((html.match(/Mức [1-4] · /g) ?? []).length).toBeGreaterThanOrEqual(110)
    expect(html).toContain('type="search"'); expect(html).toContain('Chưa học')
  })
  it('không lộ mã enum thô', () => { expect(html).not.toMatch(/SAFE_DEMO|SUPERVISED|VIRTUAL_ONLY|HIGH_RISK/) })
})
