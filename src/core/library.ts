// Chuyển từ legacy library.js (phần thuần logic; HTML/câu hỏi chưa chuyển). Test đối chiếu legacy: library.test.ts.
import type { HazardLevel, LibraryItem } from '../contract'
import { docOf } from '../data/docs'

export const LEVELS: Record<HazardLevel, { code: string; label: string; name: string; vi: string; cls: string }> = {
 "1": {
  "code": "SAFE_DEMO",
  "label": "An toàn minh họa",
  "name": "Mức 1 – An toàn minh họa",
  "vi": "Có thể xem xét dùng trong hoạt động thực nghiệm phù hợp điều kiện nhà trường.",
  "cls": "l1"
 },
 "2": {
  "code": "SUPERVISED",
  "label": "Cần giám sát",
  "name": "Mức 2 – Cần giám sát",
  "vi": "Cần giáo viên giám sát, đánh giá rủi ro và phương tiện bảo vệ phù hợp.",
  "cls": "l2"
 },
 "3": {
  "code": "VIRTUAL_ONLY",
  "label": "Chỉ mô phỏng",
  "name": "Mức 3 – Chỉ mô phỏng",
  "vi": "Ưu tiên mô phỏng và video chuyên nghiệp; không để học sinh tự thực hiện ngoài đời thật (học sinh chỉ thao tác trong mô phỏng).",
  "cls": "l3"
 },
 "4": {
  "code": "HIGH_RISK",
  "label": "Rủi ro cao",
  "name": "Mức 4 – Rủi ro cao",
  "vi": "Không thực nghiệm trong lớp học. Chỉ dùng mô phỏng (học sinh chỉ thao tác ảo), video tư liệu phù hợp và phân tích hiện tượng.",
  "cls": "l4"
 }
}

/** Thứ tự bài học theo chương trình; bài chưa liệt kê xếp sau. */
export const LESSON_ORDER: string[] = [
 "Xu hướng biến đổi tính chất của nguyên tố trong chu kì và nhóm",
 "Xu hướng biến đổi thành phần và tính chất của oxide và hydroxide",
 "Bài 11. Liên kết ion",
 "Liên kết cộng hóa trị – độ phân cực",
 "Bài 15. Phản ứng oxi hóa – khử",
 "Bài 17. Biến thiên enthalpy trong các phản ứng hóa học",
 "Bài 19. Tốc độ phản ứng",
 "Bài 21. Nhóm halogen",
 "Bài 22. Hydrogen halide. Muối halide",
 "Khái niệm về cân bằng hóa học",
 "Khái niệm về cân bằng hóa học / Ammonia – Muối ammonium",
 "Cân bằng trong dung dịch nước",
 "pH của dung dịch. Chuẩn độ acid – base",
 "Nitrogen",
 "Ammonia – Muối ammonium",
 "Một số hợp chất của nitrogen với oxygen",
 "Sulfur và sulfur dioxide",
 "Sulfuric acid và muối sulfate",
 "Alkane",
 "Hydrocarbon không no",
 "Arene (hydrocarbon thơm)",
 "Alcohol",
 "Phenol",
 "Hợp chất carbonyl",
 "Carboxylic acid",
 "Ester – Lipid",
 "Xà phòng và chất giặt rửa",
 "Glucose và fructose",
 "Saccharose và maltose",
 "Tinh bột và cellulose",
 "Amine",
 "Amino acid và peptide",
 "Protein và enzyme",
 "Đại cương về polymer",
 "Đại cương về polymer / Vật liệu polymer",
 "Vật liệu polymer",
 "Thế điện cực và nguồn điện hóa học",
 "Điện phân",
 "Tính chất của kim loại",
 "Sự ăn mòn kim loại",
 "Tách kim loại",
 "Nhóm IA",
 "Nhóm IIA",
 "Nước cứng",
 "Sơ lược về kim loại chuyển tiếp dãy thứ nhất",
 "Phức chất"
]

const SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹'

export interface Species { atoms: Record<string, number>; charge: number }
export interface Term { coef: number; formula: string; sp: Species | null }
export type ParsedEq =
  | { type: 'expr'; raw: string }
  | { type: 'rxn'; raw: string; arrow: '→' | '⇌'; cond: string; lhs: Term[]; rhs: Term[] }
