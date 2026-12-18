import { createRoot } from 'react-dom/client'
import './ui/v3/tailwind.css'
import { Shell } from './ui/shell'

createRoot(document.getElementById('root')!).render(<Shell />)

// Chỉ bản production; ?v= đổi theo tên tệp entry có băm → cache mới cho mỗi bản build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const v = import.meta.url.split('/').pop()
  navigator.serviceWorker.register(`/sw.js?v=${v}`).catch(() => {})
}
