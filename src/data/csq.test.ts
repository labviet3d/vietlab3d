import { describe, expect, it } from 'vitest'
import library from './library-lite.json'
import scenes from './scenes.json'

const S = scenes as Record<string, { csq?: string; csqReviewed?: boolean }>
const high = (library as { code: string; level: number }[]).filter((i) => i.level >= 3)

describe('csq (hiệu ứng hậu quả, mức ≥3)', () => {
  it('mọi thẻ mức ≥3 có csq hợp lệ, và chưa duyệt (csqReviewed=false) tới khi giáo viên duyệt', () => {
    expect(high.length).toBe(40)
    for (const i of high) {
      expect(['flash', 'plume', 'etch', 'none'], i.code).toContain(S[i.code]?.csq)
      expect(S[i.code].csqReviewed, i.code).toBe(false)
    }
  })
  it('đề xuất theo nhóm của tác giả: 1 flash, 13 plume, 4 etch, còn lại none', () => {
    const c: Record<string, number> = {}
    for (const i of high) c[S[i.code].csq!] = (c[S[i.code].csq!] ?? 0) + 1
    expect(c).toEqual({ flash: 1, plume: 13, etch: 4, none: 22 })
  })
})
