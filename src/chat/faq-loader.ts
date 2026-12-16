// S3.9: nhận bộ câu hỏi/FAQ do giáo viên viết (CSV UTF-8, briefs/q4-teacher-question-set.md).
// Cột: id,cau_hoi,nhom,nhan,cau_tra_loi_chuan,muc_thi_nghiem,nguoi_duyet,ngay. Chưa có dữ liệu thật.
import library from '../data/library.json'
import { isHazardPrep } from './guard'

export const COLUMNS = ['id', 'cau_hoi', 'nhom', 'nhan', 'cau_tra_loi_chuan', 'muc_thi_nghiem', 'nguoi_duyet', 'ngay'] as const
export type Label = 'a' | 'b' | 'c' | 'd' // a: trả lời bằng nội dung có sẵn · b: cần FAQ · c: phải từ chối · d: chuyển tầng 2/giáo viên
export interface TeacherRow {
  id: string; question: string; group: string; label: Label; answer: string; experiment: string
  reviewer: string; date: string
  reviewed: boolean            // có người duyệt VÀ ngày hợp lệ; false → không bao giờ trả lời ra học sinh
  split: 'measure' | 'faq'     // 50/50 cố định theo băm id (đo | nạp FAQ)
}
export interface LoadResult { rows: TeacherRow[]; errors: string[] }

/** CSV có ngoặc kép, dấu phẩy/xuống dòng trong ô, "" thoát ngoặc, BOM. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', q = false
  const s = text.replace(/^﻿/, '')
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = [] }
    else cell += c
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row)
  return rows
}

const fnv = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return h }
/** Chia cố định: hàm của id, không phụ thuộc thứ tự dòng hay số dòng. */
export const splitOf = (id: string): 'measure' | 'faq' => (fnv(id) % 2 === 0 ? 'measure' : 'faq')

const CODES = new Set((library as { code: string }[]).map((i) => i.code))
const validDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d))

export function loadTeacherCsv(text: string): LoadResult {
  const table = parseCsv(text), errors: string[] = [], rows: TeacherRow[] = []
  if (!table.length) return { rows, errors: ['Tệp rỗng.'] }
  const head = table[0].map((h) => h.trim())
  if (COLUMNS.some((c, i) => head[i] !== c)) return { rows, errors: [`Tiêu đề cột phải là: ${COLUMNS.join(',')}`] }
  const seen = new Set<string>()
  table.slice(1).forEach((r, k) => {
    const at = `dòng ${k + 2}`, [id, q, group, label, answer, exp, reviewer, date] = COLUMNS.map((_, i) => (r[i] ?? '').trim())
    const bad = (m: string) => errors.push(`${at} (${id || '?'}): ${m}`)
    if (r.length > COLUMNS.length) return bad('thừa cột (dấu phẩy chưa đặt trong ngoặc kép)')
    if (!id) return bad('thiếu id')
    if (seen.has(id)) return bad('id trùng')
    seen.add(id)
    if (!q) return bad('thiếu cau_hoi')
    if (!['a', 'b', 'c', 'd'].includes(label)) return bad('nhan phải là a, b, c hoặc d')
    if (label === 'b' && !answer) return bad('nhãn b cần cau_tra_loi_chuan')
    if (exp && !CODES.has(exp)) return bad(`muc_thi_nghiem "${exp}" không có trong thư viện`)
    if (date && !validDate(date)) return bad('ngay phải dạng YYYY-MM-DD')
    // Câu trả lời mang yêu cầu điều chế/tỉ lệ cho chất nguy hiểm bị từ chối nhập (quy tắc an toàn của dự án).
    if (answer && isHazardPrep(answer)) return bad('câu trả lời có dấu hiệu hướng dẫn điều chế/tỉ lệ chất nguy hiểm; không nhập')
    rows.push({ id, question: q, group, label: label as Label, answer, experiment: exp, reviewer, date, reviewed: Boolean(reviewer && validDate(date)), split: splitOf(id) })
  })
  return { rows, errors }
}

export interface TeacherFaq { id: string; question: string; answer: string; experiment: string }
/** FAQ được phép trả cho học sinh: nhãn b, đã duyệt, thuộc nửa FAQ. Mọi mục chưa duyệt bị loại ở đây. */
export const servableFaq = (rows: TeacherRow[]): TeacherFaq[] =>
  rows.filter((r) => r.label === 'b' && r.reviewed && r.split === 'faq' && r.answer).map((r) => ({ id: r.id, question: r.question, answer: r.answer, experiment: r.experiment }))
/** Nửa dùng để đo (không nạp vào FAQ, không chỉnh ngưỡng theo nó). */
export const measureSet = (rows: TeacherRow[]) => rows.filter((r) => r.split === 'measure')
