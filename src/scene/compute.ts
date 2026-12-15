import type { ComputeReaction } from '../contract'
import { computeReactionCore } from '../core/adapter'
import { computeReaction as computeLegacy } from '../engine'

/** Đường chính: lõi chuẩn (src/core). Cu + HNO₃ chưa có trong lõi nên còn dùng engine cũ. */
// shortcut: engine cũ chỉ còn phục vụ Cu + HNO₃; bỏ khi coder-1 thêm nhánh HNO₃ vào lõi.
export const computeReaction: ComputeReaction = (input) =>
  (input.experiment ?? 'metal-hcl') === 'metal-hcl' ? computeReactionCore(input) : computeLegacy(input)
