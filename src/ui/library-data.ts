import type { LibraryItem } from '../contract'
import type { LibraryItemLite } from '../contract'
import raw from '../data/library-lite.json'

export function getLibraryItems(): LibraryItem[] {
  // The existing UI/core API still names the full record; docs.ts supplies full doc fields after loadDocs().
  const lite = raw as unknown as LibraryItemLite[]
  return lite as unknown as LibraryItem[]
}
