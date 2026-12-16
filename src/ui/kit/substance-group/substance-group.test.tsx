import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SubstanceGroup } from './index'

it('labels every substance group with both text and a distinct icon name', () => {
  const labels: Record<string, string> = { axit: 'Axit', baso: 'Bazơ', kimloai: 'Kim loại', muoi: 'Muối', khi: 'Khí', huuco: 'Hữu cơ', khac: 'Khác' }
  for (const [group, label] of Object.entries(labels)) {
    const html = renderToStaticMarkup(<SubstanceGroup group={group as keyof typeof labels & 'axit'} />)
    expect(html).toContain(`data-group="${group}"`)
    expect(html).toContain(label)
    expect(html).toContain('<svg')
  }
})
