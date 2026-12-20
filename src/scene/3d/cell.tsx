import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CatmullRomCurve3, Object3D, Quaternion, Vector3 } from 'three'
import type { InstancedMesh, Mesh } from 'three'
import { Tag } from './effects/tag'
import { num, str } from './util'
import { SPEC } from './vessels'

type S = Record<string, unknown>
const B = SPEC.beaker.B, IN = SPEC.beaker.IN
const UP = new Vector3(0, 1, 0)

function Wire({ pts, r = 0.022, color = '#33404a' }: { pts: Vector3[]; r?: number; color?: string }) { // dây: chuỗi trụ nhỏ nối các điểm
  return <>{pts.slice(1).map((b, k) => {
    const a = pts[k], mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b), q = new Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize())
    return <mesh key={k} position={mid} quaternion={q}><cylinderGeometry args={[r, r, len, 8]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
  })}</>
}
const along = (pts: Vector3[], f: number, out: Vector3) => { // điểm ở tỉ lệ f dọc đường gấp khúc
  const L = pts.slice(1).map((b, k) => b.distanceTo(pts[k])), tot = L.reduce((x, y) => x + y, 0); let d = f * tot
  for (let k = 0; k < L.length; k++) { if (d <= L[k]) return out.copy(pts[k]).lerp(pts[k + 1], d / L[k]); d -= L[k] }
  return out.copy(pts[pts.length - 1])
}

