import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Controls } from '.'
import { byGrade } from '../data/catalog'
import { FORM_LABEL_VI } from '../data/metals'
import { Catalog } from './learning'

describe('Controls', () => {
  it('renders the four contract ranges, current values, replay, and the equation', () => {
    const html = renderToStaticMarkup(
      <Controls input={{ cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 }} onChange={() => {}} />,
    )

    expect(html.match(/type="range"/g)).toHaveLength(4)
    expect(html).toContain('min="0.1" max="3"')
    expect(html).toContain('min="10" max="100"')
    expect(html).toContain('min="0.1" max="5"')
    expect(html).toContain('min="20" max="80"')
    expect(html).toContain('aria-valuetext="1 mol/L"')
    expect(html).toContain('aria-valuetext="50 mL"')
    expect(html).toContain('aria-valuetext="1 g"')
    expect(html).toContain('aria-valuetext="25 °C"')
    expect(html).toContain('<button type="button">Làm lại</button>')
    expect(html).toContain('Zn + 2HCl → ZnCl₂ + H₂↑')
  })
})

it('locks the sliders until training is completed or explicitly skipped', () => {
  const render = () => renderToStaticMarkup(
    <Controls input={{ cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 }} onChange={() => {}} />,
  )
  try {
    for (const status of [null, 'completed', 'teacher-skip']) {
      vi.stubGlobal('sessionStorage', { getItem: () => status })
      const html = render()
      if (status === null) {
        expect(html).toContain('<fieldset disabled=""><legend>Hãy luyện kỹ năng trước</legend>')
        expect(html).toContain('Bỏ qua (giáo viên)')
      } else {
        expect(html).not.toContain('<fieldset disabled')
        expect(html).toContain(status === 'completed' ? 'Đã hoàn thành luyện kỹ năng.' : 'Đã bỏ qua luyện kỹ năng (giáo viên).')
      }
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

it('shows the form labels and a Cu observation without a reaction', () => {
  const html = renderToStaticMarkup(
    <Controls input={{ metal: 'Cu', form: 'powder', cHCl: 1, vHCl: 50, mZn: 1, tempC: 25 }} onChange={() => {}} />,
  )
  for (const label of Object.values(FORM_LABEL_VI)) expect(html).toContain(label)
  expect(html).toContain('Cu + HCl: không phản ứng')
  expect(html).not.toContain('Thể tích H₂ ở đkc')
})

it('filters catalog cards by grade and provides an empty state for grade 9', () => {
  const render = (grade: number) => renderToStaticMarkup(<Catalog grade={grade} onOpen={() => {}} />)
  expect(render(8)).toContain('Mở mô phỏng')
  expect(render(9)).toContain('Chưa có dữ liệu lớp này')
  expect(render(9)).not.toContain('Mở mô phỏng')
  const [entry] = byGrade(12)
  expect(render(12)).toContain(entry.name)
  expect(render(12)).not.toContain('Mở mô phỏng')
})

it.each(['cu-hno3-dilute', 'cu-hno3-conc'] as const)('limits the controls and shows the warning for %s', (experiment) => {
  const html = renderToStaticMarkup(
    <Controls input={{ experiment, compare: true, cHCl: 2.7, vHCl: 10, mZn: 1, tempC: 77 }} onChange={() => {}} />,
  )
  expect(html.match(/type="range"/g)).toHaveLength(2)
  expect(html).toContain('Khối lượng Cu')
  expect(html).toContain('Thể tích acid mô phỏng')
  expect(html).toContain('CHỈ LÀM MÔ PHỎNG')
  expect(html).toContain('Hãy luyện kỹ năng trước')
  expect(html).toContain('Đồng với HNO₃ loãng')
  expect(html).toContain('Đồng với HNO₃ đặc')
  expect(html).not.toMatch(/Nồng độ HCl|Dạng kim loại|Nhiệt độ|mol\/L|2,7 mol|77 °C/)
})

it('only offers a catalog launch for nitric entries marked available', () => {
  const nitric = byGrade(11).filter(({ id }) => id === 'hb-22' || id === 'hb-23')
  const html = renderToStaticMarkup(<Catalog grade={11} onOpen={() => {}} />)
  expect(nitric).toHaveLength(2)
  for (const { name, simulation } of nitric) {
    const card = html.split('<article').find((part) => part.includes(name))?.split('</article>')[0]
    expect(card).toBeDefined()
    expect(card?.includes('Mở mô phỏng')).toBe(simulation === 'available')
    if (simulation === 'planned') expect(card).toContain('Sắp có')
  }
})
