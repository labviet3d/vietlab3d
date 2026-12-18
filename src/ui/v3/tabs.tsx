import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components'

/** Tab phân đoạn: tấm nền trượt (translateX) tới mục đang chọn; bàn phím/đọc màn hình do React Aria lo. */
export function SegmentedTabs({ label, items, value, onChange }: {
  label: string; items: { id: string; label: string; panel?: ReactNode; disabled?: boolean }[]; value: string; onChange: (id: string) => void
}) {
  const list = useRef<HTMLDivElement>(null)
  const [pad, setPad] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const el = list.current?.querySelector<HTMLElement>('[data-selected]')
      if (el) setPad({ x: el.offsetLeft + ((el.offsetParent as HTMLElement | null)?.offsetLeft ?? 0), w: el.offsetWidth })
    }
    measure()
    const ro = typeof ResizeObserver === 'function' && list.current ? new ResizeObserver(measure) : null // đo lại khi phông/bố cục đổi
    if (ro && list.current) { ro.observe(list.current); list.current.querySelectorAll('[role=tab]').forEach((t) => ro.observe(t)) }
    return () => ro?.disconnect()
  }, [value, items.length])
  return <Tabs selectedKey={value} onSelectionChange={(k) => onChange(String(k))}>
    <div className="relative inline-flex max-w-full rounded-2xl border border-line bg-s1 p-1" ref={list}>
      <span aria-hidden className="v3-pad absolute top-1 bottom-1 left-0 rounded-xl border border-accent bg-sel" style={{ transform: `translateX(${pad.x}px)`, width: pad.w }} />
      <TabList aria-label={label} className="relative z-10 inline-flex">
        {items.map((i) => <Tab key={i.id} id={i.id} isDisabled={i.disabled} className="relative inline-flex min-h-11 cursor-pointer items-center whitespace-nowrap rounded-xl px-4 text-ink-2 outline-none data-[selected]:font-semibold data-[selected]:text-ink focus-visible:outline-3 focus-visible:outline-focus">{i.label}</Tab>)}
      </TabList>
    </div>
    {items.map((i) => i.panel ? <TabPanel key={i.id} id={i.id} className="mt-3 outline-none">{i.panel}</TabPanel> : null)}
  </Tabs>
}
