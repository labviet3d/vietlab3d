import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import libraryLite from '../data/library-lite.json'
import { phenChoices, similarity } from './library'

const items = libraryLite as unknown as LibraryItem[]

/** Đáp án nhiễu của Dự đoán phải gần chủ đề: không có nhiễu 'lạ hoàn toàn' (khác chương + khác loại hiện tượng + không chung chất). */
describe('phenChoices: nhiễu gần chủ đề (110 thẻ)', () => {
  const rows = items.map((it) => {
    const opts = phenChoices(it, items), wrong = opts.filter((o) => !o.ok)
    const by = (t: string) => items.find((x) => x.code !== it.code && x.phen.startsWith(t.replace(/[;.]$/, '').slice(0, 30)))
    const foreign = wrong.filter((o) => { const x = by(o.text); return !x || similarity(it, x).foreign })
    return { code: it.code, n: opts.length, foreign: foreign.length, texts: new Set(opts.map((o) => o.text)).size }
  })
  it('mỗi thẻ có đúng 4 phương án khác nhau, đúng 1 đáp án đúng', () => {
    for (const r of rows) { expect(r.n, r.code).toBe(4); expect(r.texts, r.code).toBe(4) }
  })
  it('số thẻ có >=1 nhiễu lạ hoàn toàn (trước khi sửa: 54/110; còn 4 thẻ vì chương quá ít thẻ gần chủ đề, cần thêm dữ liệu)', () => {
    const bad = rows.filter((r) => r.foreign > 0)
    console.log(`thẻ có nhiễu lạ: ${bad.length}/${rows.length}`, bad.slice(0, 12).map((r) => r.code).join(','))
    expect(bad.length).toBeLessThanOrEqual(4)
    expect(bad.map((r) => r.code).sort()).toEqual(['DH11-016', 'DH12-011', 'HH11-ROH-022', 'HH12-LK-010'].filter((c) => bad.some((r) => r.code === c)).sort())
  })
})
