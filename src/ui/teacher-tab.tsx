import { lazy, Suspense } from 'react'
import { Button } from './v3/button'
import { PAGE } from './v3/classes'
const Unreviewed = lazy(() => import('./v3/unreviewed')) // bảng đọc 5 tệp dữ liệu: tải khi mở tab Giáo viên
// Viết lại ngắn từ legacy/js/teacher.js. Phần đối chiếu là gợi ý để giáo viên tự rà soát, không phải kết luận chính thức.
const FLOW = [
  ['Dự đoán', 'Chọn thí nghiệm trong Thư viện, nêu tình huống, cho học sinh chọn dự đoán và bấm “Khóa dự đoán” trước khi xem kết quả.'],
  ['Quan sát', 'Chiếu mô phỏng cho cả lớp; học sinh ghi hiện tượng. Thí nghiệm mức “Chỉ mô phỏng”/“Rủi ro cao” chỉ xem trên mô phỏng, không làm thật.'],
  ['Giải thích', 'Đối chiếu dự đoán với kết quả; giải thích bằng phương trình và mô hình hạt (cảnh vi mô).'],
  ['Kết nối', 'Liên hệ kiến thức đã học và ứng dụng thực tế, nêu quy tắc an toàn khi làm thí nghiệm thật.'],
  ['Vận dụng', 'Làm câu hỏi vận dụng, luyện tập, bài tính; in phiếu học tập; xem tab Tiến độ.'],
]
const NLS = [
  ['1.1', 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin', 'Lọc thư viện theo lớp, chương, bài; đọc phương trình và mô phỏng để tìm thông tin cho dự đoán.'],
  ['1.2', 'Đánh giá dữ liệu, thông tin', 'So sánh dự đoán với kết quả; nhận ra mô phỏng tốc độ chỉ mang tính định tính.'],
  ['1.3', 'Quản lý dữ liệu, thông tin', 'Ghi quan sát vào phiếu học tập và theo dõi ở tab Tiến độ.'],
  ['2.4', 'Hợp tác thông qua công nghệ số', 'Chia nhóm 2–4 học sinh theo vai (thao tác, ghi, giải thích).'],
  ['4.4', 'Bảo vệ môi trường', 'Thảo luận lợi ích của thí nghiệm ảo: ít hóa chất, ít chất thải.'],
  ['5.2', 'Xác định nhu cầu và giải pháp công nghệ', 'Lập luận khi nào dùng mô phỏng, khi nào cần thí nghiệm thật.'],
]

export function TeacherTab({ onPresent }: { onPresent: () => void }) {
  return (
    <section aria-label="Dành cho giáo viên" className={PAGE}>
      <h2 className="text-2xl font-bold">Dành cho giáo viên</h2>
      <p>Gợi ý tổ chức dạy học với mô phỏng, kèm đối chiếu tham khảo với Khung năng lực số (Thông tư 02/2025/TT-BGDĐT).</p>
      <div><Button variant="primary" onPress={onPresent}>Bật chế độ trình chiếu</Button></div>
      <h3 className="text-lg font-bold">Quy trình 5 bước</h3>
      <ol className="grid gap-2">{FLOW.map(([n, t]) => <li key={n} className="rounded-2xl bg-s1 p-3"><strong>{n}:</strong> {t}</li>)}</ol>
      <h3 className="text-lg font-bold">Đối chiếu gợi ý với Khung năng lực số</h3>
      <div className="overflow-x-auto rounded-3xl bg-s1 p-3"><table className="w-full border-collapse text-left">
        <thead><tr className="border-b border-line text-ink-2"><th scope="col" className="p-2">Mã</th><th scope="col" className="p-2">Năng lực thành phần</th><th scope="col" className="p-2">Hoạt động gợi ý</th></tr></thead>
        <tbody>{NLS.map(([c, n, a]) => <tr key={c} className="border-b border-line align-top"><td className="p-2">{c}</td><td className="p-2">{n}</td><td className="p-2">{a}</td></tr>)}</tbody>
      </table></div>
      <p className="text-ink-2">Đây là gợi ý, không phải đánh giá chính thức. Thầy/cô đối chiếu với văn bản chính thức và chọn mức phù hợp. Tên chương/bài và mức nguy hiểm còn cần giáo viên duyệt.</p>
      <h3 className="text-lg font-bold">Dữ liệu chưa được giáo viên duyệt</h3>
      <Suspense fallback={<p role="status">Đang tải…</p>}><Unreviewed /></Suspense>
      <h3 className="text-lg font-bold">Phiếu học tập</h3>
      <p>Mở một thí nghiệm trong Thư viện rồi bấm “In / Lưu PDF phiếu học tập”.</p>
    </section>
  )
}
