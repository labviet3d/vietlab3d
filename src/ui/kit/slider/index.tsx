import { useId, type ReactNode } from 'react'
import { Label, Slider, SliderFill, SliderOutput, SliderThumb, SliderTrack } from 'react-aria-components'

export function KitSlider({ label, minValue, maxValue, step = 1, value, defaultValue, onChange, isDisabled = false, error }: {
  label: string
  minValue: number
  maxValue: number
  step?: number
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  isDisabled?: boolean
  error?: ReactNode
}) {
  const errorId = useId()
  return <Slider className="kit-slider" aria-label={label} aria-describedby={error ? errorId : undefined}
    data-invalid={error ? 'true' : undefined} minValue={minValue} maxValue={maxValue} step={step}
    value={value} defaultValue={defaultValue ?? minValue} onChange={(next) => onChange?.(Number(next))} isDisabled={isDisabled}>
    <div className="kit-slider__label"><Label>{label}</Label><SliderOutput /></div>
    <SliderTrack className="kit-slider__track"><SliderFill className="kit-slider__fill" /><SliderThumb className="kit-slider__thumb" /></SliderTrack>
    {error && <div className="kit-slider__error" id={errorId} role="alert">{error}</div>}
  </Slider>
}
