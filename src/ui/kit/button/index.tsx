import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import { Button as AriaButton } from 'react-aria-components'

export type KitButtonProps = Omit<AriaButtonProps, 'className' | 'children'> & {
  children: AriaButtonProps['children']
  variant?: 'primary' | 'secondary' | 'danger'
  className?: string
}

export function KitButton({ variant = 'secondary', className = '', isPending, children, ...props }: KitButtonProps) {
  return <AriaButton {...props} isPending={isPending} className={`kit-button kit-button--${variant} ${className}`.trim()}>
    {({ isPending: pending, ...state }) => <>
      {pending && <span className="kit-button__spinner" aria-hidden="true" />}
      <span>{typeof children === 'function' ? children({ ...state, isPending: pending }) : children}</span>
      {pending && <span className="kit-sr-only">Đang xử lý</span>}
    </>}
  </AriaButton>
}
