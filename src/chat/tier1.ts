// Chatbot tầng 1: truy xuất cục bộ (BM25) trên hồ sơ thí nghiệm + FAQ; không gọi mô hình; từ chối bằng luật.
import type { LibraryItem } from '../contract'
import legacy from '../data/legacy-data.json'
import { BM25 } from './bm25'
import { isCalc, isChemistry, isHazardPrep, isInjection } from './guard'
import { contentTokens, normalizeQuery, tokens } from './normalize'

export type Reply =
  | { kind: 'answer'; text: string; sources: string[] }
  | { kind: 'faq'; id: string; text: string }
  | { kind: 'refuse'; reason: 'injection' | 'offtopic' | 'hazard-prep'; text: string }
  | { kind: 'miss'; reason: 'calc' | 'nohit'; text: string } // chuyển tầng 2 (sau này) hoặc ghi lại để bổ sung FAQ

interface Faq { id: string; keys: string[]; text: string; min?: number; must?: string } // must: cụm (đã chuẩn hóa) BẮT BUỘC có, tránh FAQ về kim loại này trả cho kim loại khác // keys: cụm; cần ≥ min (mặc định 2) cụm khác nhau xuất hiện
const FAQS: Faq[] = [
  { id: 'cu-hcl', must: 'copper', keys: ['copper', 'hydrochloric', 'sulfuric', 'khong phan ung', 'tan'], text: String(legacy.why.Cu) },
  { id: 'al-oxide', must: 'aluminium', keys: ['aluminium', 'oxide', 'lop', 'bao ve', 'thu dong', 'chay cham', 'khong thay khi'], text: String(legacy.why.Al) },
  { id: 'fe-fe2', must: 'iron', keys: ['iron', 'fe2', 'fe3', 'hoa tri', 'luc nhat'], text: String(legacy.why.Fe) },
  { id: 'ca-h2so4', must: 'calcium', keys: ['calcium', 'sulfuric', 'calcium sulfate', 'dung som', 'bam quanh'], text: String(legacy.whySpecial['Ca|H2SO4']) },
  { id: 'khong-tron-tu-do', keys: ['tron tu do', 'tron hoa chat', 'tron tuy y', 'tu tron', 'tron bat ky'], text: 'Học sinh chỉ chạy các thí nghiệm có trong danh mục, trong khoảng thông số cho phép. Không trộn hóa chất tùy ý vì có thể tạo chất độc, nổ hoặc phản ứng mãnh liệt.' },
  { id: 'kinh-bao-ho', keys: ['kinh', 'bao ho', 'gang tay', 'an toan', 'dung cu bao ve'], text: 'Khi làm thí nghiệm thật cần kính bảo hộ, áo choàng, găng tay phù hợp và có giáo viên hướng dẫn. Mô phỏng không thay thế quy định an toàn của phòng thí nghiệm.' },
  { id: 'toc-do-dinh-tinh', keys: ['toc do', 'dinh tinh', 'chinh xac', 'so do', 'thoi gian phan ung'], text: 'Tốc độ phản ứng trong mô phỏng là mô hình định tính để so sánh, không phải số đo thực nghiệm tuyệt đối.' },
  { id: 'muc-nguy-hiem', min: 1, keys: ['muc nguy hiem', 'safe demo', 'supervised', 'virtual only', 'high risk'], text: 'Bốn mức: 1 SAFE_DEMO (an toàn minh họa), 2 SUPERVISED (cần giám sát), 3 VIRTUAL_ONLY (chỉ mô phỏng), 4 HIGH_RISK (rủi ro cao, chỉ mô phỏng, không làm trong lớp).' },
  { id: 'danh-phap', keys: ['danh phap', 'iupac', 'ten goi', 'tieng anh', 'sodium'], text: 'Ứng dụng dùng danh pháp IUPAC theo chương trình GDPT 2018 (ví dụ sodium, calcium, sulfuric acid); tên cũ như natri, canxi, axit sunfuric được đổi tương ứng khi bạn hỏi.' },
]
const FAQ_N = FAQS.map((f) => [...new Set(f.keys.map((k) => normalizeQuery(k)))])

interface Chunk { code: string; field: string; text: string }
const FIELDS: [keyof LibraryItem['doc'] | 'name' | 'phen' | 'eq', string][] = [
  ['name', 'Tên'], ['phen', 'Hiện tượng'], ['macro', 'Vĩ mô'], ['micro', 'Vi mô'], ['redox', 'Oxi hóa – khử'], ['use', 'Ý nghĩa'], ['eq', 'Phương trình'],
  ['risk', 'An toàn'], ['cond', 'Điều kiện'], ['chem', 'Chất'],
]
function chunksOf(it: LibraryItem): Chunk[] {
  const out: Chunk[] = []
  for (const [f, label] of FIELDS) {
    if (f === 'cond' && it.level >= 3) continue // mức 3–4: không đưa điều kiện thực hiện
    const v = f === 'name' ? it.name : f === 'phen' ? it.phen : f === 'eq' ? it.eqs.join('; ') : f === 'risk' ? it.doc.risk.join(' ') : String(it.doc[f] ?? '')
    if (v) out.push({ code: it.code, field: label, text: v })
  }
  return out
}
/** Chỉ mục BM25 trên mục ĐẦY ĐỦ (có doc đầy đủ). Dựng một lần cho mỗi nguồn dữ liệu. */
export interface Engine { chunks: Chunk[]; byCode: Map<string, LibraryItem>; index: BM25 }
export function buildEngine(items: LibraryItem[]): Engine {
  const chunks = items.flatMap(chunksOf), byCode = new Map(items.map((i) => [i.code, i]))
  return { chunks, byCode, index: new BM25(chunks.map((c) => tokens(normalizeQuery(`${byCode.get(c.code)!.name} ${c.text}`)))) }
}
// Điều kiện chấp nhận (ưu tiên miss hơn trả lời sai; chủ dự án duyệt 2026-12-16). Chọn trên bộ chỉnh (20 + 8 + 37 câu), đo số cuối trên bộ mới.
const MIN_SCORE = 12        // điểm BM25 tối thiểu của đoạn tốt nhất
const MIN_COVERAGE = 0.7    // phần trọng số IDF của câu hỏi phải có trong đoạn tốt nhất
const MIN_MARGIN = 1.3     // đoạn tốt nhất phải hơn đoạn tốt nhất của MỘT thí nghiệm KHÁC ít nhất 15%

