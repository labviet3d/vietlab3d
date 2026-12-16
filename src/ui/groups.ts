import type { LibraryItem } from '../contract'
import type { IconName } from './icons'

export type GroupId = 'axit' | 'baso' | 'kimloai' | 'khi' | 'muoi' | 'huuco' | 'khac'
export const GROUPS: Record<GroupId, { label: string; icon: IconName; color: string }> = {
  axit: { label: 'Axit', icon: 'axit', color: 'var(--g-axit)' },
  baso: { label: 'Bazơ', icon: 'baso', color: 'var(--g-baso)' },
  kimloai: { label: 'Kim loại', icon: 'kimloai', color: 'var(--g-kimloai)' },
  khi: { label: 'Khí', icon: 'khi', color: 'var(--g-khi)' },
  muoi: { label: 'Muối', icon: 'muoi', color: 'var(--g-muoi)' },
  huuco: { label: 'Hữu cơ', icon: 'huuco', color: 'var(--g-huuco)' },
  khac: { label: 'Khác', icon: 'khac', color: 'var(--text-2)' },
}
export const GROUP_ORDER = Object.keys(GROUPS) as GroupId[]

// shortcut: dữ liệu thư viện chưa có trường "nhóm chất" → đoán theo tên, thứ tự quy tắc quyết định. Nâng cấp: coder-1 thêm `group` vào library.json.
const RULES: [GroupId, RegExp][] = [
  ['huuco', /methane|butane|ethylene|acetylene|benzene|ethanol|phenol|aldehyde|ester|chất béo|xà phòng|cellulose|aniline|polymer|trùng|glucose|saccharose|tinh bột|glycine|glutamic|lysine|protein|glycerol|acetic|citric|ethyl|hexane|đường|hydrocarbon|vinyl|poly|nitro hóa/i],
  ['axit', /acid|hcl|(^|[^\p{L}])ph([^\p{L}]|$)|quỳ tím/iu],
  ['baso', /hydroxide|naoh|kiềm|(^|[^\p{L}])base([^\p{L}]|$)|bazơ/iu],
  ['kimloai', /^(sắt|kẽm|đồng|magnesium|aluminium|iron|đinh|lưu huỳnh)|^sodium (tác dụng|cháy)|kim loại|điện phân|pin điện|mạ đồng/i],
  ['khi', /chlorine|hydrogen|fluorine|nitrogen|oxygen|ammonia|(^|[^\p{L}])khí([^\p{L}]|$)|co₂|sulfur dioxide|sulfur trioxide|monoxide|dioxide/iu],
  ['muoi', /sulfate|chloride|nitrate|carbonate|iodide|bromide|muối|kmno|cuso|nacl|silver|chromate|ammonium|potassium|thiosulfate|borax/i],
]
export const groupOf = (item: Pick<LibraryItem, 'name'>): GroupId => RULES.find(([, re]) => re.test(item.name))?.[0] ?? 'khac'
