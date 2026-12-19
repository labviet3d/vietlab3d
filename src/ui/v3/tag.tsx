import { Icon, type IconName } from '../icons'

const STATUS = {
  xong: { icon: 'hoanthanh', text: 'Hoàn thành', cls: 'border-lv1 text-lv1' },
  dang: { icon: 'daxem', text: 'Đang học', cls: 'border-accent text-accent' },
  moi: { icon: 'chuaxem', text: 'Chưa học', cls: 'border-line-strong text-ink-2' },
  khoa: { icon: 'khoa', text: 'Chưa mở', cls: 'border-dashed border-line-strong text-ink-2' },
} as const satisfies Record<string, { icon: IconName; text: string; cls: string }>
export type Status = keyof typeof STATUS

/** Tag trạng thái học: luôn có biểu tượng + chữ. */
export function StatusTag({ status }: { status: Status }) {
  const s = STATUS[status]
  return <span className={`inline-flex min-h-7 items-center gap-1.5 rounded-full border bg-s2 px-2.5 text-[0.8125rem] font-semibold ${s.cls}`}><Icon name={s.icon} size={16} />{s.text}</span>
}

const LEVEL = {
  1: { icon: 'hoanthanh', text: 'Mức 1 · An toàn minh họa', cls: 'border-lv1 text-lv1 border-2' },
  2: { icon: 'giamsat', text: 'Mức 2 · Cần giám sát', cls: 'border-lv2 text-lv2 border-2' },
  3: { icon: 'khoa', text: 'Mức 3 · Chỉ mô phỏng', cls: 'border-lv3 text-lv3 border-[5px] border-double' },
  4: { icon: 'cam', text: 'Mức 4 · Rủi ro cao', cls: 'border-lv4 text-lv4 border-4' },
} as const satisfies Record<number, { icon: IconName; text: string; cls: string }>

/** Nhãn mức an toàn: biểu tượng riêng + kiểu viền riêng + màu (không chỉ dựa màu). Không thay dải cảnh báo mức >=2. */
export function LevelTag({ level }: { level: 1 | 2 | 3 | 4 }) {
  const l = LEVEL[level]
  return <span className={`inline-flex min-h-8 items-center gap-2 rounded-lg bg-s2 px-3 font-semibold ${l.cls}`}><Icon name={l.icon} size={18} />{l.text}</span>
}
