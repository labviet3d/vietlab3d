import { useState } from 'react'

const trainingKey = 'chemquest:training'
type TrainingStatus = 'completed' | 'teacher-skip'

export function readTraining(): TrainingStatus | null {
  try {
    const value = sessionStorage.getItem(trainingKey)
    if (value === 'completed' || value === 'teacher-skip') return value
  } catch {
    // Storage can be unavailable in a restricted browser session.
  }
  return null
}

const steps = [
  ['Em cần mặc gì trước khi làm thí nghiệm?', 'Kính bảo hộ, găng tay và áo blouse', 'Chỉ đeo găng tay'],
  ['Cần nhận biết những nguy hiểm nào?', 'H₂ vô hại khi gặp lửa', 'Acid ăn mòn và H₂ dễ cháy'],
  ['Chọn thứ tự an toàn trong mô phỏng.', 'Hướng miệng ống xa người → nghiêng ống → trượt kim loại theo thành ống; luôn giữ mặt cách xa miệng ống', 'Cúi sát miệng ống → thả kim loại từ trên cao'],
  ['Em sẽ ghi lại điều gì?', 'Chỉ chép phương trình', 'Ghi có hay không có bọt, màu dung dịch và thay đổi của kim loại'],
  ['Nếu bị dính acid, em làm gì?', 'Rửa ngay bằng nhiều nước sạch và báo giáo viên', 'Chờ hết tiết mới báo'],
] as const

const virtualSteps = [
  ['Em chọn cách nào để quan sát thí nghiệm này?', 'Chạy mô phỏng', 'Tự làm trong lớp'],
  ['Vì sao bài này chỉ có mô phỏng?', 'Khí sinh ra luôn vô hại', 'Khí NO và NO₂ độc'],
  ['Em làm gì trước khi xem kết quả?', 'Đọc cảnh báo rồi chọn một mô phỏng có sẵn', 'Bỏ qua cảnh báo'],
  ['Em sẽ ghi lại điều gì?', 'Chỉ chép tên thí nghiệm', 'Ghi màu dung dịch và khí ở từng giai đoạn'],
  ['Nếu nghi có khí độc trong phòng, em làm gì?', 'Rời khu vực và báo giáo viên ngay', 'Đứng lại để quan sát'],
] as const

export function Training({ status, onUnlock, virtualOnly = false }: { status: TrainingStatus | null; virtualOnly?: boolean; onUnlock: (status: TrainingStatus) => void }) {
  const [step, setStep] = useState(0)
  const [retry, setRetry] = useState(false)
  const questions = virtualOnly ? virtualSteps : steps
  const [question, first, second] = questions[step]

  function answer(option: number) {
    if (option !== step % 2) {
      setRetry(true)
      return
    }
    setRetry(false)
    if (step + 1 === questions.length) onUnlock('completed')
    else setStep(step + 1)
  }

  if (status) return <p role="status">{status === 'completed' ? 'Đã hoàn thành luyện kỹ năng.' : 'Đã bỏ qua luyện kỹ năng (giáo viên).'}</p>

  return (
    <details open>
      <summary>Luyện kỹ năng</summary>
      <fieldset>
        <legend>Bước {step + 1}/{questions.length}. {question}</legend>
        <button type="button" onClick={() => answer(0)}>{first}</button>
        <button type="button" onClick={() => answer(1)}>{second}</button>
        {retry && <p role="status">Chưa đúng. Em hãy thử lại.</p>}
      </fieldset>
      <button type="button" onClick={() => onUnlock('teacher-skip')}>Bỏ qua (giáo viên)</button>
    </details>
  )
}

export function saveTraining(status: TrainingStatus) {
  try {
    sessionStorage.setItem(trainingKey, status)
  } catch {
    // The in-memory status still unlocks the controls.
  }
}
