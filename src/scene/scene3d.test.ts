import { describe, expect, it } from 'vitest'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import { KEYS_3D, KINDS_3D, SCENES_3D, SOLIDS_3D } from './scene3d'

const SC = scenes as unknown as Record<string, Scene>

describe('SCENES_3D chỉ chứa cảnh mà bản 3D vẽ đủ', () => {
  it.each([...SCENES_3D])('%s: kiểu bình, khóa trạng thái và kiểu vật rắn đều được hỗ trợ', (code) => {
    const s = SC[code]
    expect(s, 'có trong scenes.json').toBeTruthy()
    for (const k of [s.v].flat()) expect(KINDS_3D.has(k), `bình ${k}`).toBe(true)
    for (const extra of ['hood', 'rc', 'rl', 'pin', 'burette'] as const) if (extra !== 'hood') expect(s[extra], extra).toBeUndefined()
    for (const p of s.ph) for (const q of [p].flat() as Record<string, unknown>[]) for (const [k, v] of Object.entries(q)) {
      expect(KEYS_3D.has(k), `khóa ${k}`).toBe(true)
      if (k === 'sk') expect(SOLIDS_3D.has(v as string), `vật rắn ${String(v)}`).toBe(true)
    }
  })
})
