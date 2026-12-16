import { useState } from 'react'
import { KitButton } from './button'
import { SafetyBanner } from './safety-banner'
import { SubstanceGroup, type SubstanceGroupName } from './substance-group'
import { KitTabs } from './tabs'
import { ThemeSwitch } from './theme-switch'
import { KitCard } from './card'
import { KitDialog } from './dialog'
import { KitProgress } from './progress'
import { KitSlider } from './slider'

const groups: SubstanceGroupName[] = ['axit', 'baso', 'kimloai', 'muoi', 'khi', 'huuco', 'khac']

export function KitShowcase() {
  const [error, setError] = useState(false)
  const [dialog, setDialog] = useState(false)
  return <main className="ui-kit">
    <header><ThemeSwitch /><p className="ui-kit__eyebrow">Hệ thống thiết kế · D0</p><h1>Linh kiện phòng thí nghiệm</h1>
      <p>Trạng thái tương tác có thể xem bằng chuột và bàn phím. Giá trị trên trang chỉ minh họa linh kiện, không phải kết quả thí nghiệm.</p></header>
    <section aria-labelledby="kit-buttons"><h2 id="kit-buttons">Nút</h2><div className="ui-kit__row">
      <KitButton variant="primary">Bắt đầu khám phá</KitButton><KitButton>Hành động phụ</KitButton>
      <KitButton variant="danger">Dừng mô phỏng</KitButton><KitButton isDisabled>Đang khóa</KitButton>
      <KitButton isPending>Lưu thay đổi</KitButton><KitButton aria-describedby={error ? 'kit-error' : undefined} onPress={() => setError(!error)}>Thử trạng thái lỗi</KitButton>
    </div>{error && <p id="kit-error" role="alert">Chưa thể lưu. Hãy thử lại.</p>}</section>
    <section aria-labelledby="kit-tabs"><h2 id="kit-tabs">Thẻ chuyển nội dung</h2><KitTabs label="Các bước nhật ký" items={[
      { id: 'guess', label: 'Dự đoán', content: 'Bạn dự đoán điều gì sẽ xảy ra?' },
      { id: 'observe', label: 'Quan sát', content: 'Ghi lại hiện tượng quan sát được.' },
      { id: 'locked', label: 'Vận dụng', content: 'Hoàn thành các bước trước để mở.', isDisabled: true },
    ]} /></section>
    <section aria-labelledby="kit-groups"><h2 id="kit-groups">Nhãn nhóm chất</h2><div className="ui-kit__row">{groups.map((group) => <SubstanceGroup key={group} group={group} />)}</div></section>
    <section aria-labelledby="kit-safety"><h2 id="kit-safety">Cảnh báo cố định</h2>
      <SafetyBanner level={3}>Chỉ quan sát mô phỏng. Không tự tiến hành thí nghiệm này.</SafetyBanner></section>
    <section aria-labelledby="kit-card"><h2 id="kit-card">Thẻ nội dung</h2><KitCard title="Điểm đến: Kim loại" description="Thẻ nội dung tĩnh, không mang hành động." /></section>
    <section aria-labelledby="kit-dialog"><h2 id="kit-dialog">Hộp thoại</h2><KitButton onPress={() => setDialog(true)}>Mở hộp thoại</KitButton>
      <KitDialog isOpen={dialog} onOpenChange={setDialog} title="Xác nhận lựa chọn">Bạn có thể đóng bằng Escape hoặc nút Đóng.</KitDialog></section>
    <section aria-labelledby="kit-slider"><h2 id="kit-slider">Thanh trượt</h2><KitSlider label="Thời gian mô phỏng" minValue={0} maxValue={60} defaultValue={24} />
      <KitSlider label="Thanh trượt bị khóa" minValue={0} maxValue={100} isDisabled />
      <KitSlider label="Thanh trượt có lỗi" minValue={0} maxValue={100} error="Giá trị cần nằm trong khoảng cho phép." /></section>
    <section aria-labelledby="kit-progress"><h2 id="kit-progress">Tiến trình</h2><KitProgress label="Đang tải dữ liệu" value={58} /><KitProgress label="Đang chuẩn bị mô phỏng" /></section>
  </main>
}
