// Leader-owned. Coders must not edit; ask the leader instead.
import type { MetalId, MetalForm } from './data/metals'
export type ExperimentId = 'metal-hcl' | 'cu-hno3-dilute' | 'cu-hno3-conc'
export interface ReactionInput {
  experiment?: ExperimentId // default 'metal-hcl'. For cu-hno3-*: metal is Cu, acid kind/strength is FIXED by the id (no free mixing),
                            // cHCl and tempC are ignored, mZn = Cu mass (g), vHCl = acid volume (mL).
  compare?: boolean         // true + a cu-hno3-* id: render the dilute and the concentrated case side by side, same Cu mass and acid volume.
  acid?: 'HCl' | 'H2SO4' // Sprint 2: mặc định 'HCl'; chỉ adapter lõi (src/core/adapter.ts) đọc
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

// --- Thư viện thí nghiệm (T1.4, H1). Nguồn: src/data/library.json (sinh từ CL.library của bản HTML legacy). ---
export type LibraryKind = 'hazard' | 'teach'
export type HazardLevel = 1 | 2 | 3 | 4 // 1 SAFE_DEMO, 2 SUPERVISED, 3 VIRTUAL_ONLY, 4 HIGH_RISK
export type HazardLabel = 'SAFE_DEMO' | 'SUPERVISED' | 'VIRTUAL_ONLY' | 'HIGH_RISK'
export interface LibraryDoc {
  ident: string; chem: string; cond: string; before: string; during: string; afterx: string
  macro: string; micro: string; symbol: string; redox: string; use: string
  risk: string[]    // mảng chuỗi "Nhãn: nội dung"
  tools: string     // CHUỖI (không phải mảng), dụng cụ cách nhau bằng dấu phẩy
  simdesc: string; question: string
  links: string[]   // tên tài liệu tham khảo, song song với LibraryItem.refs
}
export interface LibraryItem {
  code: string; grade: 10 | 11 | 12; chapter: string; lesson: string; name: string
  eqs: string[]     // markup phương trình (->, <=>, ->[điều kiện], ^2-, _n); có thể rỗng (7 mục) hoặc là biểu thức K_C
  hazard: string; phen: string
  level: HazardLevel; label: HazardLabel
  ghs: string       // gợi ý, đối chiếu SDS
  videos: string[]  // thường rỗng (99/110)
  refs: string[]; kw: string; source: string
  kind: LibraryKind // legacy chỉ ghi ở 57 mục 'teach'; file JSON đã điền đủ cho 110 mục
  doc: LibraryDoc
}

// --- Sprint 2 (S2.1): trường trung tính, SONG SONG với nZn/znRemainingFrac (không xóa trường cũ). ---
// ReactionInput.acid  : 'HCl' | 'H2SO4' (mặc định 'HCl'); metal có thêm 'Ca' | 'Al' khi dùng lõi (adapter src/core/adapter.ts).
// ReactionState.progressAt(t) trả thêm: solidRemainingFrac (= znRemainingFrac), gasMl, rate (mol/s), heat, flags, phenomena.
// ReactionState trả thêm: limitedBy, duration (giây mô phỏng thật), timeScale.
export interface ReactionStateExt {
  limitedBy?: 'metal' | 'acid' | 'both' | 'none' | 'coating'
  duration?: number; timeScale?: number
}
export interface ProgressExt {
  solidRemainingFrac?: number; gasMl?: number; rate?: number; heat?: number; phenomena?: string[]
}
