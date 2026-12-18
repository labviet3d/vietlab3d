import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getLibraryItems } from '../library-data'
import { AppV3 } from './app'
import { PathTab } from './path-tab'

describe('khung ứng dụng v3', () => {
  const html = renderToStaticMarkup(<AppV3 />)
  it('thanh bên đủ 7 mục; thanh dưới 4 mục chính + Thêm; Lộ trình là màn vào', () => {
    expect((html.match(/id="tab-[a-z]+"/g) ?? []).length).toBe(7)
    const bottom = html.slice(html.indexOf('aria-label="Điều hướng chính"'))
    expect(bottom.match(/min-h-14/g)?.length).toBe(5)
    expect(bottom).toContain('Thêm'); expect(html).toContain('Lộ trình học')
  })
  it('công tắc sáng/tối có nhãn đọc được', () => { expect(html).toMatch(/aria-label="Chuyển sang giao diện (tối|sáng)"/) })
})

describe('Lộ trình', () => {
  const html = renderToStaticMarkup(<PathTab onOpen={() => {}} onLibrary={() => {}} />)
  const g10 = getLibraryItems().filter((i) => i.grade === 10)
  it('liệt kê đủ thẻ của lớp 10 theo dữ liệu, mỗi thẻ một lần, KHÔNG khóa thẻ nào', () => {
    expect((html.match(/<li>/g) ?? []).length).toBe(g10.length)
    expect(html).not.toContain('disabled=""')
    for (const i of g10) expect(html).toContain(i.name.replace(/&/g, '&amp;'))
  })
  it('có "0 trên N", nút chính Bắt đầu và nút phụ Chọn thí nghiệm; thẻ mức >=2 có nhãn mức', () => {
    expect(html).toContain(`0 trên ${g10.length}`); expect(html).toContain('Bắt đầu'); expect(html).toContain('Chọn thí nghiệm')
    expect(html).toContain('Mức 2 · Cần giám sát')
  })
})

describe('thẻ tiếp theo của Lộ trình', () => {
  it('nút chính ưu tiên thẻ mức 1 đầu tiên của lớp 10', () => {
    const first1 = getLibraryItems().filter((i) => i.grade === 10 && i.level === 1)[0]
    const html = renderToStaticMarkup(<PathTab onOpen={() => {}} onLibrary={() => {}} />)
    expect(html).toContain(`Bắt đầu: ${first1.name.replace(/&/g, '&amp;')}`)
  })
})
