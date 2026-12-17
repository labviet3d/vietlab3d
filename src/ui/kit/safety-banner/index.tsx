import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from '../../icons'

/** Mỗi mức một biểu tượng + kiểu viền riêng (không dựa riêng vào màu): 2 giám sát, 3 chỉ mô phỏng (khóa), 4 rủi ro cao (cấm). */
const ICON: Record<number, IconName> = { 2: 'giamsat', 3: 'khoa', 4: 'cam' }

export function SafetyBanner({ level, children, title = 'Lưu ý an toàn' }: {
  level: number
  children: ReactNode
  title?: string
}) {
  const titleId = useId()
  if (level < 2) return null
  return <aside className="kit-safety" aria-labelledby={titleId} data-level={level}>
    <Icon name={ICON[level] ?? 'nguyhiem'} size={26} />
    <div><strong id={titleId}>{title}</strong><div>{children}</div></div>
  </aside>
}
