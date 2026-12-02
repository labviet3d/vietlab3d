// Leader-owned. Experiment catalog by grade block. Metadata only: no procedures, quantities or mixing ratios.
// Hazard-bank rows come from scripts/import-catalog.py (reviewed:false until a teacher checks them). Rows are
// searchable info cards; only entries with simulation:'available' have a simulator.
import type { HazardLevel } from './safety'
import hazardBank from './catalog.hazard-bank.json'

export type Simulation = 'available' | 'planned' | 'info-only'
export interface CatalogEntry {
  id: string; source: 'team' | 'hazard-bank'; grade: number; chapter: string; lesson: string
  name: string; equation: string; hazardousSubstances: string; phenomenon: string
  level: HazardLevel; learningForm: string; reviewed: boolean; simulation: Simulation
}

const team: CatalogEntry[] = [{
  id: 'metal-hcl', source: 'team', grade: 8, chapter: 'Chưa đối chiếu SGK', lesson: 'Chưa đối chiếu SGK',
  name: 'Kim loại (Mg, Zn, Fe, Cu) tác dụng với dung dịch HCl loãng', equation: 'M + zHCl → MClz + (z/2)H₂↑',
  hazardousSubstances: 'HCl (ăn mòn), H₂ (dễ cháy)', phenomenon: 'Sủi bọt khí không màu; Mg nhanh nhất, Cu không phản ứng.',
  level: 'SUPERVISED', learningForm: 'Mô phỏng 3D + mức vi mô', reviewed: false, simulation: 'available',
}]

const PLANNED = new Set(['Đồng tác dụng với nitric acid đặc', 'Đồng tác dụng với nitric acid loãng']) // next after Zn/HCl
const bank = (hazardBank as Omit<CatalogEntry, 'simulation'>[]).map((e): CatalogEntry => ({
  ...e, simulation: PLANNED.has(e.name) ? 'planned' : 'info-only',
}))

export const CATALOG: CatalogEntry[] = [...team, ...bank]
export const GRADES = [8, 9, 10, 11, 12] as const // grades 8-9 have no data yet except the team entry (8)
export const byGrade = (g: number) => CATALOG.filter((e) => e.grade === g)
export const chaptersOf = (g: number) => [...new Set(byGrade(g).map((e) => e.chapter))]
