/** Loại cảnh hậu quả cho thẻ mức ≥3 (3D-10), CHỈ XEM, định tính. Giá trị tạm trong mã theo kế hoạch đã duyệt; khi coder-1 thêm khóa `csq` vào scenes.json (reviewed:false) thì đọc từ đó. Bảng nhóm là đề xuất của tác giả, CẦN giáo viên duyệt trước khi bật. */
export type Csq = 'plume' | 'flash' | 'etch' | 'none'
export const CSQ: Record<string, Csq> = {
  // B: khí/khói độc
  'HH10-HAL-001': 'plume', 'HH10-HAL-002': 'plume', 'HH10-HAL-003': 'plume', 'HH10-HAL-004': 'plume', 'HH10-HAL-009': 'plume', 'HH10-HAL-010': 'plume',
  'HH11-NS-004': 'plume', 'HH11-NS-005': 'plume', 'HH11-NS-007': 'plume', 'HH11-NS-008': 'plume', 'HH11-NS-009': 'plume', 'HH11-NS-012': 'plume', 'HH11-HC-019': 'plume',
  // thẻ mức 3 đã live: chỉ dải cảnh báo
  'HH10-HAL-008': 'none', 'HH11-NS-013': 'none', 'HH12-IA-011': 'none', 'HH12-KLCT-013': 'none',
}
export const WARN_TEXT = 'CHỈ MÔ PHỎNG · KHÔNG THỬ NGOÀI ĐỜI · tủ hút – giáo viên thực hiện'
/** Dùng cho giao diện: chữ dải cảnh báo của thẻ (undefined = thẻ không cần). Truyền `warnOutside` cho cảnh khi giao diện tự vẽ dải ngoài canvas (cảnh khỏi chừa chỗ). */
export const warnTextFor = (code: string): string | undefined => (CSQ[code] ? WARN_TEXT : undefined)