export type CheckResult =
  | { skipped: true; reason: string }
  | { skipped: false; atomsOk: boolean; chargeOk: boolean; bad: string[]; qL: number; qR: number; ok: boolean }

/** Đọc công thức; null nếu không đọc được (polymer, hydrate, hệ số n). */
export function parseSpecies(raw: string): Species | null {
  let s = String(raw).replace(/[↑↓]/g, '').trim()
  if (!s || /_n|·/.test(s) || /^[0-9]*n[A-Z(\[]/.test(raw.trim())) return null
  let charge = 0
  const m = s.match(/\^(\d*)([+-])$/)
  if (m) { charge = (m[1] ? parseInt(m[1], 10) : 1) * (m[2] === '+' ? 1 : -1); s = s.slice(0, m.index) }
  if (/\^/.test(s)) return null
  s = s.replace(/=/g, '').replace(/-/g, '') // liên kết đôi/đơn chỉ để dễ đọc
  let i = 0
  const num = () => { const st = i; while (i < s.length && /[0-9]/.test(s[i])) i++; return i > st ? parseInt(s.slice(st, i), 10) : 1 }
  const grp = (close: string | null): Record<string, number> | null => {
    const atoms: Record<string, number> = {}
    while (i < s.length) {
      const c = s[i]
      if (c === ')' || c === ']') { if (close && c === close) { i++; return atoms } return null }
      if (c === '(' || c === '[') {
        i++
        const inner = grp(c === '(' ? ')' : ']')
        if (!inner) return null
        const k = num()
        for (const e of Object.keys(inner)) atoms[e] = (atoms[e] || 0) + inner[e] * k
      } else if (/[A-Z]/.test(c)) {
        let el = c; i++
        if (i < s.length && /[a-z]/.test(s[i])) { el += s[i]; i++ }
        atoms[el] = (atoms[el] || 0) + num()
      } else return null
    }
    return close ? null : atoms
  }
  const atoms = grp(null)
  if (!atoms || !Object.keys(atoms).length) return null
  return { atoms, charge }
}

/** Đọc phương trình dạng "2Fe + 3Cl2 ->[t°] 2FeCl3". */
export function parseEq(raw: string): ParsedEq {
  const m = raw.match(/\s*(->|<=>)(?:\[([^\]]*)\])?\s*/)
  if (!m || m.index === undefined) return { type: 'expr', raw }
  const side = (str: string): Term[] => str.split(' + ').map((t) => {
    const mm = t.trim().match(/^(\d*)\s*(.*)$/)!
    return { coef: mm[1] ? parseInt(mm[1], 10) : 1, formula: mm[2], sp: parseSpecies(mm[2]) }
  })
  return { type: 'rxn', raw, arrow: m[1] === '->' ? '→' : '⇌', cond: m[2] || '',
    lhs: side(raw.slice(0, m.index)), rhs: side(raw.slice(m.index + m[0].length)) }
}

/** Kiểm cân bằng nguyên tử và điện tích. Biểu thức/polymer trả skipped (kiểm bằng tay). */
export function check(eq: ParsedEq): CheckResult {
  if (eq.type !== 'rxn') return { skipped: true, reason: 'biểu thức' }
  const all = eq.lhs.concat(eq.rhs)
  if (all.some((x) => !x.sp)) return { skipped: true, reason: 'có chất dạng polymer/hydrate hoặc hệ số n – kiểm tra bằng tay' }
  const tot = (side: Term[]) => {
    const a: Record<string, number> = {}
    let q = 0
    for (const x of side) {
      for (const e of Object.keys(x.sp!.atoms)) a[e] = (a[e] || 0) + x.coef * x.sp!.atoms[e]
      q += x.coef * x.sp!.charge
    }
    return { a, q }
  }
  const l = tot(eq.lhs), r = tot(eq.rhs), bad: string[] = []
  for (const e of new Set([...Object.keys(l.a), ...Object.keys(r.a)])) {
    if ((l.a[e] || 0) !== (r.a[e] || 0)) bad.push(`${e}: ${l.a[e] || 0} ≠ ${r.a[e] || 0}`)
  }
  return { skipped: false, atomsOk: bad.length === 0, chargeOk: l.q === r.q, bad, qL: l.q, qR: r.q, ok: bad.length === 0 && l.q === r.q }
}

export const sumCoef = (eq: Extract<ParsedEq, { type: 'rxn' }>) => eq.lhs.concat(eq.rhs).reduce((s, x) => s + x.coef, 0)

/** Chuỗi Unicode thuần: H2O → H₂O, Fe^3+ → Fe³⁺. */
export function speciesUni(f: string): string {
  let s = String(f).replace(/[↑↓]/g, ''), ch = ''
  const m = s.match(/\^(\d*)([+-])$/)
  if (m) { ch = m[1].split('').map((c) => SUPD[+c]).join('') + (m[2] === '+' ? '⁺' : '⁻'); s = s.slice(0, m.index) }
  s = s.replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, n: string) => a + n.split('').map((c) => SUBD[+c]).join(''))
  return s + ch
}

