// S3.20: hồ sơ thí nghiệm (LibraryDoc) tải trễ. library-docs.json (sinh bởi scripts/split-library.cjs) là bản đầy đủ theo mã;
// library-lite.json chỉ giữ 3 trường dùng đồng bộ (ident, chem, micro). Bản đầy đủ library.json vẫn là nguồn gốc dữ liệu.
import type { LibraryDoc, LibraryDocCore, LibraryItem, LibraryItemLite } from '../contract'

export type DocMap = Record<string, LibraryDoc>
let cache: DocMap | null = null
let pending: Promise<DocMap> | null = null

/** Nạp (một lần) toàn bộ hồ sơ; chunk riêng, không nằm trong JS ban đầu. */
export function loadDocs(): Promise<DocMap> {
  if (cache) return Promise.resolve(cache)
  pending ??= import('./library-docs.json').then((m) => (cache = m.default as unknown as DocMap)).catch((e) => { pending = null; throw e })
  return pending
}
export const docsReady = (): boolean => cache !== null
/** Hồ sơ đầy đủ của một mục (bất đồng bộ). Mã lạ → undefined. */
export async function getDoc(code: string): Promise<LibraryDoc | undefined> { return (await loadDocs())[code] }
/** Đồng bộ: undefined cho tới khi loadDocs() xong. */
export const docSync = (code: string): LibraryDoc | undefined => cache?.[code]

const EMPTY: LibraryDoc = { ident: '', chem: '', cond: '', before: '', during: '', afterx: '', macro: '', micro: '', symbol: '', redox: '', use: '', risk: [], tools: '', simdesc: '', question: '', links: [] }
/**
 * Đồng bộ, không ném lỗi, dùng được cho mục đầy đủ (LibraryItem) lẫn mục lite: hồ sơ đã nạp > doc của mục > rỗng.
 * Mục lite khi chưa loadDocs() chỉ có ident/chem/micro; các trường còn lại rỗng (không bịa).
 */
export function docOf(it: LibraryItem | LibraryItemLite): LibraryDoc {
  return cache?.[it.code] ?? { ...EMPTY, ...(it.doc as Partial<LibraryDoc>) }
}
/** Ghép mục lite với hồ sơ đầy đủ → LibraryItem (cho mã cũ cần item.doc đầy đủ). */
export async function withDocs(lite: LibraryItemLite[]): Promise<LibraryItem[]> {
  const d = await loadDocs()
  return lite.map((i) => ({ ...i, doc: d[i.code] ?? { ...EMPTY, ...i.doc } }))
}
export type { LibraryDocCore }
