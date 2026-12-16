import { ProgressBar } from 'react-aria-components'

export function KitProgress({ label, value, minValue = 0, maxValue = 100 }: {
  label: string
  value?: number
  minValue?: number
  maxValue?: number
}) {
  return <ProgressBar aria-label={label} className="kit-progress" value={value} isIndeterminate={value === undefined} minValue={minValue} maxValue={maxValue}>
    {({ percentage, isIndeterminate }) => <>
      <span className="kit-progress__label">{label}{isIndeterminate ? ' · Đang thực hiện' : ` · ${Math.round(percentage ?? 0)}%`}</span>
      <span className="kit-progress__track"><span className={isIndeterminate ? 'kit-progress__fill is-indeterminate' : 'kit-progress__fill'}
        style={{ width: isIndeterminate ? '35%' : `${percentage ?? 0}%` }} /></span>
    </>}
  </ProgressBar>
}
