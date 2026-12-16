import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SafetyBanner } from './index'

describe('SafetyBanner', () => {
  it('keeps the warning visible at level 2 and above, and omits it below', () => {
    expect(renderToStaticMarkup(<SafetyBanner level={1}>Thông tin</SafetyBanner>)).toBe('')
    expect(renderToStaticMarkup(<SafetyBanner level={2}>Chỉ quan sát mô phỏng.</SafetyBanner>)).toContain('Chỉ quan sát mô phỏng.')
    expect(renderToStaticMarkup(<SafetyBanner level={4}>Không tự thực hiện.</SafetyBanner>)).toContain('Không tự thực hiện.')
  })
})
