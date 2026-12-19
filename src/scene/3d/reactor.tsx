import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Object3D } from 'three'
import { BackSide, Color } from 'three'
import type { InstancedMesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { Tag } from './effects/tag'
import { num, str } from './util'

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x) } // tất định, cùng công thức với 2D

type S = Record<string, unknown>
const W = 3.0, Y0 = 0.25, H = 1.7

/** Sơ đồ bình phản ứng công nghiệp (3D-8c, chỉ để XEM): hộp kính, ống vào/ra, hạt 3 màu (d1/d2/d3 = lượng tương đối theo dữ liệu, tối đa 16 hạt mỗi loại), vùng nóng (ht/gl) mờ. Không có số lượng, tỉ lệ hay thao tác: chỉ minh họa định tính. */
export function Reactor3D({ colors, getState, frozen }: { colors: string[]; getState: (i: number) => S; frozen: boolean }) {
  const dummy = useMemo(() => new Object3D(), [])
  const refs = [useRef<InstancedMesh>(null), useRef<InstancedMesh>(null), useRef<InstancedMesh>(null)]
  const outl = [useRef<InstancedMesh>(null), useRef<InstancedMesh>(null), useRef<InstancedMesh>(null)] // viền mực mảnh quanh hạt (vỏ mặt sau phóng to)
  const ore = useRef<InstancedMesh>(null), oreMat = useRef<MeshStandardMaterial>(null) // quặng/chất rắn ở đáy (sk lump, sa)
  const heat = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const s = getState(0), t = frozen ? 0 : clock.elapsedTime
    refs.forEach((r, j) => {
      const m = r.current; if (!m) return
      const c = Math.round(Math.min(1, num(s, `d${j + 1}`)) * 16); m.count = c; m.visible = c > 0
      for (let i = 0; i < c; i++) {
        dummy.position.set(-W / 2 + 0.2 + rnd(i * 3 + j) * (W - 0.4) + Math.sin(t * 1.3 + i) * 0.04, Y0 + 0.2 + rnd(i * 7 + j * 5) * (H - 0.4) + Math.cos(t * 1.1 + i * 2) * 0.04, (rnd(i * 11 + j) - 0.5) * 0.5)
        dummy.scale.setScalar(j === 2 ? 0.115 : 0.095); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix)
      }
      m.instanceMatrix.needsUpdate = true
      const o = outl[j].current; if (o) { o.count = c; o.visible = c > 0; o.instanceMatrix.array.set(m.instanceMatrix.array.subarray(0, c * 16)); for (let i = 0; i < c; i++) { m.getMatrixAt(i, dummy.matrix); dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale); dummy.scale.multiplyScalar(1.22); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix) } o.instanceMatrix.needsUpdate = true }
    })
    const k = str(s, 'sk') === 'lump' ? Math.round(Math.min(1, num(s, 'sa')) * 12) : 0
    if (ore.current) { ore.current.count = k; ore.current.visible = k > 0; for (let i = 0; i < k; i++) { dummy.position.set(-W / 2 + 0.25 + rnd(i * 5 + 1) * (W - 0.5), Y0 + 0.1 + rnd(i * 3 + 2) * 0.12, (rnd(i + 9) - 0.5) * 0.4); dummy.rotation.set(rnd(i), rnd(i + 3), 0); dummy.scale.setScalar(0.13 + 0.05 * rnd(i + 5)); dummy.updateMatrix(); ore.current.setMatrixAt(i, dummy.matrix) } dummy.rotation.set(0, 0, 0); ore.current.instanceMatrix.needsUpdate = true; oreMat.current?.color.set(new Color(str(s, 'sc') ?? '#8a3b1d')) }
    if (heat.current) heat.current.opacity = 0.22 * Math.min(1, num(s, 'ht')) + 0.25 * Math.min(1, num(s, 'gl'))
  })
  const pipe = <meshStandardMaterial color="#6d7680" metalness={0.5} roughness={0.45} />
  return (
    <group>
      <mesh position={[0, Y0 + H / 2, 0]}><boxGeometry args={[W, H, 0.7]} /><meshStandardMaterial color="#dfeaf2" transparent opacity={0.22} roughness={0.15} depthWrite={false} /></mesh>
      <mesh position={[0, Y0 + H / 2, 0]} renderOrder={4}><boxGeometry args={[W - 0.02, H - 0.02, 0.68]} /><meshBasicMaterial ref={heat} color="#ff7a2f" transparent opacity={0} depthWrite={false} /></mesh>
      <mesh position={[0, Y0 + H + 0.03, 0]}><boxGeometry args={[W + 0.1, 0.06, 0.78]} />{pipe}</mesh>
      <mesh position={[0, Y0 - 0.03, 0]}><boxGeometry args={[W + 0.1, 0.06, 0.78]} />{pipe}</mesh>
      <mesh position={[-W / 2 - 0.3, Y0 + H * 0.75, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.6, 14]} />{pipe}</mesh>
      <mesh position={[W / 2 + 0.3, Y0 + H * 0.25, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.6, 14]} />{pipe}</mesh>
      <Tag text="vào" position={[-W / 2 - 0.55, Y0 + H * 0.75 + 0.3, 0.3]} h={0.32} />
      <Tag text="ra" position={[W / 2 + 0.55, Y0 + H * 0.25 + 0.3, 0.3]} h={0.32} />
      <instancedMesh ref={ore} args={[undefined, undefined, 12]} count={0} frustumCulled={false} renderOrder={5}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial ref={oreMat} color="#8a3b1d" roughness={0.8} flatShading /></instancedMesh>
      {[0, 1, 2].map((j) => <instancedMesh key={`o${j}`} ref={outl[j]} args={[undefined, undefined, 16]} count={0} frustumCulled={false} renderOrder={5}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#11161b" side={BackSide} /></instancedMesh>)}
      {[0, 1, 2].map((j) => <instancedMesh key={j} ref={refs[j]} args={[undefined, undefined, 16]} count={0} frustumCulled={false} renderOrder={6}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={colors[j] ?? '#888888'} roughness={0.35} /></instancedMesh>)}
    </group>
  )
}
