import { describe, expect, it } from 'vitest'
import type { Apparatus, LibraryItem, Proc, Scene } from '../contract'
import apparatusRaw from './apparatus.json'
import library from './library.json'
import procsRaw from './procs.json'
import scenesRaw from './scenes.json'

const scenes = scenesRaw as unknown as Record<string, Scene>
const procs = procsRaw as unknown as Record<string, Proc>
const apparatus = apparatusRaw as unknown as Apparatus[]
const codes = (library as LibraryItem[]).map((i) => i.code)

describe('scenes / procs / apparatus', () => {
  it('110 cảnh và 110 quy trình, đúng mã của thư viện', () => {
    expect(Object.keys(scenes)).toEqual(codes)
    expect(Object.keys(procs)).toEqual(codes)
  })
  it('schema cảnh', () => {
    for (const [c, s] of Object.entries(scenes)) {
      expect(Array.isArray(s.v), c).toBe(Array.isArray(s.lab))
      if (Array.isArray(s.v)) expect(s.lab.length, c).toBe(s.v.length)
      expect(s.ph.length, c).toBeGreaterThan(0)
      for (const t of s.tags) expect(t.length, c).toBe(4)
    }
  })
  it('22 cảnh nhiều bình có v và lab dạng mảng', () => { expect(Object.values(scenes).filter((s) => Array.isArray(s.v))).toHaveLength(22) })
  it('schema quy trình: bước có id duy nhất; chem tham chiếu có thật; dụng cụ có thật', () => {
    const ids = new Set(apparatus.map((a) => a.id))
    for (const [c, p] of Object.entries(procs)) {
      expect(p.steps.length, c).toBeGreaterThan(0)
      const chemIds = new Set(p.chems.map((x) => x.id))
      expect(new Set(p.steps.map((s) => s.id)).size, c).toBe(p.steps.length)
      for (const s of p.steps) { expect(typeof s.text, c).toBe('string'); if (s.chem) expect(chemIds.has(s.chem), `${c}.${s.id}`).toBe(true) }
      for (const n of p.need) expect(ids.has(n[0]), `${c} cần ${n[0]}`).toBe(true)
    }
  })
  it('33 dụng cụ (brief ghi 27), id duy nhất, đủ trường', () => {
    expect(apparatus).toHaveLength(33)
    expect(new Set(apparatus.map((a) => a.id)).size).toBe(33)
    for (const a of apparatus) for (const k of ['vi', 'intl', 'svg', 'use', 'how', 'err', 'safe'] as const) expect(typeof a[k], a.id).toBe('string')
  })
})
