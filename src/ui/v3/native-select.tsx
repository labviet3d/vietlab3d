import type { ReactNode } from 'react'
import { Icon } from '../icons'

/** Ô chọn dạng danh sách: select gốc (bàn phím/đọc màn hình chuẩn) bọc kiểu v3: viền, nền, mũi tên, cao >=44 px. */
export function NativeSelect({ value, onChange, children, label, className = '', disabled }: {
  value: string | number; onChange: (v: string) => void; children: ReactNode; label?: string; className?: string; disabled?: boolean
}) {
  return <span className={`relative block ${className}`}>
    <select aria-label={label} disabled={disabled} value={value} onChange={(e) => onChange(e.currentTarget.value)}
      className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border border-line-strong bg-s2 py-2 pr-10 pl-3 text-ink outline-none focus-visible:outline-3 focus-visible:outline-focus">{children}</select>
    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-2"><Icon name="chevron" size={20} /></span>
  </span>
}
