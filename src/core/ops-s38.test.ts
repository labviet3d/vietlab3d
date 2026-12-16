// S3.8: hold() vượt max, rò khí (leak), tick dài/tạm dừng, so với legacy (vàng sinh bởi scripts/legacy-golden-ops.cjs).
import { describe, expect, it } from 'vitest'
import library from '../data/library.json'
import procs from '../data/procs.json'
import scenes from '../data/scenes.json'
import golden from './__golden__/ops-s38-golden.json'
import { opsCore as OC } from './legacy/opsCore'

const P = procs as Record<string, any>, S = scenes as Record<string, any>
const codes = (library as { code: string }[]).map((i) => i.code)
const js = (x: unknown) => JSON.parse(JSON.stringify(x === undefined ? null : x))
const CONTOPS: Record<string, number> = { pour: 1, bubble: 1, heat: 1 }
function drive(core: any, acts: any[]) {
  for (const a of acts) {
    if (a.wait) core.tick(a.wait)
    else if (a.answer) core.answer(a.answer, a.opt)
    else if (a.cont) { core.hold(a, a.amt); core.release(a) }
    else core.act(a)
    core.tick(0.01)
  }
}
function prepared(code: string) {
  const core = OC.create(P[code], S[code], { mode: 'guided' })
  for (const n of P[code].need) core.pick(n[0], n[1])
  core.confirmApparatus()
  return core
}
function untilStep(core: any, id: string) {
  for (const a of core.solution()) { if (a.id === id || a.answer === id || (core.current() && core.current().id === id)) return a; drive(core, [a]) }
  return null
}

describe('S3.8 ops-core: phần trước đây chưa phủ', () => {
  it('hold() vượt max: lỗi, tự dừng, bước hoàn tất; 99 quy trình có thao tác liên tục khớp legacy', () => {
    const got: unknown[] = []
    for (const c of codes) {
      const st = P[c].steps.find((s: any) => CONTOPS[s.op])
      if (!st) continue
      const core = prepared(c); untilStep(core, st.id)
      const stp = core.step(st.id)
      got.push([c, st.id, [js(core.hold({ op: st.op, chem: st.chem || null, v: st.v || 0 }, stp.max + 1)), stp.done, stp.over, stp.acc, js(core.result().errors), core.log.length]])
    }
    expect(got).toEqual(golden.over)
    const first = (golden.over as any[])[0][2][0]
    expect(first.ok).toBe(false) // vượt lượng là một lỗi được ghi nhận
  })
  it('rò khí: chỉ báo sau ngưỡng 8 s khi chưa mồi lửa; không báo khi đã giải xong; khớp legacy', () => {
    const got: unknown[] = []
    for (const c of ['HH10-NLH-012', 'HH11-HC-015', 'DH12-017']) {
      for (const waitS of [3, 9, 20]) {
        const core = prepared(c); const s1 = P[c].steps[0]
        const r0 = js(core.act({ op: s1.op, chem: s1.chem || null, v: s1.v || 0, n: s1.n ? s1.n[0] : 1 }))
        core.tick(waitS); core.tick(0.5)
        got.push([c, waitS, r0, js(core.lastLeak || null), js(core.result().errors), core.step(s1.id).leakFlag || false])
      }
      const core = prepared(c); drive(core, core.solution().slice(0, 2)); core.tick(30)
      got.push([c, 'solved', js(core.lastLeak || null), js(core.result().errors)])
    }
    expect(got).toEqual(golden.leak)
    expect((golden.leak as any[]).filter((x) => x[1] === 3).every((x) => !x[3])).toBe(true) // 3 s: chưa báo
    expect((golden.leak as any[]).filter((x) => x[1] === 20).every((x) => x[3])).toBe(true) // 20 s: đã báo (ghi nhận lỗi an toàn)
  })
  it('tick dài, tạm dừng, tick trước giai đoạn work: khớp legacy trên 30 quy trình', () => {
    const got = codes.slice(0, 30).map((c) => {
      const core = prepared(c)
      core.tick(1e6); const t1 = [core.elapsed, core.phase, core.steps().filter((s: any) => s.done).length]
      core.pause(true); core.tick(100); const t2 = [core.elapsed, core.paused]
      core.pause(false); core.tick(1e6); const t3 = [core.elapsed, core.phase, core.steps().filter((s: any) => s.done).length, core.finished()]
      const pre = OC.create(P[c], S[c], { mode: 'guided' }); pre.tick(50)
      return [c, js(t1), js(t2), js(t3), pre.elapsed]
    })
    expect(got).toEqual(golden.tick)
  })
})
