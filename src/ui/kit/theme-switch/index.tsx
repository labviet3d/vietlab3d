import { useEffect, useState } from 'react'
import { Switch } from 'react-aria-components'

const KEY = 'cq-theme'
const readDark = () => { try { return localStorage.getItem(KEY) === 'dark' } catch { return false } }

export function ThemeSwitch() {
  const [dark, setDark] = useState(readDark)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  const change = (value: boolean) => {
    setDark(value)
    try { localStorage.setItem(KEY, value ? 'dark' : 'light') } catch { /* chỉ giữ lựa chọn trong phiên hiện tại */ }
  }
  return <Switch className="kit-theme-switch" isSelected={dark} onChange={change}>
    <span>Giao diện tối</span><span className="kit-theme-switch__track" aria-hidden="true"><span /></span>
  </Switch>
}
