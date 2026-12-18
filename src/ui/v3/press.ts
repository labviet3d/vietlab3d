import type { PointerEvent } from 'react'

/** Gắn vào onPointerDown của nút có class v3-press: đặt điểm chạm (--px/--py) và kích hoạt vệt sáng (CSS lo phần tắt khi giảm chuyển động). */
export function ripple(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--px', `${e.clientX - r.left}px`)
  el.style.setProperty('--py', `${e.clientY - r.top}px`)
  el.removeAttribute('data-ripple')
  void el.offsetWidth // khởi động lại hoạt ảnh
  el.setAttribute('data-ripple', 'on')
}
