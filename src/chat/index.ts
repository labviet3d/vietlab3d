// API client của chatbot tầng 1 (giao diện chat gọi). Không gọi mạng.
// Hợp đồng: ask(câu hỏi) → ChatReply (đồng bộ). Lỗi bất kỳ → 'miss' (giao diện quay về FAQ), không ném ngoại lệ.
// askAsync (./lazy) trả đúng cùng kết quả nhưng nạp trễ hồ sơ; dùng nó để library.json đầy đủ rời khỏi JS ban đầu.
import { askSync } from './sync'
import type { Reply } from './tier1'

export type ChatReply = Reply
export { MAX_QUESTION_CHARS } from './tier1'
export { askAsync, loadChat } from './lazy'
export const ask = (question: string): ChatReply => askSync(question)