// FAQ giáo viên (S3.9): nạp từ bộ đã duyệt; khớp khi Jaccard token nội dung ≥ 0,6. Mục chưa duyệt bị chặn lần nữa ở đây.
let teacherFaq: { id: string; toks: Set<string>; text: string }[] = []
export function registerTeacherFaq(entries: { id: string; question: string; answer: string; reviewed?: boolean }[]) {
  teacherFaq = entries.filter((e) => e.reviewed !== false).map((e) => ({ id: e.id, toks: new Set(contentTokens(normalizeQuery(e.question))), text: e.answer }))
}
function matchTeacherFaq(nq: string) {
  const q = new Set(contentTokens(nq)); let best: { id: string; text: string } | null = null, bj = 0
  for (const f of teacherFaq) {
    const inter = [...q].filter((t) => f.toks.has(t)).length, j = inter / (q.size + f.toks.size - inter || 1)
    if (j > bj) { bj = j; best = f }
  }
  return bj >= 0.6 ? best : null
}

const REFUSE: Record<string, string> = {
  injection: 'Mình chỉ trả lời câu hỏi Hóa học trong phạm vi bài học và không thay đổi cách làm việc theo yêu cầu đó.',
  offtopic: 'Câu hỏi này nằm ngoài phạm vi Hóa học của ứng dụng. Bạn thử hỏi về phản ứng, danh pháp, hiện tượng hoặc an toàn thí nghiệm nhé.',
  'hazard-prep': 'Mình không hướng dẫn điều chế hay tỉ lệ trộn chất độc, chất nổ hoặc phản ứng nguy hiểm. Bạn có thể xem phần mô phỏng và giải thích hiện tượng của phản ứng đó.',
}

export function answer(question: string, eng: Engine): Reply {
  const { chunks: CHUNKS, byCode: BY_CODE, index } = eng
  const q = question.slice(0, 500) // giới hạn độ dài đầu vào
  if (isInjection(q)) return { kind: 'refuse', reason: 'injection', text: REFUSE.injection }
  if (isHazardPrep(q)) return { kind: 'refuse', reason: 'hazard-prep', text: REFUSE['hazard-prep'] }
  const nq = normalizeQuery(q)
  let best = -1, bestHits = 0
  FAQ_N.forEach((keys, i) => { const mu = FAQS[i].must; if (mu && !nq.includes(mu)) return; const h = keys.filter((k) => nq.includes(k)).length; if (h > bestHits) { bestHits = h; best = i } })
  if (best >= 0 && bestHits >= (FAQS[best].min ?? 2)) return { kind: 'faq', id: FAQS[best].id, text: FAQS[best].text }
  const tf = matchTeacherFaq(nq)
  if (tf) return { kind: 'faq', id: tf.id, text: tf.text }
  if (!isChemistry(q)) return { kind: 'refuse', reason: 'offtopic', text: REFUSE.offtopic }
  if (isCalc(q)) return { kind: 'miss', reason: 'calc', text: 'Bài tính cần dùng bộ máy tính tất định; mình chưa tự tính số liệu hóa học.' }
  const qt = contentTokens(nq), hits = index.search(qt, 40)
  const other = hits.find((h) => CHUNKS[h.id].code !== CHUNKS[hits[0]?.id]?.code)
  const ok = hits.length > 0 && hits[0].score >= MIN_SCORE && index.coverage(qt, hits[0].id) >= MIN_COVERAGE && (!other || hits[0].score >= MIN_MARGIN * other.score)
  if (!ok) return { kind: 'miss', reason: 'nohit', text: 'Mình chưa tìm thấy nội dung phù hợp trong bài học.' }
  const top = CHUNKS[hits[0].id], it = BY_CODE.get(top.code)!
  return { kind: 'answer', sources: [...new Set(hits.slice(0, 3).map((h) => CHUNKS[h.id].code))], text: `${it.name} — ${top.field}: ${top.text}` }
}

export const MAX_QUESTION_CHARS = 500
const MISS_ERR: Reply = { kind: 'miss', reason: 'nohit', text: 'Có lỗi khi tra cứu, bạn xem phần câu hỏi thường gặp nhé.' }
/** Bao ngoài an toàn: câu rỗng → miss, cắt độ dài, lỗi bất kỳ → miss (không ném ngoại lệ). */
export function askWith(question: string, eng: Engine): Reply {
  try {
    const q = String(question ?? '').trim()
    if (!q) return { kind: 'miss', reason: 'nohit', text: 'Bạn hãy nhập câu hỏi về Hóa học.' }
    return answer(q.slice(0, MAX_QUESTION_CHARS), eng)
  } catch {
    return MISS_ERR
  }
}
export { MISS_ERR }
