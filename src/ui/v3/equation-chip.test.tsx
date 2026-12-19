import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getLibraryItems } from '../library-data'
import { EquationChip, equationOf } from './equation-chip'

describe('chip phương trình trên sân khấu', () => {
  const items = getLibraryItems()
  it('chỉ hiện phương trình đã cân bằng của chính thẻ; thẻ không có thì không render', () => {
    let shown = 0
    for (const it of items) {
      const html = renderToStaticMarkup(<EquationChip item={it} />)
      if (equationOf(it)) { shown++; expect(html, it.code).toContain('data-eq-chip') } else expect(html, it.code).toBe('')
    }
    expect(shown).toBeGreaterThan(60)
  })
  it('công thức có chỉ số dưới và điện tích', () => {
    const it = items.find((x) => x.eqs[0]?.includes('2+') && equationOf(x))!
    expect(equationOf(it)).toMatch(/<sub>|<sup>/)
  })
})
