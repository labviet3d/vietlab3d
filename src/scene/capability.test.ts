import { describe, expect, it } from 'vitest'
import { isWeak, weakReason } from './capability'

describe('isWeak', () => {
  it('máy có WebGL thật → không yếu, kể cả ít nhân/RAM (chỉ nhắc chậm)', () => {
    expect(isWeak({ cores: 8, memGB: 8, renderer: 'ANGLE (NVIDIA GeForce)' })).toBe(false)
    expect(isWeak({ cores: 2, memGB: 2, renderer: 'Intel' })).toBe(false)
  })
  it('không WebGL hoặc WebGL phần mềm → yếu', () => {
    expect(isWeak({ cores: 8, renderer: null })).toBe(true)
    expect(isWeak({ cores: 8, renderer: 'ANGLE (Google, SwiftShader)' })).toBe(true)
  })
  it('trình duyệt không báo cores/RAM thì chỉ xét renderer', () => expect(isWeak({ renderer: 'Mali-G78' })).toBe(false))
})

describe('weakReason', () => {
  it('nêu đúng lý do', () => {
    expect(weakReason({ renderer: null })).toMatch(/không có WebGL/)
    expect(weakReason({ renderer: 'SwiftShader' })).toMatch(/phần mềm/)
    expect(weakReason({ cores: 2, renderer: 'Intel' })).toMatch(/2 nhân/)
    expect(weakReason({ memGB: 2, renderer: 'Intel' })).toMatch(/RAM/)
    expect(weakReason({ cores: 8, memGB: 8, renderer: 'Intel' })).toBeNull()
  })
})
