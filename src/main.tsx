import { createRoot } from 'react-dom/client'
import './ui/v3/tailwind.css'
import { Shell } from './ui/shell'
import { AppV3 } from './ui/v3/app'

// Giao diện v3 là mặc định; ?ui=old (và ?kit, ?kit3) giữ khung cũ để đối chiếu trong P1.
const q = new URLSearchParams(window.location.search)
const legacy = q.has('kit') || q.has('kit3') || q.get('ui') === 'old'
createRoot(document.getElementById('root')!).render(legacy ? <Shell /> : <AppV3 />)

// Chỉ bản production; ?v= đổi theo tên tệp entry có băm → cache mới cho mỗi bản build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const v = import.meta.url.split('/').pop()
  navigator.serviceWorker.register(`/sw.js?v=${v}`).catch(() => {})
}
