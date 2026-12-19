const TONE = { accent: 'bg-accent', ok: 'bg-lv1', warn: 'bg-lv2', danger: 'bg-lv4' } as const

/** Thanh số liệu: nhãn, giá trị chữ và thanh; role=meter cho trình đọc màn hình. */
export function MetricBar({ label, value, min = 0, max, unit = '', tone = 'accent', valueText }: {
  label: string; value: number; min?: number; max: number; unit?: string; tone?: keyof typeof TONE; valueText?: string
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  const text = valueText ?? `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value)}${unit ? ` ${unit}` : ''}`
  return <div className="grid gap-1.5">
    <div className="flex items-baseline justify-between gap-3 text-ink"><span className="text-ink-2">{label}</span><strong>{text}</strong></div>
    <div role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} className="h-2.5 overflow-hidden rounded-full border border-line bg-s1">
      <div className={`h-full rounded-full ${TONE[tone]}`} style={{ width: `${pct}%` }} />
    </div>
  </div>
}
