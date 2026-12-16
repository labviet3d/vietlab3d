// Chuẩn hóa câu hỏi: tên cũ → IUPAC (GDPT 2018 dùng tên Anh cho nguyên tố/hợp chất), rồi bỏ dấu, hạ chữ thường.
import { norm } from '../core/library'

// Khóa CÓ dấu (chạy trước khi bỏ dấu để không nhầm "nhóm"/nhôm, "đồng"/đồng ý…). Cụm dài trước cụm ngắn.
const ACCENTED: [string, string][] = [
  ['natri hiđroxit', 'sodium hydroxide'], ['kali hiđroxit', 'potassium hydroxide'], ['canxi hiđroxit', 'calcium hydroxide'], ['nước vôi trong', 'calcium hydroxide'],
  ['axit sunfuric', 'sulfuric acid'], ['axit clohiđric', 'hydrochloric acid'], ['axit nitric', 'nitric acid'], ['axit axetic', 'acetic acid'],
  ['natri clorua', 'sodium chloride'], ['canxi cacbonat', 'calcium carbonate'], ['đồng(ii) sunfat', 'copper(ii) sulfate'], ['đồng sunfat', 'copper sulfate'],
  ['lưu huỳnh đioxit', 'sulfur dioxide'], ['lưu huỳnh', 'sulfur'], ['cacbon đioxit', 'carbon dioxide'],
  ['natri', 'sodium'], ['kali', 'potassium'], ['canxi', 'calcium'], ['magie', 'magnesium'], ['nhôm', 'aluminium'], ['kẽm', 'zinc'], ['sắt', 'iron'],
  ['đồng', 'copper'], ['bạc', 'silver'], ['clo', 'chlorine'], ['brom', 'bromine'], ['iot', 'iodine'], ['flo', 'fluorine'],
  ['hiđro', 'hydrogen'], ['nitơ', 'nitrogen'], ['cacbon', 'carbon'], ['amoniac', 'ammonia'],
  ['axit', 'acid'], ['bazơ', 'base'], ['oxit', 'oxide'], ['hiđroxit', 'hydroxide'], ['sunfat', 'sulfate'], ['clorua', 'chloride'], ['cacbonat', 'carbonate'],
]
const W = '[a-zà-ỹ]'
const ACC_RE = ACCENTED.map(([k, v]) => [new RegExp(`(?<!${W})${k.replace(/[()]/g, '\\$&')}(?!${W})`, 'g'), v] as const)
// "oxi" (nguyên tố) chỉ đổi khi không đi với "hóa/hoá" (oxi hóa = oxidation).
const OXI = /(?<![a-zà-ỹ])oxi(?![a-zà-ỹ])(?!\s+h[oó]a)/g

export function normalizeQuery(q: string): string {
  let s = q.normalize('NFC').toLowerCase()
  for (const [re, v] of ACC_RE) s = s.replace(re, v)
  s = s.replace(OXI, 'oxygen')
  return norm(s).replace(/[^a-z0-9()+\-\s]/g, ' ').replace(/\s+/g, ' ').trim()
}
export const tokens = (s: string): string[] => s.split(/\s+/).filter((w) => w.length > 1)

// Từ chức năng tiếng Việt (đã bỏ dấu): không mang nội dung hóa học, bỏ khi tính độ phủ của câu hỏi.
export const STOP = new Set('gi nao la co khong the sao vi tai ra duoc cua voi va cho thi se bi nhu khi nay do mot cac nhung hay hoac nen can phai o trong ma thu hien dang da roi lai het'.split(' '))
export const contentTokens = (s: string): string[] => tokens(s).filter((w) => !STOP.has(w))
