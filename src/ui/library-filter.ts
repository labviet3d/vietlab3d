import type { LibraryItem } from '../contract'

// Tạm thời lọc trong giao diện; đổi sang src/core/library.ts (H2) khi coder-1 bàn giao.
export interface LibraryFilter { q: string; grade?: number; level?: number; kind?: string; chapter?: string; lesson?: string }

export const LEVEL_VI: Record<number, string> = { 1: 'Demo an toàn', 2: 'Có giám sát', 3: 'Chỉ mô phỏng', 4: 'Nguy cơ cao' }
export const KIND_VI: Record<string, string> = { hazard: 'Hồ sơ nguy hiểm', teach: 'Dạy học' }

export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

export function filterLibrary(items: LibraryItem[], f: LibraryFilter): LibraryItem[] {
  const words = fold(f.q).split(/\s+/).filter(Boolean)
  return items.filter((i) => {
    if (f.grade && i.grade !== f.grade) return false
    if (f.level && i.level !== f.level) return false
    if (f.kind && i.kind !== f.kind) return false
    if (f.chapter && i.chapter !== f.chapter) return false
    if (f.lesson && i.lesson !== f.lesson) return false
    const hay = fold([i.code, i.name, i.kw, i.chapter, i.lesson, ...i.eqs].join(' '))
    return words.every((w) => hay.includes(w))
  })
}

/** Cây lớp → chương → bài, giữ thứ tự xuất hiện trong dữ liệu. */
export function buildTree(items: LibraryItem[]) {
  const tree = new Map<number, Map<string, Map<string, number>>>()
  for (const i of items) {
    const chapters = tree.get(i.grade) ?? new Map<string, Map<string, number>>()
    const lessons = chapters.get(i.chapter) ?? new Map<string, number>()
    lessons.set(i.lesson, (lessons.get(i.lesson) ?? 0) + 1)
    chapters.set(i.chapter, lessons)
    tree.set(i.grade, chapters)
  }
  return tree
}
