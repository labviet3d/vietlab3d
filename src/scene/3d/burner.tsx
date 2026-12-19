import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { LatheGeometry, Vector2 } from 'three'
import type { Group, MeshBasicMaterial } from 'three'
import { num, str } from './util'

const FLAME = new LatheGeometry([[0, 0], [0.06, 0.04], [0.09, 0.16], [0.07, 0.3], [0.035, 0.46], [0, 0.58]].map(([r, y]) => new Vector2(r, y)), 14)
const TOP = 1.2 // miệng ống đèn

/** Đèn Bunsen/đèn khí (3D-8): đế, ống, vòng gió, lửa nón: lõi xanh + vỏ màu `flc` theo dữ liệu (fl = độ lớn lửa). Chỉ đọc fl/flc từ dữ liệu; lửa không vượt 1,3 đơn vị trên miệng ống. */
export function Burner3D({ x, getState, i, frozen }: { x: number; getState: (i: number) => Record<string, unknown>; i: number; frozen: boolean }) {
  const fl = useRef<Group>(null), outer = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const s = getState(i), f = Math.min(1, num(s, 'fl')), t = frozen ? 0 : clock.elapsedTime
    if (!fl.current) return
    fl.current.visible = f > 0.02
    const flick = 1 + Math.sin(t * 24) * 0.05
    fl.current.scale.set(2.2 * (0.7 + 0.3 * f), ((0.45 + 0.85 * f) / 0.58) * flick, 2.2 * (0.7 + 0.3 * f))
    outer.current?.color.set(str(s, 'flc') ?? '#4aa3ff')
  })
  const metal = <meshStandardMaterial color="#6d7680" metalness={0.5} roughness={0.45} />
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.5, 0.58, 0.12, 28]} />{metal}</mesh>
      <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.13, 0.13, 1.1, 18]} />{metal}</mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.17, 0.17, 0.16, 18]} /><meshStandardMaterial color="#3d444c" metalness={0.4} roughness={0.5} /></mesh>
      <mesh position={[0, 0.5, 0.17]}><sphereGeometry args={[0.05, 10, 8]} /><meshBasicMaterial color="#11161b" /></mesh>
      <mesh position={[0, TOP, 0]}><cylinderGeometry args={[0.16, 0.13, 0.06, 18]} />{metal}</mesh>
      <group ref={fl} position={[0, TOP + 0.03, 0]} visible={false}>
        <mesh geometry={FLAME} renderOrder={7}><meshBasicMaterial ref={outer} color="#4aa3ff" transparent opacity={0.6} depthWrite={false} depthTest={false} /></mesh>
        <mesh geometry={FLAME} scale={[0.62, 0.7, 0.62]} renderOrder={8}><meshBasicMaterial color="#cfe6ff" transparent opacity={0.85} depthWrite={false} depthTest={false} /></mesh>
        <mesh geometry={FLAME} scale={[0.32, 0.3, 0.32]} renderOrder={9}><meshBasicMaterial color="#2f6fe0" transparent opacity={0.95} depthWrite={false} depthTest={false} /></mesh>
      </group>
    </group>
  )
}
