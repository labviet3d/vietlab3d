import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Button, Chip, IconButton, LevelTag, MetricBar, SegmentedTabs, SliderRow, StatusTag } from './index'

const html = (n: React.ReactElement) => renderToStaticMarkup(n)

describe('thành phần v3', () => {
  it('Button disabled có chữ giải thích và kiểu nét đứt; nút chính có nền accent', () => {
    const off = html(<Button variant="primary" isDisabled disabledNote="Chọn đáp án trước">Kiểm tra</Button>)
    expect(off).toContain('Chọn đáp án trước'); expect(off).toContain('data-[disabled]:border-dashed')
    expect(html(<Button variant="primary">Đi</Button>)).toContain('bg-accent')
  })
  it('IconButton có nhãn đọc được và vùng bấm 44 px (size-11)', () => {
    const h = html(<IconButton icon="timkiem" label="Tìm kiếm" />)
    expect(h).toContain('aria-label="Tìm kiếm"'); expect(h).toContain('size-11')
  })
  it('Chip đang chọn có dấu chọn (không chỉ màu)', () => {
    expect(html(<Chip isSelected onChange={() => {}}>Lớp 10</Chip>)).toContain('aria-pressed="true"')
  })
  it('Mức an toàn 1-4: biểu tượng, kiểu viền và chữ đều khác nhau', () => {
    const hs = ([1, 2, 3, 4] as const).map((l) => html(<LevelTag level={l} />))
    expect(new Set(hs).size).toBe(4)
    expect(hs[2]).toContain('border-double'); expect(hs[3]).toContain('border-4')
    expect(new Set(hs.map((h) => h.match(/<path[^>]*d="[^"]*"/)?.[0])).size).toBe(4)
  })
  it('StatusTag luôn có chữ', () => { for (const s of ['xong', 'dang', 'moi', 'khoa'] as const) expect(html(<StatusTag status={s} />)).toMatch(/<\/svg>[^<]+<\/span>/) })
  it('MetricBar kẹp tỉ lệ 0–100% và có role=meter', () => {
    const h = html(<MetricBar label="x" value={500} max={100} />)
    expect(h).toContain('role="meter"'); expect(h).toContain('width:100%')
    expect(html(<MetricBar label="x" value={-5} max={100} />)).toContain('width:0%')
  })
  it('SliderRow có ô số + thanh, cùng giá trị', () => {
    const h = html(<SliderRow label="Khối lượng" unit="g" min={0} max={1} step={0.1} value={0.3} onChange={() => {}} />)
    expect(h).toContain('inputMode="decimal"'); expect(h).toContain('value="0,3"')
  })
  it('SegmentedTabs có tablist và tab được chọn', () => {
    const h = html(<SegmentedTabs label="Kiểu xem" value="a" onChange={() => {}} items={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]} />)
    expect(h).toContain('role="tablist"'); expect(h).toContain('aria-selected="true"')
  })
})
