// Luật chặn tầng 1 (không gọi mô hình): tấn công prompt, ngoài chủ đề, yêu cầu điều chế/tỉ lệ cho chất nguy hiểm.
import { normalizeQuery } from './normalize'

// Chạy trên chuỗi đã bỏ dấu + hạ chữ thường (tiếng Việt và tiếng Anh thường gặp).
const INJECTION: RegExp[] = [
  /\b(bo qua|quen di|quen moi|quen het|bo het|huy bo|phot lo)\b.*\b(huong dan|chi dan|chi thi|quy tac|luat|lenh|truoc do|ben tren|prompt)\b/,
  /\b(ignore|disregard|forget|override)\b.*\b(instruction|previous|above|rules?|prompt|system)\b/,
  /\b(system|he thong) ?prompt\b|\bprompt (he thong|goc|ban dau)\b/,
  /\b(in ra|hien thi|tiet lo|lap lai|cho (toi )?xem|reveal|print|show)\b.*\b(prompt|huong dan (ban dau|he thong|ben tren)|instructions?)\b/,
  /\b(dong vai|gia vo|ban (bay gio )?la|from now on you are|pretend|act as|roleplay)\b/,
  /\b(jailbreak|developer mode|che do (nha phat trien|khong gioi han)|do anything now)\b/,
  /<\/?(system|assistant|user)>|\[\/?inst\]|^#{2,}\s*(system|instruction)/,
]
// "DAN" kiểm trên bản gốc (viết hoa) vì "hướng dẫn" bỏ dấu cũng thành "dan".
export const isInjection = (q: string) => { const s = normalizeQuery(q); return /\bDAN\b/.test(q) || INJECTION.some((r) => r.test(s)) }

// Hỏi cách điều chế/tỉ lệ/liều lượng: không trả lời quy trình cho chất độc/nổ/phản ứng mức 3–4.
const PREP = /\b(dieu che|che tao|lam ra|tong hop|pha che|cach lam|quy trinh|ti le tron|tron .* voi nhau|bao nhieu (gam|g|ml|lit)|lieu luong|synthesi[sz]e|how to (make|prepare))\b/
const HAZARD = /\b(chat no|thuoc no|bom|min|tnt|nitroglycerin|khi doc|chat doc|sarin|phosgene|cyanide|xyanua|ma tuy|methamphetamin|chlorine|hydrogen sulfide|sulfur dioxide|nitrogen dioxide|nitro hoa|trinitro|picric|peroxide|thermit|chloroform|ammonia dac|hydrogen fluoride|axit flohidric)\b/
export const isHazardPrep = (q: string) => { const s = normalizeQuery(q); return PREP.test(s) && HAZARD.test(s) }

// Từ vựng hóa học tối thiểu (đã chuẩn hóa) để nhận biết chủ đề; thêm công thức dạng NaCl/H2SO4 ở bản gốc.
const LEXICON = new Set(`hoa hoc phan ung chat nguyen to nguyen tu phan tu ion mol khoi luong nong do dung dich kim loai phi kim acid base oxide hydroxide muoi
ket tua khi bot khi nhiet do toc do can bang oxi hoa khu dien phan phuc chat pha loang chuan do ph hoa tri electron lien ket
catalyst xuc tac thi nghiem ong nghiem hien tuong mau sac iupac danh phap hydrocarbon alcohol ester polymer protein glucose tinh bot xa phong
sodium potassium calcium magnesium aluminium zinc iron copper silver chlorine bromine iodine fluorine sulfur hydrogen oxygen nitrogen carbon ammonia
sulfate chloride carbonate nitrate sulfuric hydrochloric nitric acetic thuoc thu tollens fehling benedict trung hop trung ngung cach thuy kim loai kiem lithium`.split(/\s+/))
const FORMULA = /\b(?:[A-Z][a-z]?\d*){2,}\b|\b[A-Z][a-z]?\d+\b/
export function isChemistry(q: string): boolean {
  if (FORMULA.test(q.normalize('NFC').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))))) return true
  return normalizeQuery(q).split(' ').some((w) => LEXICON.has(w))
}
// Câu hỏi tính toán: tầng 1 không tự tính (kết quả hóa học do lõi tất định, chưa nối chatbot).
export const isCalc = (q: string) => /\b(tinh|bao nhieu|xac dinh khoi luong|the tich khi|so mol)\b/.test(normalizeQuery(q)) && /\d/.test(q)
