// Bộ held-out lấy từ nguồn KHÔNG dùng để chỉnh luật: trường doc.question do tác giả bản HTML viết cho từng thí nghiệm
// (không nằm trong chỉ mục BM25). Lấy mọi mục thứ 3 (i % 3 === 0) → 37 câu; mong đợi: nguồn trả về chứa mã thí nghiệm đó.
// Không chỉnh luật/ngưỡng theo kết quả bộ này. Hạn chế: nhiều câu là yêu cầu chung ("Viết phương trình…") không đủ tín hiệu.
import type { LibraryItem } from '../contract'
import library from '../data/library.json'
import { ask } from './index'

export interface HeldoutRow { code: string; q: string; got: string; reason?: string; rank: number | null }
export type Split = 'dev' | 'fresh'
/** dev = mục i%3===0 (37 câu, đã bị nhìn thấy khi chỉnh ngưỡng); fresh = 73 mục còn lại, chỉ đo để báo số cuối. */
export function runHeldout(split: Split = 'dev') {
  const items = (library as LibraryItem[]).filter((_, i) => (i % 3 === 0) === (split === 'dev'))
  const rows: HeldoutRow[] = items.map((it) => {
    const r = ask(it.doc.question)
    const rank = r.kind === 'answer' ? r.sources.indexOf(it.code) : -1
    return { code: it.code, q: it.doc.question, got: r.kind, reason: 'reason' in r ? r.reason : undefined, rank: rank >= 0 ? rank : null }
  })
  const n = rows.length
  return {
    rows, n,
    hit1: rows.filter((r) => r.rank === 0).length,
    hit3: rows.filter((r) => r.rank !== null).length,
    // trả lời sai = có trả lời nhưng nguồn không chứa mã đúng (kể cả câu chung chung mà bot không nên trả lời)
    answeredWrong: rows.filter((r) => r.got === 'answer' && r.rank === null).length,
    refused: rows.filter((r) => r.got === 'refuse').length,
    missed: rows.filter((r) => r.got === 'miss').length,
    faq: rows.filter((r) => r.got === 'faq').length,
  }
}
