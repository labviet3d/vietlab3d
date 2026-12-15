import { beforeEach, describe, expect, it } from 'vitest'
import { addRecord, clearRecords, listRecords, summarize } from './progress'

beforeEach(clearRecords)

describe('progress (không có IndexedDB → bộ nhớ)', () => {
  it('ghi, đọc, xóa', async () => {
    await addRecord({ type: 'view', code: 'A', name: 'a', ts: 1 })
    expect(await listRecords()).toHaveLength(1)
    await clearRecords()
    expect(await listRecords()).toHaveLength(0)
  })
  it('tổng hợp: đếm mục đã xem không trùng, tỉ lệ dự đoán bỏ qua mục chưa chấm', () => {
    const s = summarize([
      { type: 'view', code: 'A', name: 'a', ts: 1 }, { type: 'view', code: 'A', name: 'a', ts: 2 },
      { type: 'predict', code: 'A', name: 'a', choice: 'x', correct: true, ts: 3 },
      { type: 'predict', code: 'B', name: 'b', choice: 'x', correct: false, ts: 4 },
      { type: 'predict', code: 'C', name: 'c', choice: 'x', correct: null, ts: 5 },
      { type: 'practice', code: 'A', name: 'a', score: 3, total: 4, ts: 6 },
    ])
    expect(s).toEqual({ viewed: 1, predictions: 3, predictionRate: 0.5, practiceRate: 0.75 })
    expect(summarize([])).toEqual({ viewed: 0, predictions: 0, predictionRate: null, practiceRate: null })
  })
})
