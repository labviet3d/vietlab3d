import { useEffect, useState } from 'react'
import { Button } from './button'

/** Thanh Trước/Tiếp: ≥900 px dính đáy khung; điện thoại (<900 px, màn cao ≥760 px) dính ngay trên thanh điều hướng dưới (3,6 rem); màn thấp hơn thì nằm cuối luồng để không che cảnh. Chỉ MỘT nút đặc (hành động tiếp theo hợp lệ). */
export function StepNav({ onBack, onNext, nextLabel, backDisabled, nextDisabled, nextPrimary }: {
  onBack: () => void; onNext?: () => void; nextLabel: string; backDisabled?: boolean; nextDisabled?: boolean; nextPrimary: boolean
}) {
  const [scrolled, setScrolled] = useState(false) // điện thoại: chỉ dính sau khi cuộn >120 px (không che nút chính lúc mới mở); dính hay không đều chiếm chỗ như nhau nên không nhảy bố cục
  useEffect(() => { const f = () => setScrolled(window.scrollY > 120); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  return <nav aria-label="Chuyển bước" className={`no-print sticky bottom-[3.6rem] [@media(max-height:759px)]:static${scrolled ? '' : ' max-[899px]:static'} z-20 min-[900px]:sticky -mx-1 mt-4 flex items-center justify-between gap-3 border-t border-line bg-s0 px-1 py-2 min-[900px]:bottom-0 min-[1200px]:ml-auto min-[1200px]:w-[22rem] min-[1200px]:flex-wrap min-[1200px]:justify-end`}>
    <Button isDisabled={backDisabled} onPress={onBack}>← Bước trước</Button>
    {onNext && <Button variant={nextPrimary ? 'primary' : 'secondary'} isDisabled={nextDisabled} onPress={onNext}>{nextLabel}</Button>}
  </nav>
}
