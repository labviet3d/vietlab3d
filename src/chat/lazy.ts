// Đường NẠP TRỄ (S3.20): chỉ mục dựng từ library-lite.json + library-docs.json (hai chunk riêng), không import library.json đầy đủ.
// Kết quả giống hệt ask() (test lazy.test.ts). Giao diện chat cần: await askAsync(q) thay cho ask(q).
import { withDocs } from '../data/docs'
import { askWith, buildEngine, MISS_ERR, type Engine, type Reply } from './tier1'

let lazy: Promise<Engine> | null = null
/** Dựng chỉ mục một lần. Lỗi tải → thử lại ở lần gọi sau. */
export function loadChat(): Promise<Engine> {
  lazy ??= import('../data/library-lite.json')
    .then(async (lite) => buildEngine(await withDocs(lite.default as never)))
    .catch((e) => { lazy = null; throw e })
  return lazy
}
export async function askAsync(question: string): Promise<Reply> {
  try { return askWith(question, await loadChat()) } catch { return MISS_ERR }
}
