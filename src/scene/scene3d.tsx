import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, Object3D, Vector2 } from 'three'
import type { Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import type { Scene } from '../contract'
import { glassProfile } from './index'
import { stateAt, vesselCount, vesselKind } from './scene2d'

/** Khóa trạng thái và kiểu vật rắn mà bản 3D vẽ được; một cảnh chỉ được vào SCENES_3D khi MỌI khóa/kiểu của nó nằm trong đây (có test kiểm). */
export const KEYS_3D = new Set(['lq', 'lv', 'sk', 'sc', 'sa', 'sp', 'bb', 'bc', 'ta', 'tc', 'ck', 'cc', 'pc', 'pa', 'lamp', 'ht', 'st', 'gz', 'l2', 'l2v', 'gl', 'glc'])
export const SOLIDS_3D = new Set(['lump', 'wire', 'powder'])
export const KINDS_3D = new Set(['tube', 'beaker'])
export { SCENES_3D } from './scene3d-list'

const MAX_BUBBLES = 28
const MAX_PUFFS = 14
const beakerProfile = [[0, 0.06], [0.45, 0.07], [0.54, 0.14], [0.56, 0.24], [0.56, 1.5], [0.61, 1.56], [0.52, 1.56], [0.5, 1.5], [0.5, 0.26], [0.43, 0.17], [0, 0.13]].map(([r, y]) => new Vector2(r, y))
/** Hình học từng kiểu bình: đáy trong, chiều cao trong, bán kính trong, bán kính khối kết tủa. */
const SPEC = {
  tube: { profile: glassProfile, B: 0.15, IN: 2.47, R: 0.31, PR: 0.27 },
  beaker: { profile: beakerProfile, B: 0.15, IN: 1.35, R: 0.5, PR: 0.46 },
}
const str = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined)
const num = (s: Record<string, unknown>, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0)

