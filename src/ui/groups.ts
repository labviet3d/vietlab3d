import type { GroupName, LibraryItem } from '../contract'
import type { IconName } from './icons'

export type GroupId = 'axit' | 'baso' | 'kimloai' | 'khi' | 'muoi' | 'huuco' | 'khac'
export const GROUPS: Record<GroupId, { label: GroupName; icon: IconName; color: string }> = {
  axit: { label: 'Axit', icon: 'axit', color: 'var(--g-axit)' },
  baso: { label: 'Bazơ', icon: 'baso', color: 'var(--g-baso)' },
  kimloai: { label: 'Kim loại', icon: 'kimloai', color: 'var(--g-kimloai)' },
  khi: { label: 'Khí', icon: 'khi', color: 'var(--g-khi)' },
  muoi: { label: 'Muối', icon: 'muoi', color: 'var(--g-muoi)' },
  huuco: { label: 'Hữu cơ', icon: 'huuco', color: 'var(--g-huuco)' },
  khac: { label: 'Khác', icon: 'khac', color: 'var(--text-2)' },
}
export const GROUP_ORDER = Object.keys(GROUPS) as GroupId[]
const GROUP_ID = Object.fromEntries(Object.entries(GROUPS).map(([id, group]) => [group.label, id])) as Record<GroupName, GroupId>

export const groupOf = (item: Pick<LibraryItem, 'group'>): GroupId => item.group ? GROUP_ID[item.group] : 'khac'
export const belongsToGroup = (item: Pick<LibraryItem, 'groups'>, id: GroupId): boolean =>
  (item.groups ?? []).includes(GROUPS[id].label)
