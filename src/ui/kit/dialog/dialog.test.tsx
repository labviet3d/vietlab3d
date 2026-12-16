import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { KitDialog } from './index'

it('keeps a closed dialog out of the accessibility tree', () => {
  const html = renderToStaticMarkup(<KitDialog isOpen={false} onOpenChange={() => {}} title="Xác nhận">Nội dung</KitDialog>)
  expect(html).not.toContain('Xác nhận')
})
