import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getLibraryItems } from './library-data'
import { Steps } from './steps'

describe('Steps · quan sát', () => {
  it('chưa dự đoán thì chỉ mời dự đoán, không báo khớp/chưa khớp', () => {
    const html = renderToStaticMarkup(<Steps item={getLibraryItems()[0]} />)
    expect(html).not.toContain('chưa khớp')
    expect(html).not.toContain('Dự đoán của em khớp')
  })
})

import { Observe } from './steps'
describe('Observe · dự đoán', () => {
  const item = getLibraryItems()[0]
  const html = (predicted: boolean | null) => renderToStaticMarkup(<Observe item={item} predicted={predicted} supported={false} reason="" parameters={[]} output={null as never} onAmountChange={() => {}} onAmountReset={() => {}} />)
  it('chưa dự đoán: lời mời; đã dự đoán: báo khớp hoặc chưa khớp', () => {
    expect(html(null)).toContain('chưa dự đoán ở bước 1')
    expect(html(null)).not.toContain('Hiện tượng:')
    expect(html(true)).toContain('Dự đoán của em khớp')
    expect(html(false)).toContain('chưa khớp')
  })
})

import { amountSupport } from '../core/amounts'
describe('không lộ mã enum thô trong chữ hiển thị', () => {
  const RAW = /SAFE_DEMO|SUPERVISED|VIRTUAL_ONLY|HIGH_RISK/
  it('lý do khóa lượng chất và khung 5 bước của 110 thẻ', () => {
    for (const it of getLibraryItems()) {
      expect(amountSupport(it).reason, it.code).not.toMatch(RAW)
      expect(renderToStaticMarkup(<Steps item={it} />).replace(/data-[a-z-]+="[^"]*"/g, ''), it.code).not.toMatch(RAW)
    }
  })
})

import { ExperimentStage } from './experiment-stage'
describe('không dùng emoji làm biểu tượng', () => {
  it('khung 5 bước và Stage của 110 thẻ không có ký tự emoji (dùng bộ icon SVG)', () => {
    for (const it of getLibraryItems()) {
      const html = renderToStaticMarkup(<><Steps item={it} /><ExperimentStage item={it} /></>)
      expect(html, it.code).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  })
})

describe('mức an toàn hiện ở bước Dự đoán (không chỉ ở Quan sát)', () => {
  it('110 thẻ: mức >=2 có đúng một dải cảnh báo, mức 1 có nhãn xanh', () => {
    for (const it of getLibraryItems()) {
      const html = renderToStaticMarkup(<Steps item={it} />)
      if (it.level >= 2) expect((html.match(/class="kit-safety"/g) ?? []).length, it.code).toBe(1)
      else expect(html, it.code).toContain('xstage__safe')
    }
  })
})

import { STEPS } from './steps'
import { Worksheet } from './worksheet'
describe('Steps · tải hồ sơ và phiếu học tập', () => {
  it('5 bước; hiện trạng thái tải khi tài liệu chưa nạp', () => {
    expect(STEPS).toHaveLength(5)
    expect(renderToStaticMarkup(<Steps item={getLibraryItems()[0]} />)).toContain('Đang tải hồ sơ thí nghiệm')
  })
  it('phiếu học tập có đủ 4 phần, ẩn khỏi trình đọc màn hình, in qua .worksheet', () => {
    const html = renderToStaticMarkup(<Worksheet item={getLibraryItems()[0]} />)
    expect(html).toContain('class="worksheet"'); expect(html).toContain('aria-hidden="true"')
    for (const h of ['1. Dự đoán', '2. Quan sát', '3. Giải thích', '4. Kết nối và vận dụng']) expect(html).toContain(h)
  })
})