/** Pin điện hóa / điện phân / thử độ dẫn điện (3D-8): điện cực + dây + nguồn hoặc vôn kế hoặc bóng đèn, electron chạy theo dây, bọt ở điện cực, lớp kim loại bám cực âm, cầu muối. Quy ước như 2D: cực trái (−), phải (+); electron chạy dây từ (+) sang (−) ra ngoài mạch? — như 2D chỉ vẽ electron chạy dọc dây (hướng ghi cho giáo viên duyệt). Mọi giá trị lấy từ dữ liệu (e, b1/b2, ck/cc, ac, mb, vo, bu, sa). */
export function CellRig({ scene, xs, getState, frozen }: { scene: { pin?: boolean; ph: unknown[] }; xs: number[]; getState: (i: number) => S; frozen: boolean }) {
  const pin = Boolean(scene.pin), conduct = !pin && JSON.stringify(scene.ph).includes('"el"'), n = xs.length
  const dummy = useMemo(() => new Object3D(), [])
  const el = useRef<InstancedMesh>(null), bub = useRef<InstancedMesh>(null), ring = useRef<InstancedMesh>(null)
  const coat = useRef<Mesh[]>([]), plate = useRef<Mesh[]>([]), bulb = useRef<Mesh[]>([])
  const xm = pin ? (xs[0] + xs[n - 1]) / 2 : xs[0]
  // đường dây (mỗi dây: các điểm), dùng cho cả vẽ và electron
  const wires = useMemo(() => {
    const V = (x: number, y: number) => new Vector3(x, y, 0), w: Vector3[][] = []
    if (pin) { w.push([V(xs[0], 1.8), V(xs[0], 2.12), V(xm - 0.4, 2.12)], [V(xs[n - 1], 1.8), V(xs[n - 1], 2.12), V(xm + 0.4, 2.12)]) }
    else if (conduct) xs.forEach((x) => w.push([V(x - 0.2, 1.8), V(x - 0.2, 2.05), V(x - 0.1, 2.25)], [V(x + 0.2, 1.8), V(x + 0.2, 2.05), V(x + 0.1, 2.25)]))
    else w.push([V(xs[0] - 0.2, 1.8), V(xs[0] - 0.2, 2.35), V(xs[0] - 0.4, 2.35)], [V(xs[0] + 0.2, 1.8), V(xs[0] + 0.2, 2.35), V(xs[0] + 0.4, 2.35)])
    return w
  }, [pin, conduct, xs, n, xm])
  const bridge = useMemo(() => (pin ? new CatmullRomCurve3([new Vector3(xs[0] + 0.3, 0.9, 0.1), new Vector3(xs[0] + 0.3, 1.75, 0.1), new Vector3(xm, 1.95, 0.1), new Vector3(xs[n - 1] - 0.3, 1.75, 0.1), new Vector3(xs[n - 1] - 0.3, 0.9, 0.1)]) : null), [pin, xs, n, xm])
  const elecs = useMemo(() => (pin ? [{ x: xs[0], i: 0, side: 0 }, { x: xs[n - 1], i: n - 1, side: 0 }] : xs.flatMap((x, i) => [{ x: x - 0.2, i, side: -1 }, { x: x + 0.2, i, side: 1 }])), [pin, xs, n])

  useFrame(({ clock }) => {
    const t = frozen ? 0 : clock.elapsedTime, s0 = getState(0)
    const e = pin ? num(s0, 'vo') > 0.1 || num(getState(1), 'vo') > 0.1 : conduct ? Math.max(...xs.map((_, i) => num(getState(i), 'bu'))) > 0.05 : num(s0, 'e') > 0.1
    elecs.forEach((E, k) => {
      const s = getState(E.i), p = plate.current[k], cm = coat.current[k]
      if (p) { const sa = num(s, 'sa'); p.scale.set(1, pin && str(s, 'sk') === 'plate' ? 0.55 + 0.45 * Math.min(1, sa / 0.7) : 1, 1) } // đĩa Zn mòn dần theo sa
      if (cm) { const ck = Math.min(1, num(s, 'ck')); cm.visible = ck > 0.02 && (pin || E.side <= 0); cm.scale.set(1 + 0.9 * ck, 1, 1 + 0.5 * ck) }
    })
    if (el.current) {
      el.current.visible = e; const per = 4, m = wires.length * per; el.current.count = e ? m : 0
      for (let w = 0; w < wires.length; w++) for (let k = 0; k < per; k++) { along(wires[w], (k / per + t * 0.3 + w * 0.13) % 1, dummy.position); dummy.scale.setScalar(0.05); dummy.updateMatrix(); el.current.setMatrixAt(w * per + k, dummy.matrix) }
      el.current.instanceMatrix.needsUpdate = true
    }
    if (bub.current && ring.current) { // bọt khí ở điện cực: b1 cực (+) phải, b2 cực (−) trái
      let c = 0; const MAX = 40
      if (!pin && !conduct && num(s0, 'e') > 0.1) for (const [x, amt] of [[xs[0] + 0.2, num(s0, 'b1')], [xs[0] - 0.2, num(s0, 'b2')]] as [number, number][]) {
        const top = B + Math.min(0.97, num(s0, 'lv') || 0.5) * IN, k0 = Math.round(Math.min(1, amt) * 10)
        for (let k = 0; k < k0 && c < MAX; k++, c++) { const f = (k * 0.618 + t * 0.35) % 1; dummy.position.set(x + Math.sin(k * 2.3) * 0.08, B + 0.2 + f * Math.max(0.1, top - B - 0.25), Math.cos(k * 1.7) * 0.1); dummy.scale.setScalar(0.075); dummy.updateMatrix(); bub.current.setMatrixAt(c, dummy.matrix); dummy.scale.setScalar(0.105); dummy.updateMatrix(); ring.current.setMatrixAt(c, dummy.matrix) }
      }
      bub.current.count = ring.current.count = c; bub.current.instanceMatrix.needsUpdate = ring.current.instanceMatrix.needsUpdate = true
      bub.current.visible = ring.current.visible = c > 0
    }
    xs.forEach((_, i) => { const b = bulb.current[i]; if (b) { const v = Math.min(1, num(getState(i), 'bu')); const m = b.material as unknown as { emissiveIntensity: number; opacity: number }; m.emissiveIntensity = 0.1 + 2.2 * v; m.opacity = 0.55 + 0.4 * v } })
  })
  const s0 = getState(0), s1 = getState(n - 1)
  const acColor = str(s0, 'ac') ?? '#aeb6bf'
  return (
    <group>
      {wires.map((w, k) => <Wire key={k} pts={w} />)}
      {elecs.map((E, k) => {
        const s = getState(E.i), col = pin ? (str(s, 'sc') ?? '#aeb6bf') : E.side > 0 ? acColor : '#aeb6bf'
        return (
          <group key={k} position={[E.x, 0, 0]}>
            <mesh ref={(m) => { if (m) plate.current[k] = m }} position={[0, 1.0, 0]}><boxGeometry args={[0.08, 1.6, 0.34]} /><meshStandardMaterial color={col} metalness={0.5} roughness={0.4} /></mesh>
            <mesh ref={(m) => { if (m) coat.current[k] = m }} position={[0, 0.62, 0]} visible={false}><boxGeometry args={[0.1, 0.8, 0.36]} /><meshStandardMaterial color={str(s, 'cc') ?? '#b5651d'} metalness={0.4} roughness={0.5} /></mesh>
          </group>
        )
      })}
      {!conduct && <mesh position={[xm, pin ? 2.3 : 2.6, 0]}><boxGeometry args={[1.0, 0.5, 0.3]} /><meshStandardMaterial color="#44505b" roughness={0.6} /></mesh>}
      {!conduct && <Tag text={pin ? `${String(num(s0, 'vo') || num(s1, 'vo') ? (num(s0, 'vo') || num(s1, 'vo')).toFixed(2).replace('.', ',') + ' V' : 'Vôn kế')}` : 'Nguồn'} position={[xm, pin ? 2.3 : 2.6, 0.2]} h={0.32} />}
      {!pin && !conduct && <><Tag text="−" position={[xs[0] - 0.2, 2.0, 0.25]} h={0.32} /><Tag text="+" position={[xs[0] + 0.2, 2.0, 0.25]} h={0.32} /></>}
      {conduct && xs.map((x, i) => (
        <mesh key={i} ref={(m) => { if (m) bulb.current[i] = m }} position={[x, 2.4, 0]}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#fff3b0" emissive="#ffd23a" emissiveIntensity={0.1} transparent opacity={0.55} /></mesh>
      ))}
      {bridge && <mesh><tubeGeometry args={[bridge, 24, 0.06, 8]} /><meshStandardMaterial color="#e8edf2" transparent opacity={0.7} /></mesh>}
      {!pin && !conduct && num(s0, 'mb') > 0.5 && <mesh position={[xs[0], 0.85, 0]}><boxGeometry args={[0.03, 1.1, 0.9]} /><meshBasicMaterial color="#8a97a3" transparent opacity={0.45} depthWrite={false} /></mesh>}
      <instancedMesh ref={el} args={[undefined, undefined, 24]} count={0} frustumCulled={false} renderOrder={9}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#2f6fe0" depthTest={false} /></instancedMesh>
      <instancedMesh ref={ring} args={[undefined, undefined, 40]} count={0} frustumCulled={false} renderOrder={5}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#1f2933" transparent opacity={0.9} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={bub} args={[undefined, undefined, 40]} count={0} frustumCulled={false} renderOrder={6}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={str(s0, 'b1c') ?? '#ffffff'} transparent opacity={0.9} roughness={0.2} /></instancedMesh>
    </group>
  )
}
