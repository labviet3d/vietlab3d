import { useEffect, useRef, useState } from 'react'
import type { ChatReply } from '../chat'
import { askAsync } from '../chat/lazy'
import type { LibraryItem } from '../contract'
import { filter, haystack, norm } from '../core/library'
import { getLibraryItems } from './library-data'

const LIB = getLibraryItems()
const byCode = new Map(LIB.map((i) => [i.code, i]))

interface Msg { q: string; reply: ChatReply; related: LibraryItem[] }

/** Phần hiển thị của một câu trả lời; luôn có đường vào thư viện. */
const plain = (t: string) => t.replace(/<br\s*\/?>/g, ' ').replace(/<\/?(sub|sup|b|i)>/g, '').replace(/&nbsp;/g, ' ') // văn bản FAQ lấy từ legacy có thẻ HTML đơn giản
export function describe(r: ChatReply): { label: string; text: string } {
  switch (r.kind) {
    case 'answer': return { label: 'Trả lời từ bài học', text: plain(r.text) }
    case 'faq': return { label: 'Câu hỏi thường gặp', text: plain(r.text) }
    case 'refuse': return { label: 'Mình không hỗ trợ câu này', text: plain(r.text) }
    case 'miss': return { label: 'Chưa đủ thông tin', text: r.reason === 'calc'
      ? 'Mình không tự tính số liệu hóa học. Hãy dùng tab Bài tính, hoặc hỏi giáo viên.'
      : 'Trong nội dung bài học chưa có đủ thông tin để trả lời chắc chắn. Bạn hãy hỏi giáo viên nhé.' }
  }
}

export function relatedItems(question: string, r: ChatReply): LibraryItem[] {
  const fromSources = r.kind === 'answer' ? r.sources.map((c) => byCode.get(c)).filter((x): x is LibraryItem => !!x) : []
  if (fromSources.length) return fromSources
  const all = filter(LIB, { q: question })
  if (all.length) return all.slice(0, 3)
  // không mục nào chứa mọi từ: xếp theo số từ (≥3 ký tự) trùng, cần ≥2 từ
  const words = [...new Set(norm(question).split(/\s+/).filter((w) => w.length >= 3))]
  return LIB.map((it) => ({ it, n: words.filter((w) => haystack(it).includes(w)).length })).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.it)
}

/** Khung hỏi đáp tầng 1: chạy hoàn toàn trên máy (không mạng, không máy chủ). */
export function ChatPanel({ onOpenItem, onOpenLibrary }: { onOpenItem: (i: LibraryItem) => void; onOpenLibrary: () => void }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { const f = () => setOpen(true); window.addEventListener('cq:open-chat', f); return () => window.removeEventListener('cq:open-chat', f) }, []) // điện thoại: mở từ menu 'Thêm'
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const input = useRef<HTMLTextAreaElement>(null)

  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = text.trim()
    if (!q || pending) return
    setText(''); setPending(true)
    try {
      const reply = await askAsync(q)
      setMsgs((old) => [...old, { q, reply, related: relatedItems(q, reply) }])
    } finally {
      setPending(false); input.current?.focus()
    }
  }

  return (
    <aside className="chat no-print" aria-label="Hỏi đáp">
      <button type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Đóng hỏi đáp' : 'Hỏi đáp'}</button>
      {open && (
        <div className="chat-box" role="group" aria-label="Khung hỏi đáp">
          <p className="muted">Trả lời từ nội dung bài học, không dùng internet. Không thay cho giáo viên.</p>
          <div className="chat-log" role="log" aria-live="polite">
            {msgs.map((m, i) => { const d = describe(m.reply); return (
              <div key={i} className="chat-msg">
                <p className="chat-q">{m.q}</p>
                <p><strong>{d.label}.</strong> {d.text}</p>
                {m.related.map((it) => <button key={it.code} type="button" onClick={() => onOpenItem(it)}>Xem thí nghiệm: {it.name}</button>)}
                {m.related.length === 0 && <button type="button" onClick={onOpenLibrary}>Mở Thư viện để tìm thí nghiệm</button>}
              </div>) })}
            {pending && <p role="status">Đang tìm trong tài liệu…</p>}
          </div>
          <form onSubmit={submit}>
            <label>Câu hỏi về Hóa học
              <textarea ref={input} value={text} maxLength={500} rows={2} onChange={(e) => setText(e.currentTarget.value)}
                disabled={pending} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) void submit(e) }} />
            </label>
            <button type="submit" disabled={!text.trim() || pending}>{pending ? 'Đang tìm…' : 'Gửi'}</button>
          </form>
        </div>
      )}
    </aside>
  )
}
