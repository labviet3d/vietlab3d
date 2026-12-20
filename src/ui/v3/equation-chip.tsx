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

/** row: ≥1200 px chip nằm trong hàng dưới canvas cùng chip số liệu (3D). inline: không đè lên cảnh (điện thoại: nằm trên khung cảnh); mặc định: nổi ở góc trên trái sân khấu. */
export function EquationChip({ item, inline = false, row = false }: { item: LibraryItem; inline?: boolean; row?: boolean }) {
  const html = useMemo(() => equationOf(item), [item])
  if (!html) return null
  return <p aria-label="Phương trình phản ứng" title={html.replace(/<[^>]+>/g, '')} data-eq-chip
    className={`${inline ? 'block max-w-full' : 'absolute top-[calc(0.75rem+var(--r3-warn,0px))] left-3 z-10 max-w-[calc(100%-6rem)] min-[1200px]:max-w-[calc(100%-12rem)] max-[639px]:hidden'}${row ? ' min-[1200px]:static! min-[1200px]:max-w-full!' : ''} m-0 overflow-hidden rounded-full text-ellipsis border border-line bg-s2 px-3 py-1 text-[0.8125rem] leading-tight whitespace-nowrap text-ink [&_.arr]:mx-1 [&_.arr]:inline-flex [&_.arr]:flex-col [&_.arr]:items-center [&_.arr]:align-middle [&_.arrow]:leading-none [&_.coef]:mr-0.5 [&_.cond]:text-[0.625rem] [&_.cond]:leading-none [&_.cond]:text-ink-2`}
    dangerouslySetInnerHTML={{ __html: html }} />
}
