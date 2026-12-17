import type { ReactNode } from 'react'

/** Biểu tượng SVG tự vẽ (không dependency, không giấy phép ngoài). Mỗi hình khác nhau: màu chỉ là tín hiệu phụ. */
const PATHS: Record<string, ReactNode> = {
  axit: <path d="M12 3c3.5 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2.5-6.5 6-11Z" />,
  baso: <path d="M9.5 3h5M10.5 3v6L5 19.5a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L13.5 9V3M7.8 15h8.4" />,
  kimloai: <path d="M7 6h10l4 5-3 7H6l-3-7 4-5ZM3 11h18" />,
  muoi: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3ZM12 12v9M4 7.5l8 4.5 8-4.5" />,
  khi: <><circle cx="8" cy="15" r="3.5" /><circle cx="16.5" cy="9" r="4.5" /><circle cx="17" cy="18" r="2" /></>,
  huuco: <><path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9L12 3Z" /><circle cx="12" cy="12" r="3.2" /></>,
  khac: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="1.5" /></>,
  nguyhiem: <path d="M12 3.5l9.5 16.5h-19L12 3.5ZM12 10v4.5M12 17.3v.2" />,
  giamsat: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /></>,
  khoa: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  cam: <><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></>,
  mui: <path d="M6 9l6 6 6-6" />,
  chuaxem: <circle cx="12" cy="12" r="7.5" strokeDasharray="3 3" />,
  daxem: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>,
  hoanthanh: <><circle cx="12" cy="12" r="8.5" /><path d="M8 12.3l2.8 2.8L16.2 9.5" /></>,
  timkiem: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>,
}
export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, title }: { name: IconName; size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      {PATHS[name]}
    </svg>
  )
}
