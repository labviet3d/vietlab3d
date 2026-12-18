import { useEffect, useState } from 'react'
import { IconButton } from './button'

const KEY = 'cq-theme'
const read = () => { try { return localStorage.getItem(KEY) === 'dark' } catch { return false } }

/** Công tắc sáng/tối: sáng là mặc định; lựa chọn lưu cục bộ (cùng khóa với bản cũ), data-theme đặt sớm ở index.html. */
export function ThemeToggle() {
  const [dark, setDark] = useState(read)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return <IconButton icon={dark ? 'sang' : 'toi'} label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} variant="secondary"
    onPress={() => { const n = !dark; setDark(n); try { localStorage.setItem(KEY, n ? 'dark' : 'light') } catch { /* chỉ giữ trong phiên */ } }} />
}
