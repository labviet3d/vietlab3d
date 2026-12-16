import type { LibraryItem } from '../contract'
import raw from '../data/library.json'

export function getLibraryItems(): LibraryItem[] {
  return raw as LibraryItem[]
}
