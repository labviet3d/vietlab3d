import { describe, expect, it } from 'vitest'
import { isWeak } from './capability'

describe('isWeak', () => {
  it('máy mạnh có GPU thật → không yếu', () => expect(isWeak({ cores: 8, memGB: 8, renderer: 'ANGLE (NVIDIA GeForce)' })).toBe(false))
  it('ít nhân hoặc ít RAM → yếu', () => {
    expect(isWeak({ cores: 2, renderer: 'Intel' })).toBe(true)
    expect(isWeak({ cores: 8, memGB: 2, renderer: 'Intel' })).toBe(true)
  })
  it('không WebGL hoặc WebGL phần mềm → yếu', () => {
    expect(isWeak({ cores: 8, renderer: null })).toBe(true)
    expect(isWeak({ cores: 8, renderer: 'ANGLE (Google, SwiftShader)' })).toBe(true)
  })
  it('trình duyệt không báo cores/RAM thì chỉ xét renderer', () => expect(isWeak({ renderer: 'Mali-G78' })).toBe(false))
})
