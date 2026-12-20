import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Object3D } from 'three'
import type { InstancedMesh, MeshBasicMaterial } from 'three'
import { num, readable, str } from '../util'

type S = Record<string, unknown>
const N = 18

/** Cột khí/khói (3D-10, nhóm B, chỉ để xem): hạt mờ lớn bốc lên khỏi miệng bình, màu đúng dữ liệu (smc, gc), nghiêng về phía sau khi có tủ hút (bị hút lên). Cường độ = max(sm, gz) hoặc 0,5·ga khi có tủ hút. Khí không màu: vệt xám nhạt. Tất định theo thời gian; 'Giảm hiệu ứng' = khung tĩnh. */
export function Plume({ x, mouth, rise, hood, getState, frozen }: { x: number; mouth: number; rise: number; hood: boolean; getState: () => S; frozen: boolean }) {
  const dummy = useMemo(() => new Object3D(), [])
  const ref = useRef<InstancedMesh>(null), mat = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const m = ref.current; if (!m) return
    const s = getState(), t = frozen ? 0.4 : clock.elapsedTime
    const sm = Math.min(1, num(s, 'sm')), gz = Math.min(1, num(s, 'gz')), ga = Math.min(1, num(s, 'ga'))
    const P = Math.max(sm, gz, hood ? 0.5 * ga : 0), col = sm > 0 ? str(s, 'smc') : str(s, 'gc')
    m.count = P > 0.03 ? Math.max(6, Math.ceil(P * N)) : 0; m.visible = m.count > 0
    for (let k = 0; k < m.count; k++) {
      const f = (k * 0.382 + t * 0.12) % 1, a = k * 2.4
      dummy.position.set(x + Math.cos(a) * 0.12 * f + Math.sin(t * 0.8 + k) * 0.07 * f, mouth + f * rise, (hood ? -0.55 * f : 0) + Math.sin(a) * 0.1 * f)
      dummy.scale.setScalar(0.1 + f * 0.26); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix)
    }
    if (m.count > 0) m.instanceMatrix.needsUpdate = true
    if (mat.current) { mat.current.color.set(col ? readable(col, 0.62) : '#9aa6b0'); mat.current.opacity = (col ? 0.5 : 0.32) + 0.25 * P }
  })
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} count={0} frustumCulled={false} renderOrder={6}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial ref={mat} transparent opacity={0.3} depthWrite={false} /></instancedMesh>
}
