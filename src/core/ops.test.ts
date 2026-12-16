import { describe, expect, it } from 'vitest'
import library from '../data/library.json'
import procs from '../data/procs.json'
import scenes from '../data/scenes.json'
import golden from './__golden__/ops-golden.json'
import { opsCore as OC } from './legacy/opsCore'

const P = procs as Record<string, any>, S = scenes as Record<string, any>
const codes = (library as { code: string }[]).map((i) => i.code)
const js = (x: unknown) => JSON.parse(JSON.stringify(x === undefined ? null : x))
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return h }
function drive(core: any, acts: any[]) {
  const out: unknown[] = []
  for (const a of acts) {
    if (a.wait) { core.tick(a.wait); out.push('w') }
    else if (a.answer) out.push(js(core.answer(a.answer, a.opt)))
    else if (a.cont) { out.push(js(core.hold(a, a.amt))); out.push(js(core.release(a))) }
    else out.push(js(core.act(a)))
    core.tick(0.01)
  }
  return out
}
function runProc(code: string, mode: string) {
  const core = OC.create(P[code], S[code], { mode })
  const acts = core.solution()
  for (const n of P[code].need) core.pick(n[0], n[1])
  const conf = js(core.confirmApparatus())
  const res = drive(core, acts)
  core.checkDone()
  return { conf, res: hash(JSON.stringify(res)), result: js(core.result()), phase: core.phase, finished: core.finished(), states: hash(JSON.stringify(core.states())), log: core.log.length, phaseNow: core.phaseNow() }
}

describe('S3.4 ops-core khớp legacy', () => {
  it('lời giải chuẩn chế độ guided: 110/110 quy trình, kết quả/trạng thái/nhật ký giống hệt', () => {
    expect(golden.guided).toHaveLength(110)
    for (const [c, want] of golden.guided as [string, unknown][]) expect(runProc(c, 'guided'), c).toEqual(want)
    expect((golden.guided as [string, { finished: boolean }][]).every(([, r]) => r.finished)).toBe(true)
  })
  it('chế độ self: 40 quy trình đầu giống hệt', () => {
    for (const [c, want] of golden.self as [string, unknown][]) expect(runProc(c, 'self'), c).toEqual(want)
  })
  it('ca lỗi (dụng cụ sai, thao tác sai, free) trên 25 quy trình giống hệt', () => {
    const got = codes.slice(0, 25).map((c) => {
      const core = OC.create(P[c], S[c], { mode: 'guided' })
      core.pick('goggles', 1); core.pick('tripod', 3)
      const r1 = js(core.confirmApparatus()), r2 = js(core.act({ op: 'shake', v: 0, n: 1 })), r3 = js(core.answer('s1', 0))
      const f = OC.create(P[c], S[c], { mode: 'free' })
      return [c, r1, r2, r3, js(f.act({ op: 'ignite', v: 0 })), js(core.result()), js(f.result())]
    })
    expect(got).toEqual(golden.errors)
    expect(js(OC.create(P[codes[0]], S[codes[0]], { mode: 'guided' }).hint())).toEqual(golden.hint)
    expect(codes.slice(0, 5).map((c) => js(OC.cleanupQ(P[c])))).toEqual(golden.cleanup)
  })
})
