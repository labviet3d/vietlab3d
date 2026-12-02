import type { ReactionInput } from '../contract'

export const playbackSpeeds = [1, 2, 4] as const
export let playbackSpeed: typeof playbackSpeeds[number] = 1

export function setPlaybackSpeed(speed: typeof playbackSpeed) {
  playbackSpeed = speed
}

export function dropKey(input: ReactionInput, replay: number) {
  return [input.experiment ?? 'metal-hcl', input.compare ?? false, input.metal ?? 'Zn', input.form ?? 'granule', input.mZn, replay].join('/')
}

export function reactionKey(input: ReactionInput) {
  if (!showsAlcoholLamp(input.experiment)) return String(input.vHCl)
  return [input.cHCl, input.vHCl, input.tempC].join('/')
}

export function startPhase(previousDropKey: string | undefined, nextDropKey: string) {
  return previousDropKey === nextDropKey ? 'reaction' : 'drop'
}

export function flameLevel(tempC: number) {
  return Math.min(1, Math.max(0, (tempC - 20) / 60))
}

export function showsAlcoholLamp(experiment: ReactionInput['experiment']) {
  return (experiment ?? 'metal-hcl') === 'metal-hcl'
}

export const tubeBase = 0.06
export const flameBase = 0.265
export const flameHeight = 0.238
export const maxFlicker = 1.065
export const liftDuration = 0.6
const flameGap = 0.025

export function flameScale(level: number) {
  return 0.22 + level * 0.78
}

export function tubeHeight(tempC: number) {
  const level = flameLevel(tempC)
  return level === 0 ? -tubeBase : flameBase + flameHeight * flameScale(level) * maxFlicker + flameGap - tubeBase
}

export function liftHeight(from: number, to: number, elapsed: number) {
  const t = Math.min(1, Math.max(0, elapsed / liftDuration))
  return from + (to - from) * t * t * (3 - 2 * t)
}

export function lampOffset(tubeY: number) {
  const travel = Math.min(1, Math.max(0, (tubeY - 0.23) / 0.055))
  return 0.78 * (1 - travel)
}
