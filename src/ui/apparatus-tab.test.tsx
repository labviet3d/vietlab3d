import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import apparatus from '../data/apparatus.json'
import { ApparatusTab } from './apparatus-tab'

describe('ApparatusTab', () => {
  it('hiện đủ dụng cụ trong dữ liệu, mỗi cái đúng một thẻ', () => {
    const html = renderToStaticMarkup(<ApparatusTab />)
    expect((html.match(/class="apparatus-card"/g) ?? []).length).toBe((apparatus as unknown[]).length)
    expect(html).toContain('Ống nghiệm')
  })
})
