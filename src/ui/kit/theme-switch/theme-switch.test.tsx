import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { ThemeSwitch } from './index'

afterEach(() => vi.unstubAllGlobals())

it('defaults to light and reads a saved dark preference', () => {
  const light = renderToStaticMarkup(<ThemeSwitch />)
  expect(light).toContain('role="switch"')
  expect(light).not.toContain('checked=""')
  vi.stubGlobal('localStorage', { getItem: () => 'dark' })
  expect(renderToStaticMarkup(<ThemeSwitch />)).toContain('checked=""')
})
