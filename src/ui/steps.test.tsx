import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getLibraryItems } from './library-data'
import { Steps } from './steps'

describe('Steps · quan sát', () => {
  it('chưa dự đoán thì chỉ mời dự đoán, không báo khớp/chưa khớp', () => {
    const html = renderToStaticMarkup(<Steps item={getLibraryItems()[0]} />)
    expect(html).not.toContain('chưa khớp')
    expect(html).not.toContain('Dự đoán của em khớp')
  })
})
