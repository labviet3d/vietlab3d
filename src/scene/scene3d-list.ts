// Danh sách tách riêng (nhẹ) để giao diện biết cảnh nào có 3D mà không kéo three vào gói đầu.
/** Cảnh được dựng 3D (mở rộng theo lô, xem reports/coder-2.md). Cảnh khác luôn dùng 2D. */
const LIVE_3D = new Set([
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
  'DH12-007', 'DH12-010', // 3D-6: mức 1
  'HH10-HAL-011', 'HH11-HC-018', 'HH12-EST-001', 'HH12-KLCT-014', 'HH12-KLCT-015', 'DH10-003', 'DH10-007', 'DH11-001', 'DH11-003', 'DH11-009', 'DH11-013', 'DH11-016', 'DH11-017', // 3D-6: mức 2
  'DH11-014', 'HH11-CAR-023', 'DH12-004', // 3D-7: mức 2 (lửa trong bình, gương bạc). DH11-006 (chuẩn độ có burette) cần mô hình burette: giữ 2D
  'HH10-NLH-012', 'HH11-HC-015', 'DH12-017', // 3D-8: đèn Bunsen (mức 2)
  'DH10-004', 'DH12-011', 'DH12-012', 'DH12-013', // 3D-8: pin Zn–Cu, điện phân CuSO₄, mạ đồng, thử dẫn điện (mức 1–2)
  'DH12-001', 'DH12-003', 'DH12-005', 'DH12-009', 'DH12-016', 'DH12-019', 'DH12-021', 'DH12-022',
])
/** Cảnh mức 3–4 đã dựng sẵn nhưng CHƯA bật: chờ chủ dự án xác nhận cách hiểu "tự điều chỉnh = chỉ cách xem" (research, 20/12). Đổi cờ khi được duyệt. */
export const L34_ENABLED = false
export const READY_L34 = new Set(['HH10-HAL-006', 'HH10-HAL-007', 'HH11-NS-014', 'HH11-ROH-021', 'HH11-NS-012', 'HH11-HC-017', 'HH11-HC-019', 'HH11-HC-020', 'HH10-HAL-001', 'HH10-HAL-002', 'HH10-HAL-003', 'HH10-HAL-004', 'HH10-HAL-009', 'HH10-HAL-010', 'HH11-CBHH-002', 'HH11-NS-004', 'HH11-NS-005', 'HH11-NS-007', 'HH11-NS-008', 'HH11-NS-009', 'HH11-NS-010', 'HH12-DP-008', 'HH12-DP-009', 'HH12-LK-010', 'HH11-CBHH-001', 'HH11-NS-011', 'HH12-LK-016', 'HH12-POL-005', 'HH12-POL-006', 'HH12-POL-007'])
export const SCENES_3D: ReadonlySet<string> = L34_ENABLED ? new Set([...LIVE_3D, ...READY_L34]) : LIVE_3D
