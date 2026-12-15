// API client của chatbot tầng 1 (coder-2 gọi từ giao diện chat). Đồng bộ, không gọi mạng.
// Hợp đồng: ask(câu hỏi) → ChatReply. Lỗi bất kỳ → 'miss' (giao diện quay về FAQ), không ném ngoại lệ.
import { answer, type Reply } from './tier1'

export type ChatReply = Reply
export const MAX_QUESTION_CHARS = 500

export function ask(question: string): ChatReply {
  try {
    const q = String(question ?? '').trim()
    if (!q) return { kind: 'miss', reason: 'nohit', text: 'Bạn hãy nhập câu hỏi về Hóa học.' }
    return answer(q.slice(0, MAX_QUESTION_CHARS))
  } catch {
    return { kind: 'miss', reason: 'nohit', text: 'Có lỗi khi tra cứu, bạn xem phần câu hỏi thường gặp nhé.' }
  }
}
