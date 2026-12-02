import { expect, it } from 'vitest'
import { dropDuration, dropStart, dropStagger, grainHeight, makeGrains } from './grains'

it('places repeatable grains above the tube and lands all of them before the reaction', () => {
  const grains = makeGrains(5)
  expect(grains).toEqual(makeGrains(5))
  expect(grains).toHaveLength(34)
  for (const grain of grains) {
    expect(grainHeight(-grain.delay, 0.55, grain.bottom)).toBe(dropStart)
    expect(grainHeight(dropDuration + dropStagger - grain.delay, 0.55, grain.bottom)).toBeCloseTo(grain.bottom)
  }
})

it('packs at most 150 powder grains and at most three strips below the minimum fill line', () => {
  const powder = makeGrains(5, 'powder')
  const strips = makeGrains(5, 'lump', 'Mg')
  expect(powder).toHaveLength(150)
  expect(strips).toHaveLength(3)
  for (const piece of [...powder, ...strips]) {
    expect(piece.bottom + piece.height).toBeLessThan(0.55)
  }
})
