import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { KitCard } from './index'

it('renders semantic content without inventing an interactive role', () => {
  const html = renderToStaticMarkup(<KitCard title="Điểm đến" description="Mô phỏng phản ứng">Mức 2</KitCard>)
  expect(html).toContain('<article')
  expect(html).toContain('<h3>Điểm đến</h3>')
  expect(html).toContain('Mức 2')
  expect(html).not.toContain('role="button"')
})
