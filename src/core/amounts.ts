// S3.22: điều chỉnh SỐ LƯỢNG CHẤT cho thẻ mức 1 (SAFE_DEMO). Tính tất định từ phương trình hợp thức của thẻ; không có AI, không tốc độ.
// Chỉ thẻ mức 1; mức ≥2 khóa (adjustables → null). Cấu hình (khoảng, mặc định) ở src/data/amounts.json: giá trị minh họa chưa giáo viên duyệt.
import type { Adjustable, AmountProduct, AmountResults, AmountsOutput, AmountVisual, LibraryItem } from '../contract'
import cfgJson from '../data/amounts.json'
import scenesJson from '../data/scenes.json'
import { check, parseEq, parseSpecies, type ParsedEq } from './library'

/** Khối lượng mol nguyên SGK (GDPT 2018, như bản HTML chuẩn D7). */
export const ATOMIC_MASS: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Ag: 108, Ba: 137 }
const VM_MOL_L = 24.79 // L/mol, 25 °C, 1 bar (cùng VisualState.gasMl)

interface Input { f: string; kind: 'solid' | 'solution' | 'gas'; mass?: Adjustable; vol?: Adjustable; conc?: Adjustable }
interface Card {
  eq: number; inputs: Input[]; colored?: string; solid?: string; gas?: string; precipitate?: string; precipitateKind?: string
  endothermic?: boolean; catalyst?: string; then?: { eq: number; consume: string; with: string }
}
const CARDS = cfgJson.cards as unknown as Record<string, Card>
const UNSUPPORTED = cfgJson.unsupported as Record<string, string>
type Rxn = Extract<ParsedEq, { type: 'rxn' }>

export function molarMass(formula: string): number {
  const sp = parseSpecies(formula)
  if (!sp) throw new Error(`Công thức không đọc được: ${formula}`)
  return Object.entries(sp.atoms).reduce((s, [el, n]) => { if (!(el in ATOMIC_MASS)) throw new Error(`Thiếu khối lượng mol của ${el}`); return s + ATOMIC_MASS[el] * n }, 0)
}
const rxn = (it: LibraryItem, k: number): Rxn => {
  const e = parseEq(it.eqs[k])
  if (e.type !== 'rxn' || check(e).skipped) throw new Error(`${it.code}: phương trình ${k} không hợp thức/đọc được`)
  return e
}

export interface Support { supported: boolean; reason: string }
/** Có hỗ trợ điều chỉnh lượng không, kèm lý do bằng chữ (cho giao diện hiện lý do khóa). */
export function amountSupport(it: LibraryItem): Support {
  if (it.level !== 1) return { supported: false, reason: `Chỉ thí nghiệm mức SAFE_DEMO (mức 1) được điều chỉnh lượng chất; thẻ này là mức ${it.level} (${it.label}). Không nhập lượng tự do cho thí nghiệm có nguy hiểm.` }
  if (!CARDS[it.code]) return { supported: false, reason: UNSUPPORTED[it.code] ?? 'Chưa có mô hình tính theo lượng chất cho thẻ này.' }
  return { supported: true, reason: '' }
}
const paramsOf = (c: Card): Adjustable[] => c.inputs.flatMap((i) => (i.kind === 'solution' ? [i.vol!, i.conc!] : [i.kind === 'solid' ? i.mass! : i.vol!]))
/** Danh sách đại lượng điều chỉnh được; null nếu khóa/không hỗ trợ (xem amountSupport để biết lý do). */
export function adjustables(it: LibraryItem): Adjustable[] | null {
  return amountSupport(it).supported ? paramsOf(CARDS[it.code]).map((a) => ({ ...a })) : null
}

const clampTo = (a: Adjustable, v: unknown) => {
  const x = typeof v === 'number' && Number.isFinite(v) ? v : a.default
  return Math.min(a.max, Math.max(a.min, x))
}
const moles = (i: Input, v: Record<string, number>): number =>
  i.kind === 'solid' ? v[i.mass!.id] / molarMass(i.f) : i.kind === 'solution' ? (v[i.vol!.id] / 1000) * v[i.conc!.id] : v[i.vol!.id] / 1000 / VM_MOL_L

