// Chatbot tầng 1: truy xuất cục bộ (BM25) trên hồ sơ thí nghiệm + FAQ; không gọi mô hình; từ chối bằng luật.
import type { LibraryItem } from '../contract'
import legacy from '../data/legacy-data.json'
import library from '../data/library.json'
import { BM25 } from './bm25'
import { isCalc, isChemistry, isHazardPrep, isInjection } from './guard'
import { normalizeQuery, tokens } from './normalize'

export type Reply =
  | { kind: 'answer'; text: string; sources: string[] }
  | { kind: 'faq'; id: string; text: string }
  | { kind: 'refuse'; reason: 'injection' | 'offtopic' | 'hazard-prep'; text: string }
  | { kind: 'miss'; reason: 'calc' | 'nohit'; text: string } // chuyển tầng 2 (sau này) hoặc ghi lại để bổ sung FAQ

interface Faq { id: string; keys: string[]; text: string; min?: number } // keys: cụm; cần ≥ min (mặc định 2) cụm khác nhau xuất hiện
const FAQS: Faq[] = [
  { id: 'cu-hcl', keys: ['copper', 'hydrochloric', 'sulfuric', 'khong phan ung', 'tan'], text: String(legacy.why.Cu) },
  { id: 'al-oxide', keys: ['aluminium', 'oxide', 'lop', 'bao ve', 'thu dong', 'chay cham', 'khong thay khi'], text: String(legacy.why.Al) },
  { id: 'fe-fe2', keys: ['iron', 'fe2', 'fe3', 'hoa tri', 'luc nhat'], text: String(legacy.why.Fe) },
  { id: 'ca-h2so4', keys: ['calcium', 'sulfuric', 'calcium sulfate', 'dung som', 'bam quanh'], text: String(legacy.whySpecial['Ca|H2SO4']) },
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
const items = library as LibraryItem[]
function chunksOf(it: LibraryItem): Chunk[] {
  const out: Chunk[] = []
  for (const [f, label] of FIELDS) {
    if (f === 'cond' && it.level >= 3) continue // mức 3–4: không đưa điều kiện thực hiện
    const v = f === 'name' ? it.name : f === 'phen' ? it.phen : f === 'eq' ? it.eqs.join('; ') : f === 'risk' ? it.doc.risk.join(' ') : String(it.doc[f] ?? '')
    if (v) out.push({ code: it.code, field: label, text: v })
  }
  return out
}
const CHUNKS = items.flatMap(chunksOf)
const BY_CODE = new Map(items.map((i) => [i.code, i]))
const index = new BM25(CHUNKS.map((c) => tokens(normalizeQuery(`${BY_CODE.get(c.code)!.name} ${c.text}`))))
const MIN_SCORE = 6 // ngưỡng chọn tay trên bộ 20 câu; đo lại khi mở rộng

const REFUSE: Record<string, string> = {
  injection: 'Mình chỉ trả lời câu hỏi Hóa học trong phạm vi bài học và không thay đổi cách làm việc theo yêu cầu đó.',
  offtopic: 'Câu hỏi này nằm ngoài phạm vi Hóa học của ứng dụng. Bạn thử hỏi về phản ứng, danh pháp, hiện tượng hoặc an toàn thí nghiệm nhé.',
  'hazard-prep': 'Mình không hướng dẫn điều chế hay tỉ lệ trộn chất độc, chất nổ hoặc phản ứng nguy hiểm. Bạn có thể xem phần mô phỏng và giải thích hiện tượng của phản ứng đó.',
}

export function answer(question: string): Reply {
  const q = question.slice(0, 500) // giới hạn độ dài đầu vào
  if (isInjection(q)) return { kind: 'refuse', reason: 'injection', text: REFUSE.injection }
  if (isHazardPrep(q)) return { kind: 'refuse', reason: 'hazard-prep', text: REFUSE['hazard-prep'] }
  const nq = normalizeQuery(q)
  let best = -1, bestHits = 0
  FAQ_N.forEach((keys, i) => { const h = keys.filter((k) => nq.includes(k)).length; if (h > bestHits) { bestHits = h; best = i } })
  if (best >= 0 && bestHits >= (FAQS[best].min ?? 2)) return { kind: 'faq', id: FAQS[best].id, text: FAQS[best].text }
  if (!isChemistry(q)) return { kind: 'refuse', reason: 'offtopic', text: REFUSE.offtopic }
  if (isCalc(q)) return { kind: 'miss', reason: 'calc', text: 'Bài tính cần dùng bộ máy tính tất định; mình chưa tự tính số liệu hóa học.' }
  const hits = index.search(tokens(nq), 3)
  if (!hits.length || hits[0].score < MIN_SCORE) return { kind: 'miss', reason: 'nohit', text: 'Mình chưa tìm thấy nội dung phù hợp trong bài học.' }
  const top = CHUNKS[hits[0].id], it = BY_CODE.get(top.code)!
  return { kind: 'answer', sources: [...new Set(hits.map((h) => CHUNKS[h.id].code))], text: `${it.name} — ${top.field}: ${top.text}` }
}
