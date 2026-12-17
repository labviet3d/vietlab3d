import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { KitButton } from './index'

describe('KitButton', () => {
  it('renders variants and supports disabled and pending states accessibly', () => {
    expect(renderToStaticMarkup(<KitButton variant="primary">Lưu</KitButton>)).toContain('kit-button--primary')
    const disabled = renderToStaticMarkup(<KitButton isDisabled>Tiếp tục</KitButton>)
    expect(disabled).toContain('disabled=""')
    const pending = renderToStaticMarkup(<KitButton isPending>Lưu</KitButton>)
    expect(pending).toContain('aria-disabled="true"')
    expect(pending).toContain('Đang xử lý')
  })
})
