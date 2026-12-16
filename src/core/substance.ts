// Chất là đối tượng, luật phản ứng đa hình (SYSTEM_DESIGN 5.1). Thêm chất = thêm bản ghi dữ liệu, không thêm mã phản ứng.

/** Đặc tính ngoại lệ ghép vào chất (lưỡng tính, bị thụ động hóa…). Chưa có luật nào đọc ở Sprint 1. */
export type Traits = Record<string, unknown>

export interface SubstanceBase {
  id: string; formula: string; iupacName: string
  legacyNames?: string[]; applications?: string[]; traits?: Traits
}

export abstract class Substance {
  readonly id: string
  readonly formula: string
  readonly iupacName: string
  readonly legacyNames: string[]
  readonly applications: string[]
  readonly traits: Traits
  abstract readonly kind: 'metal' | 'acid' | 'base' | 'salt' | 'gas' | 'indicator'
  constructor(d: SubstanceBase) {
    this.id = d.id; this.formula = d.formula; this.iupacName = d.iupacName
    this.legacyNames = d.legacyNames ?? []; this.applications = d.applications ?? []; this.traits = d.traits ?? {}
  }
}

export interface MetalData extends SubstanceBase {
  M: number          // g/mol
  z: number          // hóa trị trong muối với acid loãng (Fe → 2)
  reactive: boolean  // đẩy được H₂ khỏi acid loãng
}
export class Metal extends Substance {
  readonly kind = 'metal'
  readonly M: number; readonly z: number; readonly reactive: boolean
  constructor(d: MetalData) { super(d); this.M = d.M; this.z = d.z; this.reactive = d.reactive }
}

export interface AcidData extends SubstanceBase {
  h: number                                   // số nguyên tử H phân li hoàn toàn (hợp thức)
  M: number
  anion: { formula: string; charge: number }  // vd { formula: 'SO4', charge: 2 }
  anionMassPerCharge: number                  // g/mol trên mỗi điện tích âm
  ka2?: number                                // hằng số phân li nấc 2 (acid 2 nấc có nấc 2 yếu); không có = acid mạnh một nấc
}
export class Acid extends Substance {
  readonly kind = 'acid'
  readonly h: number; readonly M: number; readonly anion: AcidData['anion']
  readonly anionMassPerCharge: number; readonly ka2?: number
  constructor(d: AcidData) { super(d); this.h = d.h; this.M = d.M; this.anion = d.anion; this.anionMassPerCharge = d.anionMassPerCharge; this.ka2 = d.ka2 }
}

export class Base extends Substance { readonly kind = 'base' }
export class Salt extends Substance { readonly kind = 'salt' }
export class Gas extends Substance { readonly kind = 'gas' }
export class Indicator extends Substance { readonly kind = 'indicator' }

export interface RuleContext { a: Substance; b: Substance }

export interface MetalAcidResult {
  occurs: boolean
  metalId: string; acidId: string
  eqText: string
  coef?: { metal: number; acid: number; salt: number; h2: number }
  ratio?: { metal: number; acid: number; salt: number; h2: number } // mol / 1 mol kim loại
  salt?: { formulaText: string; M: number; perMetal: number }
}

export interface ReactionRule<R = unknown> {
  id: string
  priority: number // nhỏ hơn = thử trước; Registry ngoại lệ (sprint sau) dùng số âm
  applies(ctx: RuleContext): boolean
  compute(ctx: RuleContext): R
}

/** Thử lần lượt theo priority; trả về null nếu không luật nào áp dụng. */
export function react(rules: ReactionRule[], ctx: RuleContext): { rule: ReactionRule; result: unknown } | null {
  for (const rule of [...rules].sort((x, y) => x.priority - y.priority)) if (rule.applies(ctx)) return { rule, result: rule.compute(ctx) }
  return null
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const coefStr = (c: number) => (c === 1 ? '' : String(c))
const group = (f: string, n: number) => (n === 1 ? f : `${f}${n}`)
// Gốc đa nguyên tử (SO4, NO3…) cần ngoặc khi n > 1; gốc đơn (Cl) thì không.
const anionPart = (f: string, n: number) => (n > 1 && !/^[A-Z][a-z]?$/.test(f) ? `(${f})${n}` : group(f, n))

/** Muối của kim loại hóa trị z với gốc acid điện tích c: công thức, khối lượng mol, số mol muối trên 1 mol kim loại. */
export function saltOf(metal: Metal, acid: Acid) {
  const c = acid.anion.charge, g = gcd(metal.z, c)
  const a = c / g, b = metal.z / g // a nguyên tử kim loại, b gốc acid
  return {
    formulaText: `${group(metal.formula, a)}${anionPart(acid.anion.formula, b)}`,
    M: a * metal.M + b * c * acid.anionMassPerCharge,
    perMetal: 1 / a,
  }
}

/** Kim loại + acid loãng → muối + H₂ (hoặc không xảy ra nếu kim loại không đẩy được H₂). */
export const MetalAcid: ReactionRule<MetalAcidResult> = {
  id: 'MetalAcid',
  priority: 100,
  applies: ({ a, b }) => a instanceof Metal && b instanceof Acid,
  compute({ a, b }) {
    const metal = a as Metal, acid = b as Acid
    const base = { metalId: metal.id, acidId: acid.id }
    if (!metal.reactive) return { ...base, occurs: false, eqText: `${metal.formula} + ${acid.formula} -> khong xay ra` }
    const salt = saltOf(metal, acid)
    const ratio = { metal: 1, acid: metal.z / acid.h, salt: salt.perMetal, h2: metal.z / 2 }
    let k = 1
    const ok = (kk: number) => Object.values(ratio).every((x) => Math.abs(x * kk - Math.round(x * kk)) < 1e-9)
    while (k <= 8 && !ok(k)) k++
    const coef = { metal: Math.round(ratio.metal * k), acid: Math.round(ratio.acid * k), salt: Math.round(ratio.salt * k), h2: Math.round(ratio.h2 * k) }
    const eqText = `${coefStr(coef.metal)}${metal.formula} + ${coefStr(coef.acid)}${acid.formula} -> ${coefStr(coef.salt)}${salt.formulaText} + ${coefStr(coef.h2)}H2`
    return { ...base, occurs: true, eqText, coef, ratio, salt }
  },
}

/** Dựng Metal/Acid từ bản ghi dữ liệu (định dạng chemistry.json). */
export function buildSubstancesFromRecords(d: {
  metals: Record<string, { name: string; symbol: string; M: number; z: number; reactive: boolean }>
  acids: Record<string, { name: string; formulaText: string; h: number; M: number; anion: { formula: string; charge: number }; anionMassPerCharge: number; ka2?: number }>
}) {
  const metals: Record<string, Metal> = {}, acids: Record<string, Acid> = {}
  for (const [id, m] of Object.entries(d.metals)) metals[id] = new Metal({ id, formula: m.symbol, iupacName: m.name, M: m.M, z: m.z, reactive: m.reactive })
  for (const [id, a] of Object.entries(d.acids)) acids[id] = new Acid({ id, formula: a.formulaText, iupacName: a.name, h: a.h, M: a.M, anion: a.anion, anionMassPerCharge: a.anionMassPerCharge, ka2: a.ka2 })
  return { metals, acids }
}
