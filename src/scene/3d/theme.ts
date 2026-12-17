import { useEffect, useState } from 'react'

const BG_FALLBACK = '#e2edf0'
/** Màu nền cảnh: đọc token `--scene-bg` từ <html> (chưa có token thì dùng màu cũ); cập nhật khi đổi theme (thuộc tính/class/style của <html>) hoặc đổi cài đặt sáng/tối của hệ điều hành. */
export function useSceneBg() {
  const read = () => (typeof document === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue('--scene-bg').trim()) || BG_FALLBACK
  const [bg, setBg] = useState(read)
  useEffect(() => {
    const update = () => setBg(read())
    const mo = new MutationObserver(update)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', update)
    return () => { mo.disconnect(); mq.removeEventListener('change', update) }
  }, [])
  return bg
}
