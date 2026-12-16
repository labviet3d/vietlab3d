// Đường ĐỒNG BỘ (cũ): chỉ mục dựng lười từ library.json đầy đủ. Còn giữ cho giao diện hiện tại (ask) và test.
// Khi giao diện chuyển sang askAsync (./lazy), không ai import tệp này nữa và library.json đầy đủ rời khỏi JS ban đầu.
import type { LibraryItem } from '../contract'
import library from '../data/library.json'
import { answer as answerWith, askWith, buildEngine, type Engine } from './tier1'

export { registerTeacherFaq, type Reply } from './tier1'
let eng: Engine | null = null
const getDefault = () => (eng ??= buildEngine(library as LibraryItem[]))
export const answer = (question: string) => answerWith(question, getDefault())
export const askSync = (question: string) => askWith(question, getDefault())
