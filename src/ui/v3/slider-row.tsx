import { useId } from 'react'
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components'

/** Hàng thanh trượt: nhãn, ô số, đơn vị và thanh. Ô số và thanh cùng đổi một giá trị; giá trị luôn kẹp trong [min, max]. */
export function SliderRow({ label, value, min, max, step, unit, onChange, note }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void; note?: string
}) {
  const id = useId(), clamp = (v: number) => Math.min(max, Math.max(min, v))
  return <div className="grid gap-2 rounded-2xl border border-line bg-s1 p-3">
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="font-semibold text-ink">{label}</label>
      <span className="inline-flex items-center gap-1.5">
        <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={value}
          onChange={(e) => { const v = e.currentTarget.valueAsNumber; if (Number.isFinite(v)) onChange(clamp(v)) }}
          className="min-h-11 w-24 rounded-xl border border-line-strong bg-s2 px-3 text-right text-ink outline-none focus-visible:outline-3 focus-visible:outline-focus" />
        <span className="text-ink-2">{unit}</span>
      </span>
    </div>
    <Slider aria-label={`${label} (thanh)`} minValue={min} maxValue={max} step={step} value={value} onChange={(v) => onChange(clamp(Number(v)))}>
      <SliderTrack className="relative flex h-11 items-center before:absolute before:inset-x-0 before:h-2 before:rounded-full before:bg-line-strong/40">
        {({ state }) => <>
          <div className="absolute h-2 rounded-full bg-accent" style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
          <SliderThumb className="top-1/2 size-7 rounded-full border-2 border-s2 bg-accent outline-none ring-1 ring-accent data-[focus-visible]:outline-3 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-focus" />
        </>}
      </SliderTrack>
    </Slider>
    {note && <p className="text-[0.8125rem] text-ink-2">{note}</p>}
  </div>
}
