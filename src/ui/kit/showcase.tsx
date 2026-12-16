import { useState } from 'react'
import { KitButton } from './button'
import { SafetyBanner } from './safety-banner'
import { SubstanceGroup, type SubstanceGroupName } from './substance-group'
import { KitTabs } from './tabs'
import './kit.css'

const groups: SubstanceGroupName[] = ['axit', 'baso', 'kimloai', 'muoi', 'khi', 'huuco', 'khac']

export function KitShowcase() {
  const [error, setError] = useState(false)
  return <main className="ui-kit">
    <header><p className="ui-kit__eyebrow">Hệ thống thiết kế · D0</p><h1>Linh kiện phòng thí nghiệm</h1>
      <p>Trạng thái tương tác có thể xem bằng chuột và bàn phím.</p></header>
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
  </main>
}
