/** Loại cảnh hậu quả cho thẻ mức ≥3 (3D-10), CHỈ XEM, định tính. Đọc từ khóa `csq` trong scenes.json (flash | plume | etch | none; `csqReviewed:false` tới khi giáo viên duyệt). Thẻ có `csq` (kể cả 'none') đều có dải cảnh báo. */
export type Csq = 'plume' | 'flash' | 'etch' | 'none'
export const csqOf = (scene: object): Csq | undefined => (scene as { csq?: Csq }).csq
export const WARN_TEXT = 'CHỈ MÔ PHỎNG · KHÔNG THỬ NGOÀI ĐỜI · tủ hút – giáo viên thực hiện'
/** Cho giao diện: chữ dải cảnh báo của thẻ có `csq` (undefined = thẻ không cần). Giao diện tự vẽ dải ngoài canvas thì truyền `warnOutside` cho cảnh. */
export const warnTextFor = (csq?: string): string | undefined => (csq ? WARN_TEXT : undefined)
