// Hợp đồng giữa giao diện (ExperimentStage) và các bộ vẽ cảnh (2D/3D). CHỈ chứa kiểu — không có mã chạy.
// Ranh giới: src/scene/** không import src/ui/**; src/ui/** chỉ vào src/scene qua tệp này + ./registry.
import type { ReactElement } from 'react'
import type { AmountVisual } from '../contract'
import type { VisualState } from '../core/visual'

/** Trạng thái tất định từ lõi. VisualState = đang chạy theo thời gian; AmountVisual = cuối phản ứng với lượng chất người dùng chọn. Bộ vẽ KHÔNG tự tính hóa học. */
export type SceneState = VisualState | AmountVisual

export interface SceneSize { width: number; height: number } // px CSS của khung vẽ; bộ vẽ tự khớp khung (không cố định kích thước)

/** Kiểu máy quay 3D: cả bàn / cả giàn / cận ống / cận lửa. Chỉ đổi cách XEM (camera), không đổi nội dung thí nghiệm. */
export type ShotId = 'bench' | 'apparatus' | 'tube' | 'flame'
export interface SceneProps {
  /** Kiểu máy quay (mặc định 'bench'); chuyển có easing. Giao diện điều khiển làm ở 3D-9. */
  shot?: ShotId
  /** Đổi giá trị (tăng 1) = đặt lại góc nhìn về ban đầu (chỉ 3D): giao diện gắn nút "Đặt lại góc nhìn". */
  viewReset?: number
  /** true = giao diện đã vẽ dải cảnh báo (warnTextFor) NGOÀI canvas: cảnh 3D không vẽ dải trong khung và không chừa chỗ cho nó. */
  warnOutside?: boolean
  /** Mã thí nghiệm trong thư viện (vd 'DH10-012'). Bộ vẽ lấy kịch bản giai đoạn từ dữ liệu cảnh theo mã này. */
  itemId: string
  /** Trạng thái từ lõi. Không có → bộ vẽ chạy theo kịch bản giai đoạn của dữ liệu cảnh (hành vi hiện tại). Có → các trường dưới đây ghi đè kịch bản (xác nhận bởi coder-1):
   *  - VisualState (THEO THỜI GIAN, kết quả progressAt(t); nhận biết bằng `'tSim' in state`): solutionColor, solidRemainingFrac (kim loại còn lại), gasMl (=0 → tắt bọt), heat (0–1), occurs (false → KHÔNG vẽ phản ứng dù progress chạy: giữ giai đoạn đầu), finished. Các trường khác (tSim, rate, nSolid…, flags, phenomena) không dùng để vẽ.
   *  - AmountVisual (TRẠNG THÁI CUỐI, không có thời gian; finished/occurs luôn true): solutionColor, solidRemainingFrac (=1 nếu thẻ không có chất rắn tham gia), gasMl, precipitateFrac (0 = không kết tủa), liquidFrac (0 = KHÔNG ÁP DỤNG; chỉ gợi ý mức lỏng khi > 0), tubes[i].solutionColor (thẻ nhiều ống; có tubes thì ưu tiên theo thứ tự ống, `solutionColor` chung chỉ là màu ống 0). consistency? chỉ DH12-010; phenomena chỉ để hiển thị ghi chú.
   *  Số đo (mol, gam) KHÔNG nằm trong state mà ở AmountResults; bộ vẽ không tính hóa học. */
  state?: SceneState
  /** Tiến trình 0..1 trên các giai đoạn của cảnh (0 = trước phản ứng, 1 = sau phản ứng). Giá trị ngoài khoảng bị cắt.
   *  Với AmountVisual (trạng thái cuối): `state` ứng với progress = 1; ở progress < 1 bộ vẽ nội suy từ giai đoạn đầu của cảnh tới các giá trị của state (lõi không cho đường đi theo thời gian). */
  progress: number
  size: SceneSize
  /** true: không hoạt ảnh liên tục (bọt/khói/lửa đứng yên, camera không tự xoay); hiện trạng thái tại `progress`. */
  reducedMotion: boolean
  /** Cảnh báo cho giao diện câu mô tả ngắn của giai đoạn đang hiển thị (vd 'Bọt khí thoát ra nhanh'), gọi mỗi khi giai đoạn đổi. Giao diện đưa vào vùng aria-live 'Đang xảy ra' (có debounce). Tùy chọn. */
  onPhaseText?: (text: string) => void
  /** Gọi một lần khi khung đầu tiên đã vẽ xong (để giao diện ẩn chỉ báo "đang tải 3D"). */
  onReady?: () => void
  /** Gọi khi bộ vẽ không chạy được (WebGL không có/mất ngữ cảnh, lỗi dựng). Giao diện nên chuyển về 2D. */
  onError?: (e: unknown) => void
}

export type SceneComponent = (props: SceneProps) => ReactElement | null

/** Mục trong sổ đăng ký. Giao diện chỉ dùng sổ này để bật/tắt nút 3D; an toàn (dải cảnh báo) do ExperimentStage hiển thị, bộ vẽ không được che. */
export interface SceneEntry {
  has2D: boolean
  has3D: boolean
}
