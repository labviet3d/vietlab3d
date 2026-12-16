import { beforeAll, describe, expect, it } from 'vitest'
import full from './library.json'
import lite from './library-lite.json'
import docsJson from './library-docs.json'
import type { LibraryItem, LibraryItemLite } from '../contract'
import { docOf, docSync, docsReady, getDoc, loadDocs, withDocs } from './docs'
import { haystack, questions } from '../core/library'

const F = full as unknown as LibraryItem[], L = lite as unknown as LibraryItemLite[]

describe('tách hồ sơ (S3.20)', () => {
  it('lite + docs ghép lại đúng bằng library.json (110 mục, không mất trường)', () => {
    expect(L).toHaveLength(110)
    expect(Object.keys(docsJson)).toHaveLength(110)
    for (const [i, f] of F.entries()) {
      const { doc, ...rest } = f, { doc: ld, ...lrest } = L[i]
      expect(lrest).toEqual(rest)
      expect(ld).toEqual({ ident: doc.ident, chem: doc.chem, micro: doc.micro })
      expect((docsJson as Record<string, unknown>)[f.code]).toEqual(doc)
    }
  })
  it('trước khi nạp: docSync undefined, docOf mục lite trả 3 trường thật + trường khác rỗng (không bịa)', () => {
    if (docsReady()) return // chạy lại trong cùng tiến trình
    expect(docSync(F[0].code)).toBeUndefined()
    const d = docOf(L[0])
    expect(d.chem).toBe(F[0].doc.chem); expect(d.risk).toEqual([]); expect(d.question).toBe('')
  })
  describe('sau khi nạp', () => {
    beforeAll(async () => { await loadDocs() })
    it('getDoc / docSync / docOf / withDocs cho cùng hồ sơ như library.json', async () => {
      expect(docsReady()).toBe(true)
      expect(await getDoc(F[5].code)).toEqual(F[5].doc)
      expect(docSync(F[5].code)).toEqual(F[5].doc)
      expect(docOf(L[5])).toEqual(F[5].doc)
      expect(await getDoc('KHONG-CO')).toBeUndefined()
      expect(await withDocs(L)).toEqual(F)
    })
    it('hàm core cho kết quả giống nhau với mục lite và mục đầy đủ', () => {
      for (const i of [0, 7, 40, 109]) {
        expect(haystack(L[i] as unknown as LibraryItem)).toBe(haystack(F[i]))
        expect(questions(L[i] as unknown as LibraryItem, F)).toEqual(questions(F[i], F))
      }
    })
  })
})
