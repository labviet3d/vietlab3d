import { expect, it } from 'vitest'
import { dropKey, flameBase, flameHeight, flameLevel, flameScale, lampOffset, liftHeight, maxFlicker, showsAlcoholLamp, startPhase, tubeBase, tubeHeight } from './playback'

const input = { cHCl: 1, vHCl: 50, tempC: 25, mZn: 1 }

it('drops initially and for changes to the metal or replay; other sliders restart at the bottom', () => {
  const key = dropKey(input, 0)
  expect(startPhase(undefined, key)).toBe('drop')
  for (const change of [{ cHCl: 2 }, { vHCl: 25 }, { tempC: 60 }]) {
    const next = dropKey({ ...input, ...change }, 0)
    expect(next).toBe(key)
    expect(startPhase(key, next)).toBe('reaction')
  }
  for (const next of [
    dropKey({ ...input, mZn: 2 }, 0), dropKey({ ...input, metal: 'Fe' }, 0),
    dropKey({ ...input, form: 'lump' }, 0), dropKey(input, 1),
    dropKey({ ...input, experiment: 'cu-hno3-dilute' }, 0), dropKey({ ...input, compare: true }, 0),
  ]) {
    expect(next).not.toBe(key)
    expect(startPhase(key, next)).toBe('drop')
  }
})

it('grows the flame from zero to maximum and only shows the lamp with HCl', () => {
  expect(flameLevel(20)).toBe(0)
  expect(flameLevel(80)).toBe(1)
  expect(flameLevel(90)).toBe(1)
  for (let temperature = 21; temperature <= 80; temperature++) {
    expect(flameLevel(temperature)).toBeGreaterThan(flameLevel(temperature - 1))
  }
  expect(showsAlcoholLamp(undefined)).toBe(true)
  expect(showsAlcoholLamp('cu-hno3-dilute')).toBe(false)
  expect(showsAlcoholLamp('cu-hno3-conc')).toBe(false)
})

it('lifts the tube above the flame, eases both ways and keeps the cold lamp clear of the tube', () => {
  const cold = tubeHeight(20)
  expect(cold + tubeBase).toBe(0)
  expect(lampOffset(cold)).toBeGreaterThan(0.6)
  for (const temperature of [20.01, 25, 50, 80]) {
    const hot = tubeHeight(temperature)
    const tip = flameBase + flameHeight * flameScale(flameLevel(temperature)) * maxFlicker
    expect(hot + tubeBase - tip).toBeCloseTo(0.025)
    expect(lampOffset(hot)).toBe(0)
    expect(liftHeight(cold, hot, 0)).toBe(cold)
    expect(liftHeight(cold, hot, 0.15)).toBeLessThan(cold + (hot - cold) / 4)
    expect(liftHeight(cold, hot, 0.6)).toBeCloseTo(hot)
    expect(liftHeight(hot, cold, 0.6)).toBeCloseTo(cold)
  }
})

it('keeps the same lift target when other HCl sliders change', () => {
  const lift = (settings: typeof input) => tubeHeight(settings.tempC)
  expect(lift({ ...input, cHCl: 0.5 })).toBe(lift(input))
  expect(lift({ ...input, vHCl: 10 })).toBe(lift(input))
})
