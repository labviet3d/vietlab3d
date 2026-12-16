import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, Object3D } from 'three'
import type { InstancedMesh, Mesh, MeshStandardMaterial } from 'three'
import type { Scene } from '../contract'
import { glassProfile } from './index'
import { stateAt, vesselCount } from './scene2d'

/** Khóa trạng thái và kiểu vật rắn mà bản 3D vẽ được; một cảnh chỉ được vào SCENES_3D khi MỌI khóa/kiểu của nó nằm trong đây (có test kiểm). */
export const KEYS_3D = new Set(['lq', 'lv', 'sk', 'sc', 'sa', 'sp', 'bb', 'bc', 'ta', 'tc', 'ck', 'cc', 'pc', 'pa'])
export const SOLIDS_3D = new Set(['lump', 'wire', 'powder'])
export const KINDS_3D = new Set(['tube'])
/** Cảnh được dựng 3D (mở rộng theo lô, xem reports/coder-2.md). Cảnh khác luôn dùng 2D. */
export const SCENES_3D = new Set([
  'DH10-005', 'DH10-012', // lô 1
  'DH12-015', 'DH10-006', 'DH10-014', 'DH11-019', 'DH12-014', // lô 2
  'DH11-007', 'DH10-016', 'DH11-011', 'DH10-002', 'DH12-020', // lô 3 (kết tủa)
])

const BOTTOM = 0.15, INNER = 2.47, R = 0.31, MAX_BUBBLES = 28
const str = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
const num = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)

function Tube({ scene, i, x, pRef }: { scene: Scene; i: number; x: number; pRef: { current: number } }) {
  const liquid = useRef<Mesh>(null), liquidMat = useRef<MeshStandardMaterial>(null)
  const solid = useRef<Mesh>(null), solidMat = useRef<MeshStandardMaterial>(null)
  const rod = useRef<Mesh>(null), rodMat = useRef<MeshStandardMaterial>(null)
  const coat = useRef<Mesh>(null), coatMat = useRef<MeshStandardMaterial>(null)
  const heap = useRef<Mesh>(null), heapMat = useRef<MeshStandardMaterial>(null)
  const precip = useRef<Mesh>(null), precipMat = useRef<MeshStandardMaterial>(null)
  const tint = useMemo(() => new Color(), [])
  const bubbles = useRef<InstancedMesh>(null), bubbleMat = useRef<MeshStandardMaterial>(null)
  const dummy = useMemo(() => new Object3D(), [])

  useFrame(({ clock }) => {
    const s = stateAt(scene, pRef.current, i), t = clock.elapsedTime
    const h = str(s, 'lq') ? Math.max(0.001, Math.min(0.85, num(s, 'lv') * 1.6) * INNER) : 0.001
    if (liquid.current) { liquid.current.scale.y = h; liquid.current.position.y = BOTTOM + h / 2; liquid.current.visible = h > 0.01 }
    const ta = Math.min(1, num(s, 'ta'))
    liquidMat.current?.color.set(str(s, 'lq') ?? '#ffffff').lerp(tint.set(str(s, 'tc') ?? '#cccccc'), ta * 0.8)
    if (liquidMat.current) liquidMat.current.opacity = 0.55 + 0.25 * ta
    const sk = str(s, 'sk'), sa = Math.min(1, num(s, 'sa')), sp = str(s, 'sp'), on = Boolean(sk) && sa > 0.02
    const col = str(s, 'sc') ?? '#888888'
    tint.set(col); const hsl = { h: 0, s: 0, l: 0 }; tint.getHSL(hsl)
    const solidCol = hsl.l > 0.85 ? tint.setHSL(hsl.h, Math.min(hsl.s, 0.25), 0.45).getStyle() : col // chất rắn trắng/nhạt: hạ độ sáng để thấy trên nền sáng
    const size = 0.1 + 0.26 * sa
    const lump = on && sk === 'lump', wire = on && sk === 'wire', powder = on && sk === 'powder'
    if (solid.current) {
      solid.current.visible = lump
      solid.current.scale.set(size, size * 0.6, size)
      solid.current.position.set(0, sp === 'float' ? BOTTOM + h - 0.05 : sp === 'hang' ? 1.0 : BOTTOM + size * 0.55, 0)
    }
    if (heap.current) { // bột: đống dẹt ở đáy
      heap.current.visible = powder
      heap.current.scale.set(0.08 + 0.22 * sa, 0.05 + 0.14 * sa, 0.08 + 0.22 * sa)
      heap.current.position.set(0, BOTTOM + 0.02, 0)
    }
    if (rod.current) { // dây/dải kim loại: treo từ miệng ống hoặc nằm giữa dung dịch
      rod.current.visible = wire
      const hang = sp !== 'mid'
      rod.current.scale.set(1, hang ? 1.95 : 0.7, 1)
      rod.current.position.set(hang ? 0 : 0.03, hang ? 1.55 : BOTTOM + h * 0.5, 0)
      rod.current.rotation.z = hang ? 0 : 0.35
    }
    const pa = Math.min(1, num(s, 'pa')) // kết tủa lắng ở đáy: pa = lượng, pc = màu
    if (precip.current) {
      const ph = 0.04 + 0.5 * pa
      precip.current.visible = pa > 0.02 && h > 0.05
      precip.current.scale.set(1, ph, 1); precip.current.position.set(0, BOTTOM + ph / 2, 0)
    }
    precipMat.current?.color.set(str(s, 'pc') ?? '#cccccc')
    const ck = Math.min(1, num(s, 'ck'))
    if (coat.current) { // lớp kim loại/ chất bám trên dây (ck = mức, cc = màu)
      coat.current.visible = wire && ck > 0.02 && sp !== 'mid'
      coat.current.scale.set(1 + 0.6 * ck, 0.75, 1 + 0.6 * ck)
      coat.current.position.set(0, 0.93, 0)
    }
    solidMat.current?.color.set(solidCol); rodMat.current?.color.set(solidCol); heapMat.current?.color.set(solidCol)
    coatMat.current?.color.set(str(s, 'cc') ?? '#b5651d')
    if (coatMat.current) coatMat.current.opacity = 0.35 + 0.65 * ck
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
        <meshStandardMaterial ref={liquidMat} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh ref={precip} visible={false}>
        <cylinderGeometry args={[0.27, 0.27, 1, 24]} />
        <meshStandardMaterial ref={precipMat} roughness={0.95} />
      </mesh>
      <mesh ref={rod} visible={false}>
        <cylinderGeometry args={[0.04, 0.04, 1, 10]} />
        <meshStandardMaterial ref={rodMat} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh ref={coat} visible={false}>
        <cylinderGeometry args={[0.06, 0.06, 1, 10]} />
        <meshStandardMaterial ref={coatMat} transparent roughness={0.6} />
      </mesh>
      <mesh ref={heap} visible={false}>
        <sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial ref={heapMat} roughness={0.9} />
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
    <Canvas style={{ width: '100%', height: 340 }} dpr={[1, 1.5]} camera={{ position: [0, 2.3, n > 1 ? 5 : 4.8], fov: 40 }}>
      <color attach="background" args={['#e2edf0']} />
      <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh position={[0, -0.17, 0]}><boxGeometry args={[5, 0.34, 3.6]} /><meshStandardMaterial color="#d3c2aa" roughness={0.72} /></mesh>
      {Array.from({ length: n }, (_, i) => <Tube key={i} scene={scene} i={i} x={(i - (n - 1) / 2) * 1.5} pRef={pRef} />)}
      <OrbitControls target={[0, 0.95, 0]} makeDefault minDistance={3.6} maxDistance={10} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  )
}