export function eqUni(eq: ParsedEq): string {
  if (eq.type !== 'rxn') return eq.raw.replace(/@\((.*)\|(.*)\)/, '($1)/($2)')
  const side = (a: Term[]) => a.map((x) => (x.coef > 1 ? x.coef : '') + speciesUni(x.formula)).join(' + ')
  return `${side(eq.lhs)} ${eq.cond ? `[${eq.cond}] ` : ''}${eq.arrow} ${side(eq.rhs)}`
}

/** Bỏ dấu, chỉ số trên/dưới, hạ chữ thường: dùng để tìm kiếm. */
export function norm(s: unknown): string {
  return String(s || '').replace(/[₀-₉]/g, (c) => String(SUBD.indexOf(c))).replace(/⁺/g, '+').replace(/⁻/g, '-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(SUPD.indexOf(c))).replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export const category = (it: LibraryItem): string => (docOf(it).ident || '').match(/Phân loại:\s*([^.]*)/)?.[1].trim() ?? ''
export const kindOf = (it: LibraryItem): 'teach' | 'hazard' => (it.kind === 'teach' ? 'teach' : 'hazard')

const hayCache = new WeakMap<LibraryItem, string>()
export function haystack(it: LibraryItem): string {
  let h = hayCache.get(it)
  if (h === undefined) {
    const d = docOf(it) // chỉ dùng chem/ident/micro, có sẵn cả ở bản lite
    h = norm([it.code, it.name, it.chapter, it.lesson, it.hazard, it.phen, it.kw, it.eqs.join(' '), d.chem, d.ident, d.micro].join(' '))
    hayCache.set(it, h)
  }
  return h
}

export const chapNum = (ch: string): number => { const m = /Chương\s+(\d+)/.exec(ch || ''); return m ? parseInt(m[1], 10) : 99 }
export const lessonIdx = (ls: string): number => { const i = LESSON_ORDER.indexOf(ls); return i < 0 ? 999 : i }

/** Sắp theo chương trình: lớp → chương → bài → (dạy học trước) → mã. Ổn định, không đổi mảng gốc. */
export function sort(list: LibraryItem[]): LibraryItem[] {
  return list.map((it, i) => ({ it, i })).sort((a, b) => {
    const x = a.it, y = b.it
    return (x.grade - y.grade) || (chapNum(x.chapter) - chapNum(y.chapter)) || (lessonIdx(x.lesson) - lessonIdx(y.lesson)) ||
      ((kindOf(x) === 'teach' ? 0 : 1) - (kindOf(y) === 'teach' ? 0 : 1)) || (x.code < y.code ? -1 : x.code > y.code ? 1 : 0) || (a.i - b.i)
  }).map((o) => o.it)
}

export interface LibraryFilter {
  grade?: number | string; chapter?: string; lesson?: string; level?: number | string
  kind?: 'teach' | 'hazard'; category?: string; q?: string
}
/** Lọc theo các trường (AND) và từ khóa q (mọi từ phải có trong haystack, không dấu). */
export function filter(list: LibraryItem[], f: LibraryFilter): LibraryItem[] {
  const q = norm(f.q || '').trim().split(/\s+/).filter(Boolean)
  return list.filter((it) => {
    if (f.grade && String(it.grade) !== String(f.grade)) return false
    if (f.kind && kindOf(it) !== f.kind) return false
    if (f.chapter && it.chapter !== f.chapter) return false
    if (f.lesson && it.lesson !== f.lesson) return false
    if (f.level && String(it.level) !== String(f.level)) return false
    if (f.category && category(it) !== f.category) return false
    const h = haystack(it)
    return q.every((w) => h.includes(w))
  })
}

export type LibraryTree = Record<string, Record<string, Record<string, LibraryItem[]>>>
/** Cây lớp → chương → bài → [mục], đã sắp theo chương trình. */
export function tree(list: LibraryItem[]): LibraryTree {
  const t: LibraryTree = {}
  for (const it of sort(list)) ((t[it.grade] ??= {})[it.chapter] ??= {})[it.lesson] = [...(t[it.grade][it.chapter]?.[it.lesson] ?? []), it]
  return t
}

export function uniq(list: LibraryItem[], key: keyof LibraryItem | ((it: LibraryItem) => string)): string[] {
  const s = new Set<string>()
  for (const it of list) { const v = typeof key === 'function' ? key(it) : it[key]; if (v) s.add(String(v)) }
  return [...s]
}

export function format(it: LibraryItem): string {
  return { 1: 'Có thể xem xét thực nghiệm phù hợp điều kiện nhà trường; mô phỏng bổ trợ.',
    2: 'Biểu diễn có kiểm soát của giáo viên hoặc video; mô phỏng bổ trợ.',
    3: 'Video chuyên nghiệp và mô phỏng 2D/3D; học sinh không tự thực hiện.',
    4: 'Chỉ mô phỏng khoa học và hoạt ảnh; KHÔNG làm thí nghiệm trong lớp học.' }[it.level]
}

// ---- S2.2: HTML công thức và bộ câu hỏi của thư viện (chuyển từ legacy library.js) ----
const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
export function speciesHtml(f: string): string {
  let s = esc(f), ch = ''
  const m = s.match(/\^(\d*)([+-])$/)
  if (m) { ch = `<sup>${m[1]}${m[2] === '+' ? '+' : '−'}</sup>`; s = s.slice(0, m.index) }
  s = s.replace(/_n/g, '<sub>n</sub>').replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>').replace(/<sub>n<\/sub>/g, '<sub><i>n</i></sub>')
  return s + ch
}
export function exprHtml(raw: string): string {
  const fm = (t: string) => esc(t).replace(/\^(\d+)/g, '<sup>$1</sup>').replace(/([A-Za-z\]])(\d+)/g, '$1<sub>$2</sub>').replace(/_([A-Za-z]+)/g, '<sub>$1</sub>')
  const m = raw.match(/^(.*?)@\((.*)\|(.*)\)\s*$/)
  if (!m) return fm(raw)
  return `${fm(m[1])}<span class="frac"><span class="num">${fm(m[2])}</span><span class="den">${fm(m[3])}</span></span>`
}
export function eqHtml(eq: ParsedEq): string {
  if (eq.type === 'expr') return exprHtml(eq.raw)
  const side = (a: Term[]) => a.map((x) => (x.coef > 1 ? `<span class="coef">${x.coef}</span>` : '') + speciesHtml(x.formula)).join(' + ')
  const arrow = `<span class="arr${eq.cond ? ' has-cond' : ''}">${eq.cond ? `<span class="cond">${esc(eq.cond)}</span>` : ''}<span class="arrow">${eq.arrow}</span></span>`
  return `${side(eq.lhs)} ${arrow} ${side(eq.rhs)}`
}
export function gcdReduced(eq: Extract<ParsedEq, { type: 'rxn' }>): boolean {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
  return eq.lhs.concat(eq.rhs).map((x) => x.coef).reduce(g, 0) === 1
}

export function shuffle<T>(arr: T[], seed: number): T[] { // xáo trộn có hạt giống (LCG của legacy)
  const a = arr.slice()
  let s = seed
  const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export function hash(str: string): number { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000003; return h }
const firstSentence = (s: string) => String(s || '').split(/(?<=[.;])\s/)[0].replace(/\s+$/, '')
export const levelOptions = () => ([1, 2, 3, 4] as HazardLevel[]).map((l) => ({ id: l, text: LEVELS[l].name }))

/** 4 phương án hiện tượng: 1 đúng + 3 nhiễu từ phản ứng khác (bước "Dự đoán"). */
export function phenOptions(it: LibraryItem, list: LibraryItem[]): { text: string; ok: boolean }[] {
  const right = firstSentence(it.phen), seed = hash(it.code)
  const pool = shuffle(list.filter((x) => x.code !== it.code && firstSentence(x.phen) !== right), seed).slice(0, 3)
  return shuffle([{ text: right, ok: true }, ...pool.map((x) => ({ text: firstSentence(x.phen), ok: false }))], seed + 1)
}

// --- Đáp án nhiễu gần chủ đề cho bước Dự đoán ---
const SUB: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' }
const plain = (t: string) => t.replace(/[₀-₉]/g, (c) => SUB[c])
/** Công thức hóa học xuất hiện trong chữ (CO2, NH4NO3, HCl, I2...). */
export const formulasIn = (t: string): Set<string> => new Set(plain(t).match(/\b(?:[A-Z][a-z]?\d*){2,}\b|\b[A-Z][a-z]?\d+\b/g) ?? [])
/** Loại hiện tượng quan sát được (khí, kết tủa, đổi màu, nhiệt, cháy, tan) lấy từ chữ mô tả. */
export function phenTypes(t: string): Set<string> {
  const x = t.toLowerCase(), out = new Set<string>()
  const rules: [string, RegExp][] = [['khi', /khí|sủi|bọt|bay lên/], ['ketua', /kết tủa|đục|vẩn|chất rắn/], ['mau', /màu|chuyển|nhạt|đậm|xanh|vàng|đỏ|tím|nâu|trắng/], ['nhiet', /nóng|nhiệt|lạnh|tỏa/], ['chay', /cháy|lửa|nổ|sáng/], ['tan', /tan|hòa tan|biến mất/]]
  for (const [k, re] of rules) if (re.test(x)) out.add(k)
  return out
}
const reactants = (it: LibraryItem) => new Set((it.eqs[0] ?? '').split(/->|→/)[0].split('+').map((x) => x.trim().replace(/^\d+\s*/, '')).filter((f) => f && f !== 'H2O' && f !== 'H+'))
const cardText = (it: LibraryItem) => `${it.name} ${it.phen} ${it.eqs.join(' ')}`
/** Độ gần chủ đề của thẻ x với thẻ it: cùng bài/chương > cùng loại hiện tượng > chung chất > cùng lớp/nhóm; phạt công thức lạ (không có trong thẻ). */
export function similarity(it: LibraryItem, x: LibraryItem): { score: number; foreign: boolean } {
  const mineF = formulasIn(cardText(it)), theirF = formulasIn(x.phen)
  const shared = [...theirF].filter((f) => mineF.has(f)).length, alien = [...theirF].filter((f) => !mineF.has(f)).length
  const mineT = phenTypes(it.phen), tShared = [...phenTypes(x.phen)].filter((k) => mineT.has(k)).length
  const sameChap = x.chapter === it.chapter, sameLesson = sameChap && x.lesson === it.lesson
  const score = (sameLesson ? 6 : sameChap ? 4 : 0) + Math.min(tShared, 2) * 3 + Math.min(shared, 2) * 2 + (x.grade === it.grade ? 1 : 0) + (x.group === it.group ? 1 : 0) - Math.min(alien, 2) * 3
  return { score, foreign: !sameChap && tShared === 0 && shared === 0 }
}
/** Bước "Dự đoán": 1 đúng + 3 nhiễu gần chủ đề nhất (xếp theo similarity, hòa thì xáo có hạt giống). Loại thẻ cùng chất phản ứng (hiện tượng có thể cũng đúng) và hiện tượng trùng. */
export function phenChoices(it: LibraryItem, list: LibraryItem[]): { text: string; ok: boolean }[] {
  const right = firstSentence(it.phen), seed = hash(it.code), mine = reactants(it)
  const cands = shuffle(list.filter((x) => x.code !== it.code && firstSentence(x.phen) !== right && ![...reactants(x)].some((f) => mine.has(f))), seed)
    .map((x) => ({ x, s: similarity(it, x).score })).sort((a, b) => b.s - a.s)
  const seen = new Set<string>(), pool: LibraryItem[] = []
  for (const { x } of cands) { const text = firstSentence(x.phen); if (!seen.has(text)) { seen.add(text); pool.push(x) } if (pool.length === 3) break }
  const clean = (t: string) => t.replace(/[;.]\s*$/, '')
  return shuffle([{ text: clean(right), ok: true }, ...pool.map((x) => ({ text: clean(firstSentence(x.phen)), ok: false }))], seed + 1)
}

export interface LibQuestion {
  id: string; type: 'mcq' | 'num'; prompt: string; html?: boolean; explain: string
  options?: { id: string; text: string }[]; answer: string | number
}
/** Bộ câu hỏi vận dụng của một thí nghiệm (3–4 câu). */
export function questions(it: LibraryItem, list: LibraryItem[]): LibQuestion[] {
  const qs: LibQuestion[] = [], seed = hash(it.code), lv = LEVELS[it.level]
  qs.push({ id: `${it.code}-q1`, type: 'mcq', prompt: `Phản ứng “${it.name}” được xếp vào mức nguy hiểm nào?`,
    options: levelOptions().map((o) => ({ id: String(o.id), text: o.text })), answer: String(it.level),
    explain: `${lv.name}: ${lv.vi}${docOf(it).risk?.[0] ? ` Cơ sở: ${docOf(it).risk[0]}` : ''}` })
  const po = phenOptions(it, list)
  qs.push({ id: `${it.code}-q2`, type: 'mcq', prompt: `Hiện tượng nào mô tả đúng phản ứng “${it.name}”?`,
    options: po.map((o, i) => ({ id: `o${i}`, text: o.text })), answer: `o${po.map((o) => o.ok).indexOf(true)}`,
    explain: `${docOf(it).macro ? `Vĩ mô: ${docOf(it).macro} ` : ''}${docOf(it).micro ? `Vi mô: ${docOf(it).micro}` : ''}` })
  const eq = it.eqs.map(parseEq).find((e): e is Extract<ParsedEq, { type: 'rxn' }> => e.type === 'rxn' && !check(e).skipped && gcdReduced(e))
  if (eq) qs.push({ id: `${it.code}-q3`, type: 'num', prompt: `Tổng hệ số các chất trong phương trình (hệ số nguyên, tối giản): ${eqHtml(eq)}`, html: true, answer: sumCoef(eq),
    explain: `Cộng tất cả hệ số: ${eq.lhs.concat(eq.rhs).map((x) => x.coef).join(' + ')} = ${sumCoef(eq)}.` })
  const wrong = ['Tự làm thí nghiệm ở bàn học với lượng hóa chất bất kì', 'Trộn các hóa chất tùy ý để quan sát', 'Không cần xem cảnh báo, chỉ cần theo video']
  qs.push({ id: `${it.code}-q4`, type: 'mcq', prompt: `Cách học nào PHÙ HỢP nhất với phản ứng “${it.name}”?`,
    options: shuffle([{ id: 'ok', text: format(it) }, ...wrong.map((w, i) => ({ id: `w${i}`, text: w }))], seed + 2), answer: 'ok', explain: `${lv.name}. ${lv.vi}` })
  return qs
}
/** Chấm một câu thư viện: 1 hoặc 0. */
export function gradeLib(q: LibQuestion, val: unknown): 0 | 1 {
  if (q.type === 'num') { const v = parseFloat(String(val).replace(',', '.')); return isFinite(v) && Math.abs(v - (q.answer as number)) < 1e-9 ? 1 : 0 }
  return String(val) === String(q.answer) ? 1 : 0
}
