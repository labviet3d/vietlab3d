// Leader-owned. Coders must not edit; ask the leader instead.
import type { MetalId, MetalForm } from './data/metals'
export type ExperimentId = 'metal-hcl' | 'cu-hno3-dilute' | 'cu-hno3-conc'
export interface ReactionInput {
  experiment?: ExperimentId // default 'metal-hcl'. For cu-hno3-*: metal is Cu, acid kind/strength is FIXED by the id (no free mixing),
                            // cHCl and tempC are ignored, mZn = Cu mass (g), vHCl = acid volume (mL).
  compare?: boolean         // true + a cu-hno3-* id: render the dilute and the concentrated case side by side, same Cu mass and acid volume.
  metal?: MetalId // default 'Zn'. Cu = no reaction with dilute HCl (teaching case).
  form?: MetalForm // default 'granule'. Finer form = larger surface area = faster (qualitative).
  cHCl: number  // mol/L, 0.1-3
  vHCl: number  // mL, 10-100
  mZn: number   // g, 0.1-5 (mass of the chosen metal; name kept for compatibility)
  tempC: number // 20-80
}
export interface ReactionState {
  nZn: number; nHCl: number // mol, initial (nZn = mol of the chosen metal)
  limiting: string          // metal symbol, 'HCl', or 'none' when there is no reaction
  excess: { species: string; mol: number } // metal symbol or 'HCl'
  nH2Max: number           // mol (0 if no reaction)
  rate: number             // 0-1, QUALITATIVE bubbling speed, not real kinetics (0 if no reaction)
  solutionColor: string    // hex
  reacts?: boolean         // false for Cu; undefined = true
  gas?: { formula: 'H2' | 'NO' | 'NO2'; nMax: number; colorless: boolean; turnsBrownInAir: boolean } // set for every experiment
  equation?: string        // plain text with Unicode subscripts, e.g. 'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O'
  progressAt(tSec: number): {
    nH2: number; znRemainingFrac: number // nH2 = mol of the main gas for ANY experiment (name kept for compatibility)
    solutionColor?: string                // changes over time (Cu(NO₃)₂: colourless -> blue); absent = use state.solutionColor
    brownFrac?: number                    // 0-1: share of gas visibly brown (NO2 from the start; NO only after meeting air at the tube mouth)
  }
}
export type ComputeReaction = (i: ReactionInput) => ReactionState
