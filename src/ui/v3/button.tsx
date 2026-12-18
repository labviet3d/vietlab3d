import type { ReactNode } from 'react'
import { Button as AriaButton, ToggleButton } from 'react-aria-components'
import { Icon, type IconName } from '../icons'
import { ripple } from './press'

const BASE = 'v3-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border font-semibold outline-none select-none cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus data-[disabled]:cursor-not-allowed'
const VARIANT = {
  primary: 'border-accent bg-accent text-on-accent data-[disabled]:border-dashed data-[disabled]:border-ink-2 data-[disabled]:bg-s1 data-[disabled]:text-ink-2',
  secondary: 'border-line-strong bg-s2 text-ink data-[disabled]:border-dashed data-[disabled]:border-ink-2 data-[disabled]:bg-transparent data-[disabled]:text-ink-2',
  glass: 'border-line bg-s2/70 text-ink backdrop-blur-sm data-[disabled]:border-dashed data-[disabled]:text-ink-2',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-sel data-[disabled]:text-ink-2',
} as const
export type ButtonVariant = keyof typeof VARIANT

/** Nút: nút CHÍNH (nền đặc) tối đa một mỗi màn. Disabled luôn có chữ giải thích (`disabledNote`) và kiểu nét đứt, không chỉ mờ đi. */
export function Button({ variant = 'secondary', icon, children, isDisabled, disabledNote, onPress, type = 'button', className = '' }: {
  variant?: ButtonVariant; icon?: IconName; children: ReactNode; isDisabled?: boolean; disabledNote?: string
  onPress?: () => void; type?: 'button' | 'submit'; className?: string
}) {
  return <AriaButton type={type} isDisabled={isDisabled} onPress={onPress} onPointerDown={ripple} className={`${BASE} px-4 ${VARIANT[variant]} ${className}`}>
    {icon && <Icon name={icon} size={20} />}
    <span className="flex flex-col items-center leading-tight">{children}{isDisabled && disabledNote && <small className="text-[0.75rem] font-normal">{disabledNote}</small>}</span>
  </AriaButton>
}

/** Nút biểu tượng: vùng bấm 44 px; bắt buộc có nhãn đọc được (aria-label). */
export function IconButton({ icon, label, onPress, variant = 'ghost', isDisabled }: { icon: IconName; label: string; onPress?: () => void; variant?: ButtonVariant; isDisabled?: boolean }) {
  return <AriaButton aria-label={label} isDisabled={isDisabled} onPress={onPress} onPointerDown={ripple}
    className={`${BASE} size-11 ${VARIANT[variant]}`}><Icon name={icon} size={22} /></AriaButton>
}

/** Chip bật/tắt (lọc): chọn = nền sel + viền accent + dấu chọn; không chỉ dựa màu. */
export function Chip({ children, isSelected, onChange, icon }: { children: ReactNode; isSelected: boolean; onChange: (v: boolean) => void; icon?: IconName }) {
  return <ToggleButton isSelected={isSelected} onChange={onChange} onPointerDown={ripple}
    className="v3-press inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-s2 px-4 text-ink outline-none cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus data-[selected]:border-accent data-[selected]:bg-sel data-[selected]:font-semibold">
    {isSelected ? <Icon name="hoanthanh" size={18} /> : icon && <Icon name={icon} size={18} />}{children}
  </ToggleButton>
}
