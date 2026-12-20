import { describe, expect, it } from 'vitest'
import scenes from '../data/scenes.json'
import { entryOf } from './registry'
import { SCENES_3D } from './scene3d-list'

describe('sổ đăng ký cảnh', () => {
  it('mọi thẻ có cảnh trong scenes.json đều có 2D', () => {
    for (const code of Object.keys(scenes)) expect(entryOf(code).has2D, code).toBe(true)
  })
  it('has3D đúng với danh sách 3D, và mọi mã 3D đều có cảnh', () => {
    for (const code of SCENES_3D) { expect(entryOf(code).has3D, code).toBe(true); expect(code in scenes, code).toBe(true) }
    expect(entryOf('KHONG-CO').has3D).toBe(false)
  })
})