function Tube({ scene, i, x, pRef, kind }: { scene: Scene; i: number; x: number; pRef: { current: number }; kind: 'tube' | 'beaker' }) {
  const { B: BOTTOM, IN: INNER, R, PR, profile } = SPEC[kind]
  const lift = useRef<Group>(null), flame = useRef<Group>(null), flameMat = useRef<MeshBasicMaterial>(null), glow = useRef<Mesh>(null), glowMat = useRef<MeshBasicMaterial>(null)
  const rise = useRef(0)
  const hasLamp = useMemo(() => scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object))), [scene])
  const liquid = useRef<Mesh>(null), liquidMat = useRef<MeshStandardMaterial>(null)
  const solid = useRef<Mesh>(null), solidMat = useRef<MeshStandardMaterial>(null)
  const rod = useRef<Mesh>(null), rodMat = useRef<MeshStandardMaterial>(null)
  const coat = useRef<Mesh>(null), coatMat = useRef<MeshStandardMaterial>(null)
  const heap = useRef<Mesh>(null), heapMat = useRef<MeshStandardMaterial>(null)
  const precip = useRef<Mesh>(null), precipMat = useRef<MeshStandardMaterial>(null)
  const layer = useRef<Mesh>(null), layerMat = useRef<MeshStandardMaterial>(null)
  const glow2 = useRef<Mesh>(null), glow2Mat = useRef<MeshBasicMaterial>(null)
  const puffs = useRef<InstancedMesh>(null), puffMat = useRef<MeshBasicMaterial>(null)
  const tint = useMemo(() => new Color(), [])
  const bubbles = useRef<InstancedMesh>(null), bubbleMat = useRef<MeshStandardMaterial>(null)
  const dummy = useMemo(() => new Object3D(), [])

  useFrame(({ clock }, delta) => {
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
      solid.current.position.set(sp === 'float' ? Math.sin(t * (num(s, 'bb') > 0.3 ? 2.2 : 0.6)) * (num(s, 'bb') > 0.3 ? 0.28 : 0.03) : 0, sp === 'float' ? BOTTOM + h - 0.05 : sp === 'hang' ? 1.0 : BOTTOM + size * 0.55, 0)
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
    const l2 = str(s, 'l2'), l2h = l2 ? Math.min(0.85, num(s, 'l2v') * 1.6) * INNER : 0 // lớp lỏng thứ hai nổi phía trên (dầu/mỡ/xà phòng)
    if (layer.current) { layer.current.visible = l2h > 0.01; layer.current.scale.y = Math.max(0.001, l2h); layer.current.position.y = BOTTOM + h + l2h / 2 }
    layerMat.current?.color.set(l2 ?? '#f1e6a8')
    const gl = Math.min(1, num(s, 'gl')) // quầng sáng/nóng quanh chất rắn (nung): glc = màu
    if (glow2.current && glow2Mat.current) {
      glow2.current.visible = gl > 0.02 && on
      glow2.current.position.set(0, BOTTOM + 0.12, 0); glow2.current.scale.setScalar(0.22 + 0.2 * gl)
      glow2Mat.current.color.set(str(s, 'glc') ?? '#ff6a1a'); glow2Mat.current.opacity = 0.55 * gl
    }
    const st = Math.min(1, num(s, 'st')), gz = Math.min(1, num(s, 'gz')), pf = Math.max(st, gz), pm = puffs.current // hơi nước (st, trắng) hoặc khí (gz, xám xanh) bay lên khỏi miệng
    if (pm) {
      pm.count = pf > 0.02 ? Math.ceil(pf * MAX_PUFFS) : 0
      for (let k = 0; k < pm.count; k++) {
        const f = (k * 0.382 + t * 0.18) % 1, a = k * 2.4
        dummy.position.set(Math.cos(a) * R * 0.5 * f, BOTTOM + INNER * (kind === 'tube' ? 0.92 : 0.9) + f * (kind === 'tube' ? 0.4 : 0.9), Math.sin(a) * R * 0.5 * f)
        dummy.scale.setScalar(0.07 + f * 0.1); dummy.updateMatrix(); pm.setMatrixAt(k, dummy.matrix)
      }
      if (pm.count > 0) pm.instanceMatrix.needsUpdate = true
      if (puffMat.current) { puffMat.current.color.set(st >= gz ? '#ffffff' : '#8a9aa8'); puffMat.current.opacity = 0.18 + 0.3 * pf }
    }
    const lamp = Math.min(1, num(s, 'lamp')), ht = Math.min(1, num(s, 'ht'))
    rise.current += ((kind === 'tube' ? lamp * 0.4 : 0) - rise.current) * (1 - Math.exp(-6 * delta)) // ống nghiệm nâng lên khi hơ lửa
    if (lift.current) lift.current.position.y = rise.current
    if (flame.current && flameMat.current) {
      const f = 1 + Math.sin(t * 22) * 0.07
      flame.current.visible = lamp > 0.02
      flame.current.scale.set(0.7 + 0.3 * lamp, (0.3 + 0.7 * lamp) * f, 0.7 + 0.3 * lamp)
      flameMat.current.opacity = (0.5 + 0.4 * lamp) * f
    }
    if (glow.current && glowMat.current) { // nhiệt tỏa ra (ht): quầng ấm mờ quanh vật rắn/miệng bình
      glow.current.visible = ht > 0.02
      glow.current.position.set(0, BOTTOM + h + 0.12, 0); glow.current.scale.set(R * 1.1, 0.22 + 0.2 * ht, R * 1.1)
      glowMat.current.opacity = 0.05 + 0.18 * ht
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <group ref={flame} position={[0, 0.3, 0]} visible={false}>
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.1, 0.6, 12]} />
          <meshBasicMaterial ref={flameMat} color="#ff9d2e" transparent opacity={0.8} depthWrite={false} />
        </mesh>
      </group>
      {hasLamp && kind === 'tube' && (
        <group>
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.19, 0.19, 0.2, 20]} /><meshStandardMaterial color="#c4dce1" /></mesh>
          <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.04, 0.05, 0.08, 10]} /><meshStandardMaterial color="#67635a" metalness={0.3} /></mesh>
        </group>
      )}
      <group ref={lift}>
      <mesh renderOrder={3}>
        <latheGeometry args={[profile, 32]} />
        <meshPhysicalMaterial color="#93b4c4" roughness={0.13} clearcoat={0.65} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {/* shortcut: dung dịch là hình trụ (đáy ống không tròn), nâng cấp khi cần đúng đáy */}
      <mesh ref={liquid} renderOrder={2}>
        <cylinderGeometry args={[R, R, 1, 32]} />
        <meshStandardMaterial ref={liquidMat} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh ref={precip} visible={false}>
        <cylinderGeometry args={[PR, PR, 1, 24]} />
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
      <mesh ref={glow} visible={false} renderOrder={5}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial ref={glowMat} color="#ffb066" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={layer} visible={false} renderOrder={2}>
        <cylinderGeometry args={[R, R, 1, 32]} />
        <meshStandardMaterial ref={layerMat} transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <mesh ref={glow2} visible={false} renderOrder={5}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial ref={glow2Mat} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <instancedMesh ref={puffs} args={[undefined, undefined, MAX_PUFFS]} count={0} frustumCulled={false} renderOrder={5}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial ref={puffMat} transparent opacity={0.3} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={bubbles} args={[undefined, undefined, MAX_BUBBLES]} count={0} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial ref={bubbleMat} transparent opacity={0.85} roughness={0.24} />
      </instancedMesh>
      </group>
    </group>
  )
}

/** Cảnh 3D của một thí nghiệm; `pRef.current` là tiến trình p (cùng thanh thời gian với cảnh 2D). */
export function Scene3D({ scene, pRef }: { scene: Scene; pRef: { current: number } }) {
  const n = vesselCount(scene)
  const hasLamp = scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object)))
  return (
    <Canvas style={{ width: '100%', height: 340 }} dpr={[1, 1.5]} camera={{ position: [0, hasLamp ? 2.6 : 2.3, n > 1 ? 5 : hasLamp ? 6.6 : 5.2], fov: 40 }}>
      <color attach="background" args={['#e2edf0']} />
      <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh position={[0, -0.17, 0]}><boxGeometry args={[5, 0.34, 3.6]} /><meshStandardMaterial color="#d3c2aa" roughness={0.72} /></mesh>
      {Array.from({ length: n }, (_, i) => <Tube key={i} scene={scene} i={i} x={(i - (n - 1) / 2) * 1.5} pRef={pRef} kind={vesselKind(scene, i) === 'beaker' ? 'beaker' : 'tube'} />)}
      <OrbitControls target={[0, hasLamp ? 1.35 : 0.95, 0]} makeDefault minDistance={3.6} maxDistance={10} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  )
}
