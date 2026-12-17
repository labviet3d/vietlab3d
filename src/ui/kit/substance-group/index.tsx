import type { IconName } from '../../icons'
import { Icon } from '../../icons'

const GROUPS = {
  axit: ['Axit', 'axit'],
  baso: ['Bazơ', 'baso'],
  kimloai: ['Kim loại', 'kimloai'],
  muoi: ['Muối', 'muoi'],
  khi: ['Khí', 'khi'],
  huuco: ['Hữu cơ', 'huuco'],
  khac: ['Khác', 'khac'],
} as const satisfies Record<string, readonly [string, IconName]>

export type SubstanceGroupName = keyof typeof GROUPS

export function SubstanceGroup({ group, className = '' }: { group: SubstanceGroupName; className?: string }) {
  const [label, icon] = GROUPS[group]
  return <span className={`kit-group kit-group--${group} ${className}`.trim()} data-group={group}>
    <Icon name={icon} size={18} /> <span>{label}</span>
  </span>
}
