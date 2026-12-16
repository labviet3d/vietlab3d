import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { calcBank as B } from '../core/legacy/calcBank'
import { questions as Q } from '../core/legacy/questions'
import { CalcTab, PracticeTab, QuestionView } from './quiz'

describe('quiz UI', () => {
  it('dựng được mọi dạng câu hỏi (trừ lab) nhiều lần mà không lỗi', () => {
    const types = Q.TYPES.map((t: { id: string }) => t.id).filter((t: string) => t !== 'lab')
    expect(types).toHaveLength(11)
    for (const t of types) for (let k = 0; k < 5; k++) {
      const html = renderToStaticMarkup(<QuestionView q={Q.generate(t, {})} />)
      expect(html, t).toContain('Kiểm tra')
      expect(html, t).not.toContain('chưa hỗ trợ')
    }
  })
  it('12 dạng bài tính, mỗi dạng sinh được bài có ô nhập', () => {
    expect(B.forms).toHaveLength(12)
    for (const f of B.forms) expect(renderToStaticMarkup(<QuestionView q={B.generate(f.id, {})} />), String(f.id)).toContain('<input')
    expect(renderToStaticMarkup(<CalcTab />)).toContain('Bài tính')
    expect(renderToStaticMarkup(<PracticeTab />)).toContain('Câu mới')
  })
})
