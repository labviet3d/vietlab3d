import { describe, expect, it } from 'vitest'
import type { LibraryItem } from '../contract'
import raw from '../data/library.json'
import golden from './__golden__/library-golden.json'
import baseline from './__golden__/legacy-baseline.json'
import * as L from './library'

const lib = raw as LibraryItem[]
const eqs = lib.flatMap((i) => i.eqs)
const codes = (l: LibraryItem[]) => l.map((i) => i.code)

describe('library (đối chiếu legacy)', () => {
  it('134 phương trình: 127 cân bằng, 7 bỏ qua, 0 sai (khớp legacy từng phương trình)', () => {
    expect(eqs).toHaveLength(baseline.equations)
    const got = eqs.map((e) => { const c = L.check(L.parseEq(e)); return [e, c.skipped ? 'skipped' : c.ok ? 'ok' : 'bad'] })
    expect(got).toEqual(golden.checks)
    expect(got.filter((g) => g[1] === 'ok')).toHaveLength(baseline.balanced)
    expect(got.filter((g) => g[1] === 'bad')).toHaveLength(baseline.unbalanced)
  })
  it('parse và eqUni khớp legacy', () => {
    const got = eqs.slice(0, 40).map((e) => {
      const p = L.parseEq(e)
      return p.type === 'rxn' ? [e, L.eqUni(p), [...p.lhs, ...p.rhs].map((x) => x.sp && [x.sp.atoms, x.sp.charge])] : [e, L.eqUni(p)]
    })
    expect(got).toEqual(golden.parse)
  })
  it('sort, lọc, cây, norm, category khớp legacy', () => {
    expect(codes(L.sort(lib.slice().reverse()))).toEqual(golden.sort)
    for (const { f, codes: want } of golden.filters) expect(codes(L.filter(lib, f as L.LibraryFilter)), JSON.stringify(f)).toEqual(want)
    const t = L.tree(lib)
    expect(Object.fromEntries(Object.entries(t).map(([g, cs]) => [g, Object.fromEntries(Object.entries(cs).map(([c, ls]) => [c, Object.fromEntries(Object.entries(ls).map(([l, a]) => [l, codes(a)]))]))]))).toEqual(golden.tree)
    for (const [s, w] of golden.norm) expect(L.norm(s)).toBe(w)
    expect(lib.map(L.category)).toEqual(golden.category)
  })
  it('chất không cân bằng bị phát hiện', () => {
    const c = L.check(L.parseEq('H2 + O2 -> H2O'))
    expect(c.skipped === false && c.ok).toBe(false)
  })
})
