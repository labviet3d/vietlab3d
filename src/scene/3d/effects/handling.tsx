// 3D-1: dụng cụ thao tác theo thao tác của 2D (cùng planOf/handle): thìa + hạt bột chìm, kẹp gắp viên, chai rót, pipet nhỏ giọt, gợn sóng.
// Mọi vị trí là hàm tất định của progress (tua được); không dùng thời gian thực làm trạng thái.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, DoubleSide, Object3D } from 'three'
import type { Group, InstancedMesh, Mesh, MeshBasicMaterial } from 'three'
import type { Scene } from '../../../contract'
import { ADD_WIN, addOffset, effP, handle, planOf, travelled } from '../../plan'
import type { Plan } from '../../plan'
import { gasEnv } from '../../2d/motion'
import { vesselLabel } from '../../scene2d'
import { SPEC } from '../vessels'
import type { K3 } from '../vessels'
import { num, readable, str } from '../util'

/** Độ cao viên rắn khi thả: rơi nhanh dần trong không khí rồi chìm đều trong chất lỏng (công thức `travelled` dùng chung với 2D). */
export function lumpY(fall: number, ta: number, top: number, surf: number, rest: number) {
  return top - travelled(clamp(fall), top - rest, Math.max(0, surf - rest), ta)
}
const GRAINS = 36, DROPS = 2, STREAM = 16, GB = 8
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

