import { useMemo } from 'react'
import type { LibraryItem } from '../../contract'
import { check, eqHtml, parseEq } from '../../core/library'

/** Phương trình đầu tiên của thẻ đã cân bằng (nguyên tử + điện tích) theo lõi; không có thì không hiện. Không tự tạo phương trình. */
export function equationOf(item: LibraryItem): string | null {
  for (const raw of item.eqs) {
    const eq = parseEq(raw)
    if (eq.type !== 'rxn') continue
    const c = check(eq)
    if (!c.skipped && c.ok) return eqHtml(eq)
  }
  return null
}

export function EquationChip({ item }: { item: LibraryItem }) {
  const html = useMemo(() => equationOf(item), [item])
  if (!html) return null
  return <p aria-label="Phương trình phản ứng" title={html.replace(/<[^>]+>/g, '')} data-eq-chip
    className="absolute top-3 left-3 z-10 m-0 max-w-[calc(100%-6rem)] overflow-hidden rounded-full text-ellipsis border border-line bg-s2 px-3 py-1 text-[0.8125rem] leading-tight whitespace-nowrap text-ink min-[1200px]:max-w-[calc(100%-12rem)] [&_.arr]:mx-1 [&_.arr]:inline-flex [&_.arr]:flex-col [&_.arr]:items-center [&_.arr]:align-middle [&_.arrow]:leading-none [&_.coef]:mr-0.5 [&_.cond]:text-[0.625rem] [&_.cond]:leading-none [&_.cond]:text-ink-2"
    dangerouslySetInnerHTML={{ __html: html }} />
}
