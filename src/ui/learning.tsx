import { useRef, useState } from 'react'
import type { ExperimentId } from '../contract'
import { byGrade, chaptersOf } from '../data/catalog'
import { COMPETENCIES, CURRICULUM, QUALITIES } from '../data/curriculum'
import { SAFETY_METAL_HCL } from '../data/safety'
import type { HazardLevel } from '../data/safety'

const hazardLabels: Record<HazardLevel, string> = {
  SAFE_DEMO: 'An toàn',
  SUPERVISED: 'Cần giám sát',
  VIRTUAL_ONLY: 'Chỉ mô phỏng',
  HIGH_RISK: 'Rất nguy hiểm',
}
const simulationLabels = { available: 'Có mô phỏng', planned: 'Sắp có', 'info-only': 'Chỉ thông tin' }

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

const catalogExperiment: Partial<Record<string, ExperimentId>> = {
  'metal-hcl': 'metal-hcl',
  'hb-22': 'cu-hno3-conc',
  'hb-23': 'cu-hno3-dilute',
}

export function Catalog({ grade, onOpen }: { grade: number; onOpen: (experiment: ExperimentId) => void }) {
  const [query, setQuery] = useState('')
  const details = useRef<HTMLDetailsElement>(null)
  const all = byGrade(grade)
  const search = (value: string) => value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
  const visible = all.filter((entry) => search(entry.name).includes(search(query.trim())))

  return (
    <details ref={details}>
      <summary>Kho thí nghiệm</summary>
      <label className="lab-choice">Tìm theo tên
        <input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
      </label>
      {all.length === 0 && <p>Chưa có dữ liệu lớp này</p>}
      {all.length > 0 && visible.length === 0 && <p>Không tìm thấy thí nghiệm.</p>}
      {chaptersOf(grade).map((chapter) => {
        const entries = visible.filter((entry) => entry.chapter === chapter)
        return entries.length > 0 && (
          <section key={chapter}>
            <h3>{chapter}</h3>
            {entries.map((entry) => {
              const experiment = catalogExperiment[entry.id]
              return (
                <article className="lab-catalog-card" key={entry.id}>
                  <h4>{entry.name}</h4>
                  <p>{entry.equation}</p>
                  <p>{hazardLabels[entry.level]} · {simulationLabels[entry.simulation]}</p>
                  <p>{entry.phenomenon}</p>
                  {entry.simulation === 'available' && experiment && <button type="button" onClick={() => {
                    if (details.current) details.current.open = false
                    onOpen(experiment)
                  }}>Mở mô phỏng</button>}
                </article>
              )
            })}
          </section>
        )
      })}
    </details>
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
