import { describe, expect, it } from 'vitest'
import { initialFx, manualFx, slowEnv } from './fx'

const store = (v: string | null) => ({ getItem: () => v })
describe('Giảm hiệu ứng', () => {
  it('mặc định theo prefers-reduced-motion, lựa chọn tay luôn thắng', () => {
    expect(initialFx(store(null), false)).toBe(2)
    expect(initialFx(store(null), true)).toBe(0)
    expect(initialFx(store('2'), true)).toBe(2) // đã chọn tay "tắt" thì không tự bật lại
    expect(initialFx(store('0'), false)).toBe(0)
    expect(initialFx(store('1'), false)).toBe(1)
    expect(manualFx(store('abc'))).toBeNull()
    expect(manualFx({ getItem: () => { throw new Error('chặn') } })).toBeNull()
  })
  it('lời khuyên: mạng <=3g, tiết kiệm dữ liệu, RAM thấp hoặc không có 3D; máy tốt thì không', () => {
    const ok = { effectiveType: '4g', saveData: false, memGB: 8, can3d: true }
    expect(slowEnv(ok)).toBe(false)
    expect(slowEnv({ ...ok, effectiveType: '3g' })).toBe(true)
    expect(slowEnv({ ...ok, effectiveType: '2g' })).toBe(true)
    expect(slowEnv({ ...ok, saveData: true })).toBe(true)
    expect(slowEnv({ ...ok, memGB: 2 })).toBe(true)
    expect(slowEnv({ ...ok, can3d: false })).toBe(true)
    expect(slowEnv({ can3d: true })).toBe(false) // trình duyệt không báo gì: không đoán
  })
})
