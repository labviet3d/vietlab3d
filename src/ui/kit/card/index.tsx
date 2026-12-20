import type { ReactNode } from 'react'

export function KitCard({ title, description, children, className = '' }: {
  title: string
  description?: string
  children?: ReactNode
  className?: string
}) {
  return <article className={`kit-card ${className}`.trim()}>
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {children}
  </article>
}
