import { expect, it, vi } from 'vitest'
import { computeReactionCore as computeReaction } from '../core/adapter'
import { nitricCases } from './cases'

vi.mock('../core/adapter', { spy: true })

it('computes independent dilute and concentrated states from the same settings and shares them across consumers', () => {
  const input = { experiment: 'cu-hno3-conc', compare: true, cHCl: 1, vHCl: 12, mZn: 1.5, tempC: 25 } as const
  const cases = nitricCases(input)
  expect(cases.map(({ id }) => id)).toEqual(['cu-hno3-dilute', 'cu-hno3-conc'])
  expect(cases[0].state).not.toBe(cases[1].state)
  for (const { id } of cases) {
    expect(computeReaction).toHaveBeenCalledWith({ ...input, experiment: id, compare: false, metal: 'Cu', form: 'lump' })
  }
  expect(nitricCases(input)).toBe(cases)
  expect(computeReaction).toHaveBeenCalledTimes(2)
})
