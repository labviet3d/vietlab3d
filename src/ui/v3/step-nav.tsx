import { Button } from './button'

/** Thanh Trước/Tiếp dính đáy khung (điện thoại: nằm trên thanh điều hướng dưới). Chỉ MỘT nút đặc (hành động tiếp theo hợp lệ). */
export function StepNav({ onBack, onNext, nextLabel, backDisabled, nextDisabled, nextPrimary }: {
  onBack: () => void; onNext?: () => void; nextLabel: string; backDisabled?: boolean; nextDisabled?: boolean; nextPrimary: boolean
}) {
  return <nav aria-label="Chuyển bước" className="no-print sticky bottom-14 z-20 -mx-1 mt-4 flex items-center justify-between gap-3 border-t border-line bg-s0/95 px-1 py-2 backdrop-blur-sm min-[900px]:bottom-0 min-[1200px]:ml-auto min-[1200px]:w-[22rem] min-[1200px]:flex-wrap min-[1200px]:justify-end">
    <Button isDisabled={backDisabled} onPress={onBack}>← Bước trước</Button>
    {onNext && <Button variant={nextPrimary ? 'primary' : 'secondary'} isDisabled={nextDisabled} onPress={onNext}>{nextLabel}</Button>}
  </nav>
}
