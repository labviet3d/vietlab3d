import { useEffect, useId, useState } from 'react'
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components'

const nf = (v: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(v)

/** Hàng thanh trượt: nhãn một dòng, ô số (căn phải, dấu phẩy) + đơn vị, thanh mảnh có vạch min/max và chấm "mặc định".
 *  Ô số và thanh cùng đổi một giá trị; giá trị luôn kẹp trong [min, max]. */
export function SliderRow({ label, value, min, max, step, unit, onChange, defaultValue }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void; defaultValue?: number
}) {
  const id = useId(), clamp = (v: number) => Math.min(max, Math.max(min, v))
  const [text, setText] = useState(nf(value))
  useEffect(() => { setText((t) => (Number(t.replace(',', '.')) === value ? t : nf(value))) }, [value])
  const dot = defaultValue !== undefined && max > min ? ((defaultValue - min) / (max - min)) * 100 : null
  return <div className="grid gap-1">
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="min-w-0 text-[0.9375rem] leading-tight font-semibold text-ink">{label}</label>
      <span className="inline-flex shrink-0 items-center gap-1.5">
        <input id={id} type="text" inputMode="decimal" value={text} data-max={max} aria-describedby={`${id}-range`}
          onChange={(e) => { setText(e.currentTarget.value); const v = Number(e.currentTarget.value.replace(',', '.')); if (e.currentTarget.value.trim() !== '' && Number.isFinite(v)) onChange(clamp(v)) }}
          onBlur={() => setText(nf(value))}
          className="min-h-11 w-[4.5rem] rounded-xl border border-line-strong bg-s2 px-2 text-right tabular-nums text-ink outline-none focus-visible:outline-3 focus-visible:outline-focus" />
        <span className="w-6 text-ink-2">{unit}</span>
      </span>
    </div>
    <Slider aria-label={`${label} (thanh)`} minValue={min} maxValue={max} step={step} value={value} onChange={(v) => onChange(clamp(Number(v)))}>
      <SliderTrack className="relative flex h-11 items-center before:absolute before:inset-x-0 before:h-1.5 before:rounded-full before:bg-line-strong/40">
        {({ state }) => <>
          <div className="absolute h-1.5 rounded-full bg-accent" style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
          {dot !== null && <span title={`Mặc định: ${nf(defaultValue!)} ${unit}`} aria-hidden className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-s2 bg-ink-2" style={{ left: `${dot}%` }} />}
          <SliderThumb className="top-1/2 size-6 rounded-full border-2 border-s2 bg-accent outline-none ring-1 ring-accent data-[focus-visible]:outline-3 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-focus" />
        </>}
      </SliderTrack>
    </Slider>
    <div className="-mt-2 flex justify-between text-[0.75rem] text-ink-2 tabular-nums" aria-hidden><span>{nf(min)}</span>{dot !== null && <span>● mặc định {nf(defaultValue!)}</span>}<span>{nf(max)}</span></div>
    <span id={`${id}-range`} className="sr-only">Từ {nf(min)} đến {nf(max)} {unit}; mặc định {defaultValue !== undefined ? nf(defaultValue) : 'không có'}; dùng dấu phẩy cho số thập phân.</span>
  </div>
}
