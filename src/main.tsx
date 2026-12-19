import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/v3/tailwind.css'
import { AppV3 } from './ui/v3/app'

const KitV3 = lazy(() => import('./ui/v3/kit-page'))
// ?kit3: trang mẫu bộ thành phần v3; còn lại là ứng dụng.
const kit = new URLSearchParams(window.location.search).has('kit3')
createRoot(document.getElementById('root')!).render(kit ? <Suspense fallback={<p role="status">Đang mở bộ thành phần v3…</p>}><KitV3 /></Suspense> : <AppV3 />)

// Chỉ bản production; ?v= đổi theo tên tệp entry có băm → cache mới cho mỗi bản build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const v = import.meta.url.split('/').pop()
  navigator.serviceWorker.register(`/sw.js?v=${v}`).catch(() => {})
}