export function Handling({ scene, i, kind, itemId, getState, getP, q }: { q: number; scene: Scene; i: number; kind: K3; itemId: string; getState: (i: number, p?: number) => Record<string, unknown>; getP: () => number }) {
  const { B, IN, R } = SPEC[kind]
  const plan: Plan | null = useMemo(() => planOf(scene, i, String(vesselLabel(scene, i)), itemId, kind, true), [scene, i, itemId, kind])
  const dummy = useMemo(() => new Object3D(), [])
  const col = useMemo(() => new Color(), [])
  const grains = useRef<InstancedMesh>(null), spoon = useRef<Group>(null), tongs = useRef<Group>(null), tongMat = useRef<MeshBasicMaterial>(null)
  const ring = useRef<Mesh>(null), ringMat = useRef<MeshBasicMaterial>(null), ring2 = useRef<Mesh>(null), ring2Mat = useRef<MeshBasicMaterial>(null)
  const gring = useRef<InstancedMesh>(null), gbub = useRef<InstancedMesh>(null), gtube = useRef<Group>(null)
  const bottle = useRef<Group>(null), stream = useRef<InstancedMesh>(null), pip = useRef<Group>(null), bulb = useRef<Mesh>(null), drops = useRef<InstancedMesh>(null)
  const rim = B + IN * (kind === 'tube' ? 1 : 0.985)

  useFrame(() => {
    if (!plan) return
    const p = getP(), off = addOffset(scene, i), s0 = getState(i, effP(plan, scene, i, p)), hand = handle(scene, plan, p, i, s0, undefined)
    const hasLq = Boolean(str(s0, 'lq')) && num(s0, 'lv') > 0.005
    const surf = B + (hasLq ? Math.max(0.001, Math.min(0.97, num(s0, 'lv')) * IN) : 0)
    const base = hand?.s ?? s0
    col.set(readable(str(base, 'sc') ?? '#888888', 0.6))
    // --- bột rắc: thìa nghiêng + hạt rơi, chìm chậm (nhỏ chậm hơn), lắc ngang, tan thì mờ/nhỏ dần
    const g = grains.current, spr = hand?.pw ? (hand.spr ?? 0) : 0
    if (g) {
      g.visible = spr > 0 && spr < 1
      if (g.visible) {
        const y0 = rim + 0.45, ys = hasLq ? surf : B + 0.05
        const NG = q === 0 ? 14 : GRAINS
        g.count = NG
        for (let k = 0; k < NG; k++) {
          const u = clamp((spr - rnd(k + 5) * 0.4) / 0.6), sz = rnd(k + 9), fa = 0.2
          const w = clamp(((u - fa) / (1 - fa)) * (0.7 + 0.5 * sz)), air = u < fa
          const y = air ? y0 + (ys - y0) * (u / fa) ** 1.5 : ys + (B + 0.03 + rnd(k + 14) * 0.05 - ys) * w
          const sway = air ? 0 : Math.sin(w * 15 + k * 1.7) * 0.06 * (1 - w * 0.6)
          dummy.position.set(clamp((rnd(k) - 0.5) * R * 1.1 + sway, -R * 0.85, R * 0.85), y, clamp((rnd(k + 3) - 0.5) * R * 0.9, -R * 0.8, R * 0.8))
          dummy.scale.setScalar((0.018 + 0.026 * sz) * (hand?.dis && !air ? 1 - 0.5 * w : 1) * (u <= 0 || (u >= 1 && !hasLq) ? 0 : 1))
          dummy.updateMatrix(); g.setMatrixAt(k, dummy.matrix)
        }
        g.instanceMatrix.needsUpdate = true; (g.material as MeshBasicMaterial).color.copy(col)
      }
    }
    if (spoon.current) {
      spoon.current.visible = spr > 0 && spr <= 0.9
      const tilt = clamp(spr / 0.15) * 0.7 * clamp((0.9 - spr) / 0.1)
      spoon.current.rotation.z = tilt; spoon.current.position.set(R * 0.45, rim + 0.5, 0)
    }
    // --- kẹp: giữ viên rơi cùng viên, thả ở mặt chất lỏng rồi rút lên
    const fall = hand && !hand.pw ? hand.fall ?? 0 : 1
    if (tongs.current && tongMat.current) {
      const lump = str(base, 'sk') === 'lump', f = fall, ta = hand?.ta ?? 0.45
      tongs.current.visible = Boolean(hand) && !hand?.pw && lump && f < 1 && f < ta + 0.3
      const lift = f < ta ? 0 : clamp((f - ta) / 0.25) * 0.8
      tongs.current.position.set(0, lumpY(f, ta, rim + 0.5, surf, B + 0.1) + 0.28 + lift, 0)
      tongMat.current.opacity = f < ta ? 1 : 1 - clamp((f - ta) / 0.3)
    }
    // --- gợn sóng tại mặt thoáng khi vật chạm (2 vòng, lan rộng, mờ dần)
    const rip = hand?.rip ?? 0
    for (const [m, mat, d] of [[ring.current, ringMat.current, 0], [ring2.current, ring2Mat.current, 0.22]] as const) {
      if (!m || !mat) continue
      const u = clamp(rip * 1.25 - d)
      m.visible = hasLq && rip > 0 && u > 0 && u < 1
      if (m.visible) { m.position.set(0, surf + 0.004, 0); m.scale.setScalar(R * (0.15 + 0.8 * u)); mat.opacity = (1 - u) * 0.8 }
    }
    // --- sục khí: ống chữ L cắm qua nút cao su, đầu ống ngập dưới mặt chất lỏng; bọt bay ra từ đầu ống theo bao 'gasEnv' (như 2D)
    if (gtube.current && gbub.current && plan.gas) {
      const env = gasEnv(p), tip = Math.max(B + 0.2, surf - 0.3)
      gtube.current.visible = true; gtube.current.position.set(0, 0, 0)
      gtube.current.children[0].scale.y = rim + 0.35 - tip; gtube.current.children[0].position.y = (rim + 0.35 + tip) / 2
      const n = Math.ceil(env * GB); gbub.current.count = n; if (gring.current) gring.current.count = n
      for (let k = 0; k < n; k++) {
        const f = (k / GB + p * 2.4) % 1
        dummy.position.set(Math.sin(k * 2.1 + f * 5) * 0.03, tip + f * Math.max(0.05, surf - tip - 0.02), 0)
        dummy.scale.setScalar((0.05 + 0.015 * (k % 3)) * 1.3); dummy.updateMatrix(); gbub.current.setMatrixAt(k, dummy.matrix); dummy.scale.multiplyScalar(1.4); dummy.updateMatrix(); gring.current?.setMatrixAt(k, dummy.matrix)
      }
      gbub.current.instanceMatrix.needsUpdate = true; if (gring.current) gring.current.instanceMatrix.needsUpdate = true
    }
    // --- rót: chai nghiêng quanh miệng + dòng chảy nét đứt (hạt chạy dọc cung), rút đi sau khi rót
    const pour = plan.pour ? p - off : -1, win = ADD_WIN
    if (bottle.current && stream.current) {
      const on = pour >= 0 && pour <= win + 0.1
      bottle.current.visible = on
      const tilt = clamp(Math.min(pour / 0.06, (win + 0.06 - pour) / 0.06)) * 1.1, up = 1 - tilt / 1.1
      bottle.current.position.set(R * 0.55 + 0.25 * up, rim + 0.18 + 0.2 * up, 0); bottle.current.rotation.z = tilt
      const flow = pour > 0.06 && pour < win
      stream.current.visible = flow
      if (flow) for (let k = 0; k < STREAM; k++) {
        const f = (k / STREAM + pour * 6) % 1, x0 = R * 0.55, x1 = R * 0.4, y = rim + 0.02 + (surf - rim - 0.02) * f
        dummy.position.set(x0 + (x1 - x0) * f, y, 0); dummy.scale.setScalar(0.018); dummy.updateMatrix(); stream.current.setMatrixAt(k, dummy.matrix)
      }
      if (flow) stream.current.instanceMatrix.needsUpdate = true
    }
    // --- pipet nhỏ giọt: quả bóp đỏ, hai giọt lệch pha rơi từ đầu pipet xuống mặt, gợn
    const dr = plan.drip ? p - off : -1, dwin = ADD_WIN
    if (pip.current && drops.current) {
      pip.current.visible = dr >= -0.01 && dr < dwin + 0.08 // pipet vào lượt của bình, rút đi sau khi nhỏ xong
      pip.current.position.set(0, rim + 0.48, 0); pip.current.scale.setScalar(1.5) // pipet to gấp 1,5; đầu pipet vẫn ở rim − 0,06
      if (bulb.current) bulb.current.scale.y = dr >= 0 && dr < dwin ? 1 - 0.14 * Math.abs(Math.sin(Math.min(4, (dr / dwin) * 4) * Math.PI)) : 1
      drops.current.visible = dr >= 0 && dr < dwin
      if (drops.current.visible) {
        const k = Math.min(4, (dr / dwin) * 4), f = k - Math.floor(k), tip = rim + 0.3 - 0.36
        for (let j = 0; j < DROPS; j++) {
          const ff = (f + j * 0.5) % 1, y = ff < 0.55 ? tip : tip - ((ff - 0.55) / 0.45) ** 2 * (tip - surf)
          dummy.position.set(0, y, 0); dummy.scale.set(0.03, 0.04, 0.03).multiplyScalar(ff < 0.55 ? 0.5 + ff : 1); dummy.updateMatrix(); drops.current.setMatrixAt(j, dummy.matrix)
        }
        drops.current.instanceMatrix.needsUpdate = true
      }
    }
  })
  if (!plan) return null
  return (
    <group>
      <instancedMesh ref={grains} args={[undefined, undefined, GRAINS]} visible={false} frustumCulled={false} renderOrder={4}>
        <sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#777" />
      </instancedMesh>
      <group ref={spoon} visible={false}>
        <mesh position={[0.28, 0.2, 0]} rotation={[0, 0, 0.75]}><cylinderGeometry args={[0.024, 0.024, 0.6, 6]} /><meshBasicMaterial color="#8794a0" /></mesh>
        <mesh scale={[1, 0.35, 0.8]}><sphereGeometry args={[0.13, 10, 8]} /><meshBasicMaterial color="#cfd6dd" /></mesh>
      </group>
      <group ref={tongs} visible={false}>
        {[-0.045, 0.045].map((x) => <mesh key={x} position={[x, 0.25, 0]} rotation={[0, 0, x > 0 ? -0.06 : 0.06]}><cylinderGeometry args={[0.02, 0.02, 0.6, 5]} /><meshBasicMaterial ref={x > 0 ? tongMat : undefined} color="#7b8794" transparent /></mesh>)}
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false} renderOrder={6}><ringGeometry args={[0.92, 1, 32]} /><meshBasicMaterial ref={ringMat} color="#ffffff" transparent depthWrite={false} side={DoubleSide} /></mesh>
      <mesh ref={ring2} rotation={[-Math.PI / 2, 0, 0]} visible={false} renderOrder={6}><ringGeometry args={[0.92, 1, 32]} /><meshBasicMaterial ref={ring2Mat} color="#ffffff" transparent depthWrite={false} side={DoubleSide} /></mesh>
      {plan.gas && (
        <group>
          <group ref={gtube}>
            <mesh><cylinderGeometry args={[0.045, 0.045, 1, 8]} /><meshStandardMaterial color="#9fb4c2" transparent opacity={0.85} /></mesh>
            <mesh position={[0.2, rim + 0.35, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.4, 8]} /><meshStandardMaterial color="#9fb4c2" transparent opacity={0.85} /></mesh>
            <mesh position={[0, rim - 0.02, 0]}><cylinderGeometry args={[R * 0.9, R * 0.75, 0.14, 16]} /><meshStandardMaterial color="#8b5e3c" /></mesh>
          </group>
          <instancedMesh ref={gring} args={[undefined, undefined, GB]} count={0} frustumCulled={false} renderOrder={4}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#24323d" side={BackSide} transparent opacity={0.8} depthWrite={false} /></instancedMesh>
          <instancedMesh ref={gbub} args={[undefined, undefined, GB]} count={0} frustumCulled={false} renderOrder={4}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9} /></instancedMesh>
        </group>
      )}
      <group ref={bottle} visible={false}>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.12, 0.12, 0.45, 14]} /><meshBasicMaterial color="#cfe3f0" transparent opacity={0.85} /></mesh>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.04, 0.04, 0.1, 10]} /><meshBasicMaterial color="#cfe3f0" /></mesh>
        <mesh position={[0, 0.3, 0.121]}><planeGeometry args={[0.16, 0.14]} /><meshBasicMaterial color="#ffffff" /></mesh>
      </group>
      <instancedMesh ref={stream} args={[undefined, undefined, STREAM]} visible={false} frustumCulled={false} renderOrder={4}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#8fb8e0" /></instancedMesh>
      <group ref={pip} visible={false}>
        <mesh position={[0, -0.15, 0]}><cylinderGeometry args={[0.028, 0.045, 0.4, 8]} /><meshBasicMaterial color="#dcebf3" transparent opacity={0.9} /></mesh>
        <mesh ref={bulb} position={[0, 0.12, 0]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#c65a45" /></mesh>
      </group>
      <instancedMesh ref={drops} args={[undefined, undefined, DROPS]} visible={false} frustumCulled={false} renderOrder={4}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#8fb8e0" /></instancedMesh>
    </group>
  )
}
