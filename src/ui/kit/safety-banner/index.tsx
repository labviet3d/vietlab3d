import { useId, type ReactNode } from 'react'
import { Icon } from '../../icons'

export function SafetyBanner({ level, children, title = 'Lưu ý an toàn' }: {
  level: number
  children: ReactNode
  title?: string
}) {
  const titleId = useId()
  if (level < 2) return null
  return <aside className="kit-safety" aria-labelledby={titleId} data-level={level}>
    <Icon name="nguyhiem" size={22} />
    <div><strong id={titleId}>{title}</strong><div>{children}</div></div>
  </aside>
}
