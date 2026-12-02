// Leader-owned reference data. Whitelist only: dilute HCl + these four metals (school-safe). No free mixing.
export type MetalId = 'Mg' | 'Zn' | 'Fe' | 'Cu'
export type MetalForm = 'lump' | 'granule' | 'powder'
// Qualitative surface-area multiplier per form (finer = more surface = faster). Animation only, not measured kinetics.
export const FORM_FACTOR: Record<MetalForm, number> = { lump: 1, granule: 3, powder: 10 }
export const FORM_LABEL_VI: Record<MetalForm, string> = { lump: 'Miếng/thanh', granule: 'Hạt, viên nhỏ', powder: 'Vụn, bột' }
export interface Metal {
  id: MetalId; symbol: string; nameVi: string
  M: number          // g/mol
  z: number          // electrons given: M -> M^z+ ; n(H2) = n(M)*z/2, n(HCl) used = n(M)*z
  reactive: boolean  // reacts with dilute HCl (is before H in the activity series)
  solidColor: string // hex of the piece
  saltColor: string  // hex of the solution after reaction (Fe2+ pale green, others colourless-ish)
  kappa: number      // relative rate constant, QUALITATIVE (Mg fast > Zn > Fe), for animation only
}
export const METALS: Record<MetalId, Metal> = {
  Mg: { id: 'Mg', symbol: 'Mg', nameVi: 'Magie', M: 24.305, z: 2, reactive: true, solidColor: '#c9ced3', saltColor: '#e8f4f8', kappa: 4 },
  Zn: { id: 'Zn', symbol: 'Zn', nameVi: 'Kẽm', M: 65.38, z: 2, reactive: true, solidColor: '#929ca8', saltColor: '#e8f4f8', kappa: 1 },
  Fe: { id: 'Fe', symbol: 'Fe', nameVi: 'Sắt', M: 55.845, z: 2, reactive: true, solidColor: '#6b6f75', saltColor: '#dcefe0', kappa: 0.4 },
  Cu: { id: 'Cu', symbol: 'Cu', nameVi: 'Đồng', M: 63.546, z: 0, reactive: false, solidColor: '#b87333', saltColor: '#f2f8fb', kappa: 0 },
}
