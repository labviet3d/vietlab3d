import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { canUse3D } from '../../scene/registry'
import { Button, Chip } from './button'

/** Mức hiệu ứng: 0 thấp (đứng yên/ít hạt) · 1 vừa · 2 cao (mặc định). Công tắc UI chỉ bật/tắt "Giảm hiệu ứng" (= mức 0). */
export type Fx = 0 | 1 | 2
const KEY = 'cq-fx', LATER = 'cq-fx-later'
const none = { getItem: () => null }
const local = (): Pick<Storage, 'getItem'> => (typeof localStorage === 'undefined' ? none : localStorage) // render phía máy chủ/test: không có storage

type Store = Pick<Storage, 'getItem'>
/** Giá trị người dùng đã chọn (null = chưa chọn tay). */
export const manualFx = (s: Store): Fx | null => { try { const v = s.getItem(KEY); return v === '0' || v === '1' || v === '2' ? (Number(v) as Fx) : null } catch { return null } }
/** Mặc định: lựa chọn tay nếu có; không thì mức 0 khi hệ điều hành bật prefers-reduced-motion, còn lại mức 2. */
export const initialFx = (s: Store, prefersReduced: boolean): Fx => manualFx(s) ?? (prefersReduced ? 0 : 2)

export interface Env { effectiveType?: string; saveData?: boolean; memGB?: number; can3d: boolean }
/** Lời khuyên chỉ dựa trên tín hiệu trong trình duyệt (không gửi gì đi): mạng <=3g hoặc tiết kiệm dữ liệu, RAM <=2 GB, hoặc 3D không dùng được. */
export const slowEnv = (e: Env) => !!e.saveData || ['slow-2g', '2g', '3g'].includes(e.effectiveType ?? '') || (e.memGB !== undefined && e.memGB <= 2) || !e.can3d
const readEnv = (): Env => {
  const n = navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean }; deviceMemory?: number }
  return { effectiveType: n.connection?.effectiveType, saveData: n.connection?.saveData, memGB: n.deviceMemory, can3d: canUse3D() }
}
const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

interface Ctx { fx: Fx; manual: boolean; setFx: (v: Fx) => void; reduced: boolean }
const Fallback: Ctx = { fx: 2, manual: false, setFx: () => undefined, reduced: false }
const FxContext = createContext<Ctx>(Fallback)
/** Ngoài FxProvider (test, trang mẫu): theo prefers-reduced-motion, không lưu. */
export const useFx = (): Ctx => {
  const c = useContext(FxContext)
  return c === Fallback && typeof window !== 'undefined' && prefersReduced() ? { ...Fallback, fx: 0, reduced: true } : c
}

export function FxProvider({ children }: { children: ReactNode }) {
  const [fx, set] = useState<Fx>(() => initialFx(local(), prefersReduced()))
  const [manual, setManual] = useState(() => manualFx(local()) !== null)
  useEffect(() => { document.documentElement.dataset.fx = String(fx) }, [fx]) // CSS/cảnh có thể đọc [data-fx] trên <html>
  const setFx = useCallback((v: Fx) => { set(v); setManual(true); try { localStorage.setItem(KEY, String(v)) } catch { /* chỉ giữ trong phiên */ } }, [])
  const value = useMemo(() => ({ fx, manual, setFx, reduced: fx === 0 }), [fx, manual, setFx])
  return <FxContext.Provider value={value}>{children}</FxContext.Provider>
}

/** Nút bật/tắt "Giảm hiệu ứng" (thanh trên). */
export function FxToggle() {
  const { fx, setFx } = useFx()
  return <Chip isSelected={fx === 0} onChange={(on) => setFx(on ? 0 : 2)}>Giảm hiệu ứng</Chip>
}

/** Thông báo nhỏ, KHÔNG chặn: chỉ hiện khi máy/mạng chậm, người dùng chưa chọn tay, chưa bấm "Để sau" trong phiên này. */
export function FxAdvice() {
  const { fx, manual, setFx } = useFx()
  const [later, setLater] = useState(() => { try { return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(LATER) === '1' } catch { return false } })
  const [slow, setSlow] = useState(false)
  useEffect(() => { setSlow(slowEnv(readEnv())) }, [])
  if (!slow || manual || later || fx === 0) return null
  return <span role="status" className="inline-flex items-center gap-1"> {/* chip nhỏ trong thanh trên, không chiếm hàng riêng */}
    <Button onPress={() => setFx(0)}><span className="min-[900px]:hidden">Máy chậm?</span><span className="hidden min-[900px]:inline">Máy chậm? Bật Giảm hiệu ứng</span></Button>
    <span className="hidden min-[900px]:inline"><Button variant="ghost" onPress={() => { setLater(true); try { sessionStorage.setItem(LATER, '1') } catch { /* bỏ qua */ } }}>Để sau</Button></span>
  </span>
}
