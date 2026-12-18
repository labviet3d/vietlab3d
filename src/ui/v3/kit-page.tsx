// Trang mẫu nội bộ (?kit3): mọi thành phần v3, sáng và tối cạnh nhau. Tải trễ, không nằm trong gói đầu.
import { useState } from 'react'
import './tailwind.css'
import { Button, Chip, IconButton, LevelTag, MetricBar, Sheet, SegmentedTabs, SliderRow, StatusTag } from './index'

function Demo({ theme }: { theme: 'light' | 'dark' }) {
  const [tab, setTab] = useState('a'), [chip, setChip] = useState(true), [open, setOpen] = useState(false), [mass, setMass] = useState(0.3), [vol, setVol] = useState(5)
  return <div className="v3 grid min-w-0 gap-5 rounded-3xl border border-line p-4" data-theme={theme}>
    <h2 className="text-xl font-bold">{theme === 'light' ? 'Sáng (chính)' : 'Tối'}</h2>
    <section className="grid gap-2"><h3 className="font-semibold text-ink-2">Nút</h3>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary">Khóa dự đoán</Button><Button>Bước trước</Button><Button variant="glass">Kính nhẹ</Button><Button variant="ghost">Nút ghost</Button>
        <Button variant="primary" isDisabled disabledNote="Chọn đáp án trước">Kiểm tra</Button><Button isDisabled disabledNote="chưa mở">Tiếp: Quan sát</Button>
        <IconButton icon="timkiem" label="Tìm kiếm" /><IconButton icon="khoa" label="Khóa" variant="secondary" />
      </div></section>
    <section className="grid gap-2"><h3 className="font-semibold text-ink-2">Chip và tab phân đoạn</h3>
      <div className="flex flex-wrap gap-2"><Chip isSelected={chip} onChange={setChip}>Lớp 10</Chip><Chip isSelected={!chip} onChange={(v) => setChip(!v)} icon="axit">Acid</Chip></div>
      <SegmentedTabs label="Kiểu xem" value={tab} onChange={setTab} items={[{ id: 'a', label: 'Xem 2D', panel: <p className="text-ink-2">Cảnh 2D.</p> }, { id: 'b', label: 'Xem 3D', panel: <p className="text-ink-2">Cảnh 3D.</p> }, { id: 'c', label: 'Lượng chất', panel: <p className="text-ink-2">Thanh trượt.</p> }]} />
    </section>
    <section className="grid gap-2"><h3 className="font-semibold text-ink-2">Tag trạng thái và mức an toàn</h3>
      <div className="flex flex-wrap gap-2"><StatusTag status="xong" /><StatusTag status="dang" /><StatusTag status="moi" /><StatusTag status="khoa" /></div>
      <div className="flex flex-wrap gap-2"><LevelTag level={1} /><LevelTag level={2} /><LevelTag level={3} /><LevelTag level={4} /></div></section>
    <section className="grid gap-3"><h3 className="font-semibold text-ink-2">Thanh số liệu và thanh trượt</h3>
      <MetricBar label="Thể tích khí" value={mass * 165} max={80} unit="mL" /><MetricBar label="Chất còn thừa" value={46} max={100} unit="%" tone="warn" />
      <SliderRow label="Khối lượng kẽm (Zn)" unit="g" min={0.05} max={1} step={0.05} value={mass} onChange={setMass} note="Mặc định minh họa: 0,3 g" />
      <SliderRow label="Thể tích dung dịch" unit="mL" min={2} max={10} step={1} value={vol} onChange={setVol} /></section>
    <section className="grid gap-2"><h3 className="font-semibold text-ink-2">Hộp thoại / ngăn kéo đáy</h3>
      <div><Button onPress={() => setOpen(true)}>Mở ngăn kéo</Button></div>
      <Sheet isOpen={open} onOpenChange={setOpen} title="Lượng chất" theme={theme}><p className="text-ink-2">Điện thoại: tấm sát đáy; màn rộng: hộp giữa.</p></Sheet></section>
  </div>
}

export default function KitV3() {
  return <main className="v3 min-h-screen p-4" data-theme="light">
    <h1 className="mb-4 text-2xl font-bold">Bộ thành phần giao diện v3 (nội bộ)</h1>
    <div className="grid gap-4 lg:grid-cols-2"><Demo theme="light" /><Demo theme="dark" /></div>
  </main>
}
