import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { KitProgress } from './index'

describe('KitProgress', () => {
  it('announces determinate and indeterminate progress', () => {
    const done = renderToStaticMarkup(<KitProgress label="Tiến độ" value={40} />)
    expect(done).toContain('role="progressbar"')
    expect(done).toContain('aria-valuenow="40"')
    expect(done).toContain('40%')
    const waiting = renderToStaticMarkup(<KitProgress label="Đang tải" />)
    expect(waiting).toContain('aria-label="Đang tải"')
    expect(waiting).not.toContain('aria-valuenow=')
    expect(waiting).toContain('Đang thực hiện')
  })
})
