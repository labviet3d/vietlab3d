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
  } & ProgressExt
}
export type ComputeReaction = (i: ReactionInput) => ReactionState

// --- Thư viện thí nghiệm (T1.4, H1). Nguồn: src/data/library.json (sinh từ CL.library của bản HTML legacy). ---
export type GroupName = 'Acid' | 'Base' | 'Kim loại' | 'Muối' | 'Khí' | 'Hữu cơ' | 'Khác'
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
// S3.20 (thêm): tách hồ sơ dài khỏi bản tải ban đầu. LibraryItemLite.doc chỉ giữ 3 trường dùng cho tìm kiếm/phân loại đồng bộ;
// hồ sơ đầy đủ nạp trễ qua src/data/docs.ts (loadDocs/getDoc).
export type LibraryDocCore = Pick<LibraryDoc, 'ident' | 'chem' | 'micro'>
export type LibraryItemLite = Omit<LibraryItem, 'doc'> & { doc: LibraryDocCore }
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
  // S3.16 (thêm, scripts/classify-groups.cjs): nhóm chất suy từ chất tham gia của phương trình đầu tiên. Chưa giáo viên duyệt.
  group?: GroupName           // nhóm chính = chất tham gia đầu tiên (không tính nước)
  groups?: GroupName[]        // mọi nhóm của các chất tham gia (bộ lọc nhiều nhãn); luôn chứa group
  groupBasis?: 'eq' | 'name' // 'name' = không có phương trình phản ứng, đoán theo tên
  groupAmbiguous?: boolean    // true: các chất tham gia thuộc ≥2 nhóm, hoặc đoán theo tên
  groupReviewed?: boolean     // false cho đến khi giáo viên duyệt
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

// --- Sprint 2 (S2.3, H4): cảnh, quy trình thao tác ảo, dụng cụ. Nguồn: src/data/{scenes,procs,apparatus}.json (110/110/33). ---
/** Một giai đoạn cảnh (trước – trong – sau). Khóa dùng chung của bản legacy: lq màu lỏng, lv mức lỏng, gc/ga màu/độ đậm khí, sk/sc/sa/sp rắn, bb bọt, lamp đèn… Mọi khóa tùy chọn. */
export type ScenePhase = Record<string, unknown> // cảnh nhiều bình (v là mảng): mỗi giai đoạn khóa '0','1','2' → ScenePhase của từng bình
export interface Scene {
  v: string | string[]             // kiểu cảnh: 'tube' | 'jar' | 'beaker' | 'flask' | 'burner' | 'reactor' | 'cell'; MẢNG khi cảnh có nhiều bình (22/110)
  lab: string | string[]           // cùng độ dài với v
  ph: ScenePhase[]                 // 3 giai đoạn (một số mục có ít hơn)
  tags: [string, number, number, string][] // [nhãn, từ giai đoạn, đến giai đoạn, vị trí]
  hood?: boolean; rc?: unknown; rl?: unknown; burette?: unknown; pin?: unknown
  csq?: 'flash' | 'plume' | 'etch' | 'none' // hiệu ứng hậu quả cho thẻ mức ≥3 (chỉ hình minh họa, không số lượng/điều kiện); đề xuất của tác giả
  csqReviewed?: boolean            // false cho tới khi giáo viên duyệt
}
export interface ProcChem {
  id: string; name: string; f: string // f: 'l' | 's' | 'g' | …
  c?: string; hz: string; waste?: string
  x?: boolean; msg?: string; safety?: boolean // x: chất gây nhiễu/không dùng
}
export interface ProcStep {
  op: 'pour' | 'drop' | 'shake' | 'observe' | 'open' | 'ignite' | 'close' | 'spoon' | 'heat' | 'auto' | 'join' | 'bubble' | 'place' | 'power'
  id: string; short: string; text: string; hint: string
  set: Record<string, unknown>
  chem?: string; v?: number; amt?: number | number[]; qual?: string; n?: number; warn?: string; early?: unknown; q?: unknown
  [k: string]: unknown
}
export interface Proc {
  chems: ProcChem[]; steps: ProcStep[]
  need: [string, ...unknown[]][]   // dụng cụ cần: [id dụng cụ, …]
  trap: unknown; rules: unknown; base?: unknown
}
export interface Apparatus {
  id: string; vi: string; intl: string
  svg: string                      // SVG nội tuyến của bản legacy
  use: string; how: string; err: string; safe: string
}

// S3.22 (thêm): điều chỉnh SỐ LƯỢNG CHẤT cho thẻ mức 1 (SAFE_DEMO). Lõi: src/core/amounts.ts. Không đổi VisualState/ProgressExt cũ.
export interface Adjustable { id: string; label: string; unit: 'g' | 'mL' | 'M' | 'mức'; min: number; max: number; step: number; default: number; reviewed?: boolean /* S3.24: true khi giáo viên đã duyệt (nạp từ phiếu) */ }
export interface AmountProduct { f: string; mol: number; massG: number; role: 'gas' | 'precipitate' | 'dissolved' }
export interface AmountResults {
  limiting: string | null          // công thức chất hết trước; "A và B" nếu hết cùng lúc
  excess: { f: string; mol: number; massG: number } | null
  extentMol: number                // độ tiến triển ξ (mol, theo hệ số phương trình)
  consumed: Record<string, number> // mol mỗi chất tham gia đã dùng
  products: AmountProduct[]
  gasMl?: number                   // mL khí (25 °C, 24,79 L/mol), cùng đơn vị VisualState.gasMl
  precipitateG?: number            // g kết tủa/lớp kim loại bám còn lại
  concentrations?: Record<string, number> // S3.23: mol/L của chất tan sau khi hòa tan (thể tích dung dịch ≈ thể tích nước)
  ph?: { f: string; label: string; ph: number }[] // S3.23: pH từng dung dịch (thẻ so sánh pH)
  emfV?: number                    // S3.23: suất điện động pin (V, 25 °C, phương trình Nernst, bỏ qua hệ số hoạt độ)
}
/** Trạng thái hiển thị cuối phản ứng; trùng tên và nghĩa với các trường chung của VisualState (solidRemainingFrac, gasMl, solutionColor, finished, occurs, phenomena). */
export interface AmountVisual {
  finished: true; occurs: true
  solidRemainingFrac: number       // 0–1, phần chất rắn tham gia còn lại (1 nếu thẻ không có chất rắn tham gia)
  gasMl: number
  solutionColor: string            // nội suy giữa màu đầu và màu cuối của cảnh theo phần chất có màu đã dùng
  precipitateFrac: number          // 0–1, kết tủa/lớp bám so với lượng chất có màu (hoặc Ca(OH)₂) ban đầu
  liquidFrac: number               // 0–1, thể tích dung dịch so với giá trị lớn nhất cho phép (gợi ý mức lỏng)
  phenomena: string[]
  initial?: { liquidFrac: number; solidFrac?: number; concFrac?: number } // trạng thái ĐẦU theo giá trị người dùng: mức lỏng (0–1 so với tối đa), vị trí khối lượng chất rắn và nồng độ trong khoảng cho phép (0–1)
  consistency?: number             // S3.25: 0–1 độ đặc/độ dẻo ĐỊNH TÍNH (chỉ thẻ thang "mức" như DH12-010), không phải đại lượng đo
  tubes?: { label: string; solutionColor: string }[] // S3.23: thẻ nhiều ống (so sánh pH): màu chỉ thị vạn năng quy ước theo từng ống
}
export interface AmountsOutput { values: Record<string, number>; clamped: Record<string, { requested: number; used: number }>; ignored: string[]; results: AmountResults; visual: AmountVisual; notes: string[] }
