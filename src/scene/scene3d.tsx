import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Object3D } from 'three'
import type { InstancedMesh, Mesh, MeshStandardMaterial } from 'three'
import type { Scene } from '../contract'
import { glassProfile } from './index'
import { stateAt, vesselCount } from './scene2d'

/** Cảnh được dựng 3D (giai đoạn 1: ống nghiệm; mở rộng dần). Cảnh khác luôn dùng 2D. */
export const SCENES_3D = new Set(['DH10-005', 'DH10-012'])

const BOTTOM = 0.15, INNER = 2.47, R = 0.31, MAX_BUBBLES = 28
const str = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
const num = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)

function Tube({ scene, i, x, pRef }: { scene: Scene; i: number; x: number; pRef: { current: number } }) {
  const liquid = useRef<Mesh>(null), liquidMat = useRef<MeshStandardMaterial>(null)
  const solid = useRef<Mesh>(null), solidMat = useRef<MeshStandardMaterial>(null)
  const bubbles = useRef<InstancedMesh>(null), bubbleMat = useRef<MeshStandardMaterial>(null)
  const dummy = useMemo(() => new Object3D(), [])

  useFrame(({ clock }) => {
    const s = stateAt(scene, pRef.current, i), t = clock.elapsedTime
    const h = str(s, 'lq') ? Math.max(0.001, Math.min(0.85, num(s, 'lv') * 1.6) * INNER) : 0.001
    if (liquid.current) { liquid.current.scale.y = h; liquid.current.position.y = BOTTOM + h / 2; liquid.current.visible = h > 0.01 }
    liquidMat.current?.color.set(str(s, 'lq') ?? '#ffffff')
    const sk = str(s, 'sk'), sa = num(s, 'sa')
    if (solid.current) {
      solid.current.visible = Boolean(sk) && sa > 0.02
      const size = 0.08 + 0.2 * sa, sp = str(s, 'sp')
      const wire = sk === 'wire'
      solid.current.scale.set(wire ? 0.03 : size, wire ? Math.max(0.5, size * 4) : size * 0.6, wire ? 0.03 : size)
      solid.current.position.set(wire ? 0.05 : 0, sp === 'hang' || sp === 'mid' ? BOTTOM + h * 0.5 : sp === 'float' ? BOTTOM + h - 0.05 : BOTTOM + size * 0.3, 0)
      solid.current.rotation.z = wire ? 0.12 : 0
    }
    solidMat.current?.color.set(str(s, 'sc') ?? '#888888')
    const bb = num(s, 'bb'), m = bubbles.current
    if (m) {
      m.count = Math.ceil(Math.min(1, bb) * MAX_BUBBLES)
      for (let k = 0; k < m.count; k++) {
        const rise = (k * 0.618 + t * (0.25 + bb * 0.6)) % 1, a = k * 2.4 + rise * 2, r = 0.04 + (k % 5) * 0.045
        dummy.position.set(Math.cos(a) * r, BOTTOM + 0.05 + rise * Math.max(0.05, h - 0.1), Math.sin(a) * r)
        dummy.scale.setScalar(0.018 + (k % 4) * 0.004)
        dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix)
      }
      if (m.count > 0) m.instanceMatrix.needsUpdate = true
    }
    bubbleMat.current?.color.set(str(s, 'bc') ?? '#ffffff')
  })

  return (
    <group position={[x, 0, 0]}>
      <mesh renderOrder={3}>
        <latheGeometry args={[glassProfile, 32]} />
        <meshPhysicalMaterial color="#93b4c4" roughness={0.13} clearcoat={0.65} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {/* shortcut: dung dịch là hình trụ (đáy ống không tròn), nâng cấp khi cần đúng đáy */}
      <mesh ref={liquid} renderOrder={2}>
        <cylinderGeometry args={[R, R, 1, 32]} />
        <meshStandardMaterial ref={liquidMat} transparent opacity={0.8} depthWrite={false} />
      </mesh>
      <mesh ref={solid} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial ref={solidMat} metalness={0.38} roughness={0.37} />
      </mesh>
      <instancedMesh ref={bubbles} args={[undefined, undefined, MAX_BUBBLES]} count={0} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial ref={bubbleMat} transparent opacity={0.85} roughness={0.24} />
      </instancedMesh>
    </group>
  )
}

/** Cảnh 3D của một thí nghiệm; `pRef.current` là tiến trình p (cùng thanh thời gian với cảnh 2D). */
export function Scene3D({ scene, pRef }: { scene: Scene; pRef: { current: number } }) {
  const n = vesselCount(scene)
  return (
    <Canvas style={{ width: '100%', height: 340 }} dpr={[1, 1.5]} camera={{ position: [0, 1.5, n > 1 ? 5.2 : 5], fov: 40 }}>
      <color attach="background" args={['#e2edf0']} />
      <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh position={[0, -0.17, 0]}><boxGeometry args={[5, 0.34, 3.6]} /><meshStandardMaterial color="#d3c2aa" roughness={0.72} /></mesh>
      {Array.from({ length: n }, (_, i) => <Tube key={i} scene={scene} i={i} x={(i - (n - 1) / 2) * 1.5} pRef={pRef} />)}
      <OrbitControls target={[0, 1.05, 0]} makeDefault minDistance={3.6} maxDistance={10} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  )
}
