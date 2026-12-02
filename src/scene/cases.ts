import type { ReactionInput, ReactionState } from '../contract'
import type { HnoCase } from '../data/experiments'
import { computeReaction } from '../engine'

const cache = new WeakMap<ReactionInput, { id: HnoCase['id']; state: ReactionState }[]>()

export function nitricCases(input: ReactionInput) {
  const id = input.experiment
  if (!id || id === 'metal-hcl') return []
  const cached = cache.get(input)
  if (cached) return cached
  const ids: HnoCase['id'][] = input.compare ? ['cu-hno3-dilute', 'cu-hno3-conc'] : [id]
  const cases = ids.map((experiment) => ({
    id: experiment,
    state: computeReaction({ ...input, experiment, compare: false, metal: 'Cu', form: 'lump' }),
  }))
  cache.set(input, cases)
  return cases
}

export type NitricPhase = 'waiting' | 'reacting' | 'air' | 'finished'
export const nitricPhaseEvent = 'chemquest:nitric-phase'
export type NitricPhaseUpdate = { id: HnoCase['id']; phase: NitricPhase }
