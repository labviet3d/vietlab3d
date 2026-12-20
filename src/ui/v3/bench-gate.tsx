import { Component, lazy, useState } from 'react'
import type { ReactNode } from 'react'
import type { ReactionInput } from '../../contract'
import { canUse3D } from '../../scene/registry'
import { Button } from './button'

export const Bench = lazy(() => import('../bench').then((m) => ({ default: m.Bench })))
export type Open = { kind: 'steps'; item: import('../../contract').LibraryItem } | { kind: 'bench'; initial?: Partial<ReactionInput> } | null

// Mục thư viện có mô phỏng 3D riêng (engine Cu + HNO₃). Còn lại dùng khung 5 bước.
export const BENCH_ITEMS: Record<string, Partial<ReactionInput>> = {
  'HH11-NS-008': { experiment: 'cu-hno3-conc', metal: 'Cu', vHCl: 10, mZn: 1 },
  'HH11-NS-009': { experiment: 'cu-hno3-dilute', metal: 'Cu', vHCl: 10, mZn: 1 },
}

/** Cùng quy tắc với Stage: máy yếu không tự tải 3D nặng; em tự bấm 'Thử bật 3D' (?3d=1 vẫn ép bật). */
export function BenchGate({ children }: { children: ReactNode }) {
  const [force, setForce] = useState(false)
  if (canUse3D() || force) return <>{children}</>
  return <div role="status" className="v3-native grid gap-3 rounded-3xl bg-s1 p-4 text-ink"><p>Máy này được coi là máy yếu nên bàn thí nghiệm 3D đang tắt cho nhẹ. Em có thể xem thí nghiệm ở khung 5 bước (2D).</p>
    <div><Button onPress={() => setForce(true)}>Thử bật 3D</Button></div></div>
}

/** Bàn thí nghiệm 3D cũ ném lỗi khi máy không tạo được WebGL: không để cả ứng dụng trắng trang. */
export class BenchGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p role="alert">Máy này không dựng được cảnh 3D (thiếu WebGL). Em xem thí nghiệm ở khung 5 bước (2D) nhé.</p>
      : this.props.children
  }
}
