import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { NitricResults } from './nitric'
import { HNO3_CASES } from '../data/experiments'

it('renders the engine equation, gas and limiting reagent in an available result', () => {
  const id = 'cu-hno3-conc'
  const { equation } = HNO3_CASES[id]
  const html = renderToStaticMarkup(<NitricResults cases={[{
    id,
    state: {
      nZn: 1, nHCl: 1, limiting: 'HNO3', excess: { species: 'Cu', mol: 0.75 },
      nH2Max: 0, rate: 0.5, solutionColor: '#ffffff', equation,
      gas: { formula: 'NO2', nMax: 0.5, colorless: false, turnsBrownInAir: false },
      progressAt: () => ({ nH2: 0, znRemainingFrac: 1 }),
    },
  }]} />)
  expect(html).toContain(equation)
  expect(html).toContain('NO₂ · 0,5 mol')
  expect(html).toContain('<td>HNO₃</td>')
  expect(html).toContain('Đang chờ miếng đồng chạm đáy.')
})
