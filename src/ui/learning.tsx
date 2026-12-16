import { COMPETENCIES, CURRICULUM, QUALITIES } from '../data/curriculum'
import { SAFETY_METAL_HCL } from '../data/safety'
import type { HazardLevel } from '../data/safety'

const hazardLabels: Record<HazardLevel, string> = {
  SAFE_DEMO: 'An toàn',
  SUPERVISED: 'Cần giám sát',
  VIRTUAL_ONLY: 'Chỉ mô phỏng',
  HIGH_RISK: 'Rất nguy hiểm',
}

export function Safety() {
  const { level, ppe, hazards, firstAid, whyVirtual } = SAFETY_METAL_HCL

  return (
    <>
      <section className="lab-safety" aria-label="Lưu ý nguy hiểm">
        <strong>{hazardLabels[level]}</strong>
        <p>Đeo kính bảo hộ và găng tay. H₂ dễ cháy. Trong mô phỏng, đèn cồn chỉ làm nóng phần đáy, xa miệng ống.</p>
        <details>
          <summary>Xem chi tiết</summary>
          {([['Đồ bảo hộ', ppe], ['Nguy hiểm', hazards], ['Sơ cứu', firstAid]] as const).map(([label, items]) => (
            <div key={label}>
              <strong>{label}</strong>
              <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </details>
      </section>
      <details>
        <summary>Vì sao mô phỏng?</summary>
        <ul>{whyVirtual.map((item) => <li key={item}>{item}</li>)}</ul>
      </details>
    </>
  )
}

export function Curriculum({ grade }: { grade: number }) {
  const [lesson] = CURRICULUM

  return (
    <details>
      <summary>Yêu cầu cần đạt</summary>
      <h3>{lesson.titleVi}</h3>
      <p>{lesson.grades.includes(grade) ? `Lớp ${grade} · ${lesson.chapterHint}` : `Lớp ${grade} · Bài mô phỏng tham khảo từ lớp ${lesson.grades.join(' và ')}`}</p>
      <dl>
        {COMPETENCIES.map((competency) => (
          <div key={competency}>
            <dt>{competency}</dt>
            {lesson.outcomes.filter((outcome) => outcome.competency === competency).map(({ text }) => <dd key={text}>{text}</dd>)}
          </div>
        ))}
      </dl>
      <p>Phẩm chất rèn luyện — {QUALITIES.filter((quality) => lesson.qualities.includes(quality)).join(', ')}.</p>
      {!lesson.reviewed && <p>Chưa đối chiếu SGK: cần giáo viên kiểm tra</p>}
    </details>
  )
}
