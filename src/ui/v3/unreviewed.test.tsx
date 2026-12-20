import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Unreviewed, { unreviewedRows } from './unreviewed'

describe('bảng dữ liệu chưa duyệt', () => {
  it('đếm đúng từ cờ trong dữ liệu: csq 40 mục, chưa duyệt hết; nhóm chất 110', () => {
    const r = unreviewedRows()
    expect(r.find((x) => x.name.startsWith('Hiệu ứng hậu quả'))).toMatchObject({ total: 40, done: 0 })
    expect(r.find((x) => x.name.startsWith('Nhóm chất'))).toMatchObject({ total: 110 })
    expect(r.every((x) => x.done <= x.total)).toBe(true)
  })
  it('hiển thị chữ “chưa duyệt”', () => expect(renderToStaticMarkup(<Unreviewed />)).toContain('chưa duyệt'))
})