const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16))
const mix = (a: string, b: string, t: number) => {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return b
  const [x, y] = [hex(a), hex(b)]
  return '#' + x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join('')
}
const sceneColors = (code: string): [string, string] => {
  const sc = (scenesJson as unknown as Record<string, { v: unknown; ph: Record<string, unknown>[] }>)[code]
  const at = (i: number) => { const p = Array.isArray(sc.v) ? (sc.ph[i] as unknown as Record<string, unknown>[])[0] : sc.ph[i]; return typeof p?.lq === 'string' ? p.lq : null }
  const first = at(0) ?? '#eaf4f9', last = [...sc.ph.keys()].reverse().map(at).find(Boolean) ?? first
  return [first, last]
}

/** Tính kết quả theo lượng người dùng đặt. Giá trị ngoài khoảng bị kẹp; thiếu/không hợp lệ → mặc định; id lạ bị bỏ qua. null nếu thẻ khóa. */
export function computeWith(it: LibraryItem, values: Record<string, number> = {}): AmountsOutput | null {
  if (!amountSupport(it).supported) return null
  const c = CARDS[it.code], ps = paramsOf(c), v: Record<string, number> = {}, clamped: AmountsOutput['clamped'] = {}
  for (const a of ps) {
    v[a.id] = clampTo(a, values[a.id])
    if (a.id in values && values[a.id] !== v[a.id]) clamped[a.id] = { requested: values[a.id], used: v[a.id] }
  }
  const ignored = Object.keys(values).filter((k) => !ps.some((a) => a.id === k))
  const eq = rxn(it, c.eq), n0: Record<string, number> = {}
  for (const i of c.inputs) n0[i.f] = moles(i, v)
  // ξ = min(n/hệ số) trên các chất ta kiểm soát; chất không điều chỉnh (nước, chất xúc tác) coi là dư.
  const coef = (f: string) => eq.lhs.find((t) => t.formula === f)!.coef
  const ratio = c.inputs.map((i) => ({ f: i.f, x: n0[i.f] / coef(i.f) }))
  const xi = Math.min(...ratio.map((r) => r.x))
  const tie = ratio.filter((r) => Math.abs(r.x - xi) <= 1e-9 * Math.max(1, xi)).map((r) => r.f)
  const consumed: Record<string, number> = {}
  for (const i of c.inputs) consumed[i.f] = coef(i.f) * xi
  const left = c.inputs.map((i) => ({ f: i.f, mol: n0[i.f] - consumed[i.f] })).filter((l) => l.mol > 1e-12)
  const ex = left.length ? left.reduce((a, b) => (b.mol > a.mol ? b : a)) : null
  const products: AmountProduct[] = eq.rhs.filter((t) => t.formula !== 'H2O').map((t) => {
    const mol = t.coef * xi
    return { f: t.formula, mol, massG: mol * molarMass(t.formula), role: t.formula === c.gas ? 'gas' : t.formula === c.precipitate ? 'precipitate' : 'dissolved' }
  })
  // Bước 2 (chỉ nước vôi trong): CO₂ dư hòa tan kết tủa CaCO₃ theo CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂ (1:1).
  if (c.then) {
    const e2 = rxn(it, c.then.eq), pr = products.find((p) => p.f === c.then!.consume)!
    const xi2 = Math.min(pr.mol / e2.lhs.find((t) => t.formula === c.then!.consume)!.coef, (n0[c.then.with] - consumed[c.then.with]) / e2.lhs.find((t) => t.formula === c.then!.with)!.coef)
    const x2 = Math.max(0, xi2)
    pr.mol -= x2; pr.massG = pr.mol * molarMass(pr.f); consumed[c.then.with] += x2
    for (const t of e2.rhs) products.push({ f: t.formula, mol: t.coef * x2, massG: t.coef * x2 * molarMass(t.formula), role: 'dissolved' })
    const lc = left.find((l) => l.f === c.then!.with); if (lc) lc.mol -= x2
  }
  const exFinal = c.inputs.map((i) => ({ f: i.f, mol: n0[i.f] - consumed[i.f] })).filter((l) => l.mol > 1e-12).sort((a, b) => b.mol - a.mol)[0] ?? ex
  const gas = products.find((p) => p.role === 'gas'), pre = products.find((p) => p.role === 'precipitate')
  const results: AmountResults = {
    limiting: tie.join(' và '),
    excess: exFinal && !(tie.length === c.inputs.length) ? { f: exFinal.f, mol: exFinal.mol, massG: exFinal.mol * molarMass(exFinal.f) } : null,
    extentMol: xi, consumed, products,
    ...(gas ? { gasMl: gas.mol * VM_MOL_L * 1000 } : {}), ...(pre ? { precipitateG: pre.massG } : {}),
  }
  // Hiển thị
  const col = c.colored ?? null, [c0, c1] = sceneColors(it.code)
  const frac = (f: string) => (n0[f] > 0 ? Math.min(1, consumed[f] / n0[f]) : 0)
  const sol = c.solid ? c.inputs.find((i) => i.f === c.solid)! : null
  const volIn = c.inputs.find((i) => i.kind === 'solution')?.vol
  const nColored = col ? n0[col] : c.precipitate && c.then ? n0['Ca(OH)2'] : 0
  const visual: AmountVisual = {
    finished: true, occurs: true,
    solidRemainingFrac: sol ? Math.max(0, 1 - frac(sol.f)) : 1,
    gasMl: results.gasMl ?? 0,
    solutionColor: col ? mix(c0, c1, frac(col)) : c1,
    precipitateFrac: pre && nColored > 0 ? Math.min(1, pre.mol / nColored) : 0,
    liquidFrac: volIn ? v[volIn.id] / volIn.max : 0,
    phenomena: [],
  }
  const ph = visual.phenomena
  if (results.gasMl) ph.push(`Sủi bọt khí ${gas!.f}: khoảng ${results.gasMl.toFixed(1)} mL (25 °C).`)
  if (sol) ph.push(visual.solidRemainingFrac < 0.005 ? `${sol.f} tan/phản ứng hết.` : `${sol.f} còn dư ${(visual.solidRemainingFrac * 100).toFixed(0)}%.`)
  if (col) ph.push(frac(col) > 0.995 ? `${col} hết: dung dịch mất màu của ${col}.` : `Màu dung dịch nhạt đi ${(frac(col) * 100).toFixed(0)}% so với ban đầu.`)
  if (c.then && pre) ph.push(pre.mol < 1e-9 ? 'Nước vôi trong lại trong suốt (kết tủa đã tan do CO₂ dư).' : visual.precipitateFrac > 0.995 ? 'Vẩn đục cực đại (CaCO₃).' : 'Có vẩn đục CaCO₃.')
  const notes = [
    `Phương trình: ${it.eqs[c.eq]}. Lượng tính tất định từ hệ số phương trình và khối lượng mol nguyên SGK; không đo tốc độ.`,
    'Khoảng điều chỉnh và lượng mặc định là giá trị minh họa cỡ ống nghiệm, CHƯA giáo viên duyệt.',
    ...(c.endothermic ? ['Phản ứng thu nhiệt (định tính): không tính độ giảm nhiệt độ.'] : []),
    ...(c.catalyst ? [`${c.catalyst} chỉ là chất xúc tác: không thay đổi lượng sản phẩm, chỉ nhanh hơn (không mô hình tốc độ).`] : []),
    ...Object.entries(clamped).map(([id, x]) => `${id}: giá trị ${x.requested} ngoài khoảng, đã dùng ${x.used}.`),
  ]
  return { values: v, clamped, ignored, results, visual, notes }
}
