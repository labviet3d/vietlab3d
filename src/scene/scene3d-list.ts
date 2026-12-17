// Danh sách tách riêng (nhẹ) để giao diện biết cảnh nào có 3D mà không kéo three vào gói đầu.
/** Cảnh được dựng 3D (mở rộng theo lô, xem reports/coder-2.md). Cảnh khác luôn dùng 2D. */
export const SCENES_3D = new Set([
  'DH10-005', 'DH10-012', // lô 1
  'DH12-015', 'DH10-006', 'DH10-014', 'DH11-019', 'DH12-014', // lô 2
  'DH11-007', 'DH10-016', 'DH11-011', 'DH10-002', 'DH12-020', // lô 3 (kết tủa)
  'DH10-001', 'HH12-IA-011', 'DH11-002', // lô 4 (đèn cồn, nhiệt; HH12-IA-011 có tủ hút — không vẽ)
  'HH12-IIA-012', 'HH10-TDPU-014', 'HH12-EST-002', 'HH10-NLH-013', // lô 5 (hơi/khí st+gz, lớp lỏng thứ hai l2, quầng gl)
  'DH10-009', 'DH10-010', 'DH10-011', 'DH10-013', // lô 6: nhiệt kế tp
  'DH11-010', 'DH11-012', 'HH11-NS-006', // lô 6: khói sm
  'DH10-015', 'DH11-018', 'DH12-018', 'DH11-004', 'DH11-005', 'DH12-002', 'DH12-008', // lô 7: mức 1
  'DH10-008', 'DH11-015', 'DH12-006', // lô 7: mức 2
  'HH10-HAL-008', 'HH11-NS-013', 'HH12-KLCT-013', // lô 8: mức 3 (chỉ xem; dải cảnh báo + tủ hút theo hồ sơ). HC-016, ROH-022, NIT-004 thử và bỏ: chất nhạt trong 3D trông gần như bình trống
])
