import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { LibraryItem } from '../contract'
import { computeWith } from '../core/amounts'
import libraryLite from '../data/library-lite.json'
import { notesAt } from '../scene/2d/notes'
import { entryOf } from '../scene/registry'
import { ExperimentStage, safetyLine } from './experiment-stage'

const items = libraryLite as unknown as LibraryItem[]
const by = (code: string) => items.find((i) => i.code === code)!
const html = (item: LibraryItem) => renderToStaticMarkup(<ExperimentStage item={item} />)

describe('ExperimentStage', () => {
  afterEach(() => { vi.unstubAllGlobals() })
  it('dải cảnh báo an toàn: đúng MỘT dải cho mức ≥2, không có cho mức 1', () => {
    for (const it of items) {
      const n = (html(it).match(/class="kit-safety"/g) ?? []).length
      expect(n, it.code).toBe(it.level >= 2 ? 1 : 0)
    }
  })
  it('mức 3–4 ghi CHỈ MÔ PHỎNG; mức 2 nói cần giáo viên giám sát', () => {
    expect(safetyLine(3)).toContain('CHỈ MÔ PHỎNG'); expect(safetyLine(4)).toContain('CHỈ MÔ PHỎNG'); expect(safetyLine(2)).toContain('giáo viên giám sát')
    expect(html(by('HH12-IA-011'))).toContain('CHỈ MÔ PHỎNG')
  })
  it('nút Xem 3D luôn hiện; bị khóa kèm lý do khi thẻ chưa có 3D (đọc từ sổ đăng ký)', () => {
    for (const it of items.slice(0, 40)) {
      const h = html(it)
      expect(h, it.code).toContain('Xem 3D'); expect(h).toContain('Xem 2D')
      if (!entryOf(it.code).has3D) expect(h, it.code).toContain('chưa có cảnh 3D')
    }
  })
  it('nút 3D chỉ khóa khi không có WebGL: có WebGL (hoặc ?3d=1) thì bấm được, kể cả máy yếu', () => {
    const has3D = items.find((i) => entryOf(i.code).has3D)!
    expect(html(has3D)).toContain('aria-disabled="true"') // môi trường test không có WebGL
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ getExtension: () => ({}), getParameter: () => 'SwiftShader' }) }) })
    vi.stubGlobal('location', { search: '' })
    const h = html(has3D)
    expect(h).not.toContain('aria-disabled="true"')
    expect(h).not.toContain('không có WebGL')
  })
  it('thanh thời gian và nút điều khiển có nhãn', () => {
    const h = html(by('DH10-005'))
    expect(h).toContain('type="range"'); expect(h).toContain('Bắt đầu'); expect(h).toContain('Bắt đầu'); expect(h).toContain('Làm lại')
  })
  it('hoạt động với state từ lõi (AmountVisual) mà không ném lỗi', () => {
    const it = by('DH10-014'), out = computeWith(it)!
    expect(() => renderToStaticMarkup(<ExperimentStage item={it} state={out.visual} />)).not.toThrow()
  })
})

describe('bộ vẽ 2D: ghi chú pha', () => {
  it('có tên giai đoạn và nhãn cho 110/110 thẻ; mã lạ → null', () => {
    for (const it of items) { const n = notesAt(it.code, 0); expect(n, it.code).not.toBeNull(); expect(n!.stageName.length).toBeGreaterThan(3) }
    expect(notesAt('KHONG-CO', 0)).toBeNull()
    expect(notesAt('DH10-005', 1)!.stage).toBeGreaterThan(notesAt('DH10-005', 0)!.stage)
  })
})
