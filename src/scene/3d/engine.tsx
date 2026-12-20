// Bộ máy 3D: Canvas + camera khớp khung + nền theo token + các bình + giàn (tủ hút…). Mọi hình ảnh đọc từ kịch bản cảnh + state từ lõi.
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import type { Mesh } from 'three'
import type { Scene } from '../../contract'
import type { SceneProps, ShotId } from '../contract'
import { ADD_WIN, addOffset, planOf } from '../plan'
import { vesselCount, vesselKind, vesselLabel } from '../scene2d'
import { Hood } from './rig'
import { SPEC } from './vessels'
import type { K3 } from './vessels'
import { phaseAt } from './state'
import { useSceneBg } from './theme'
import { ContactShadows } from './effects/shadow'
import { Tag } from './effects/tag'
import { EnvProvider } from './env'
import { tagTexts } from '../labels'
import { Burner3D } from './burner'
import { Reactor3D } from './reactor'
import { CellRig } from './cell'
import { Table } from './effects/table'
import { csqOf, WARN_TEXT } from './csq'
import { Plume } from './effects/plume'
import { buildLabels, Labels3D } from './labels3d'
import { Vessel } from './vessel'

const FOV = 40

class Boundary extends Component<{ onError?: (e: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { this.props.onError?.(e) }
  render() { return this.state.failed ? null : this.props.children }
}

/** Máy quay: 'bench' = vừa khung cả bàn (như trước); các kiểu khác gần hơn, đổi có easing (vài khung hình). Camera luôn nhìn vào `target` của OrbitControls (xoay trong giới hạn). */
const SHOTS: Record<ShotId, { zoom: number; dy: number }> = { bench: { zoom: 1, dy: 0 }, apparatus: { zoom: 0.8, dy: 0.1 }, tube: { zoom: 0.58, dy: 0.55 }, flame: { zoom: 0.55, dy: -0.3 } }
function CameraRig({ w, h, aspect, shot, ty, frozen, reserve, top = 0, viewReset }: { w: number; h: number; aspect: number; shot: ShotId; ty: number; frozen: boolean; reserve: number; top?: number; viewReset?: number }) {
  const camera = useThree((s) => s.camera), controls = useThree((s) => s.controls) as { target: Vector3; update: () => void } | null
  const invalidate = useThree((s) => s.invalidate)
  const goal = useMemo(() => {
    const t = Math.tan((FOV * Math.PI) / 360), sh = SHOTS[shot]
    const dist = Math.max(h / 2 / (t * (1 - reserve - top)), w / 2 / (t * aspect)) * 1.12 * sh.zoom // reserve: phần dưới khung dành cho dải nhãn HTML → cảnh co vào phần trên
    const lift = 2 * dist * t * (reserve - top) / 2 // dải nhãn dưới (reserve) đẩy cảnh lên, dải cảnh báo trên (top) đẩy xuống // dời cảnh lên nửa dải nhãn
    return { pos: new Vector3(0, h * 0.42 - h * 0.17 + (shot === 'bench' ? 0 : sh.dy * 0.5) - lift, Math.max(shot === 'bench' ? 4.5 : 2.6, dist)), target: new Vector3(0, ty + sh.dy - lift, 0) }
  }, [w, h, aspect, shot, ty, reserve, top])
  const first = useRef(true), easing = useRef(0) // easing (giây còn lại) chỉ chạy khi đích đổi (kiểu quay/cỡ khung): không kéo camera về lại khi người dùng xoay
  useEffect(() => { if (controls && /[?&]r3info\b/.test(location.search)) (window as unknown as { __ctl?: unknown }).__ctl = controls }, [controls]) // đo giới hạn xoay bằng scripts/drag-check.mjs
  useLayoutEffect(() => { // lần đầu (và khi cỡ khung đổi) đặt ngay; đổi kiểu quay thì chạy easing trong useFrame
    if (!(camera instanceof PerspectiveCamera)) return
    if (!controls) { camera.position.copy(goal.pos); return } // OrbitControls chưa gắn: đặt vị trí, đợi lần sau đặt đích nhìn
    if (first.current || frozen) { camera.position.copy(goal.pos); controls.target.copy(goal.target); controls.update(); camera.updateProjectionMatrix(); first.current = false }
    easing.current = 1.2; invalidate()
  }, [camera, controls, goal, frozen, invalidate])
  useEffect(() => { // viewReset đổi: về góc ban đầu (easing; 'Giảm hiệu ứng' thì đặt ngay)
    if (viewReset === undefined) return
    if (frozen && controls) { camera.position.copy(goal.pos); controls.target.copy(goal.target); controls.update(); invalidate() } else easing.current = 1.2
  }, [viewReset]) // eslint-disable-line react-hooks/exhaustive-deps // nút 'đặt lại góc nhìn' (giao diện tăng viewReset): easing về góc ban đầu
  useFrame((_, dt) => {
    if (frozen || !controls || easing.current <= 0) return
    const k = 1 - Math.exp(-5 * dt)
    camera.position.lerp(goal.pos, k); controls.target.lerp(goal.target, k); controls.update()
    easing.current -= dt // tối đa 1,2 s: đích có thể nằm ngoài giới hạn xoay (nghiêng ≤ π/2) nên không bao giờ 'tới' hẳn
  })
  return null
}

/** Chỉ khi ?r3info: đo tỉ lệ chiều cao khung bị bình kính chiếm (hộp bao 3D của các mặt kính chiếu lên màn hình, KHÔNG đọc từ điểm ảnh nên đo được cả vật nhạt). */
function ShareProbe() {
  const { scene, camera } = useThree()
  useEffect(() => {
    if (!/[?&]r3info\b/.test(location.search)) return
    ;(window as unknown as { __share?: () => number }).__share = () => {
      let lo = 1, hi = -1; const b = new Box3(), v = new Vector3()
      scene.traverse((o) => { if (o.name !== 'glass3d' || !(o as Mesh).isMesh) return; o.updateWorldMatrix(true, false); b.setFromObject(o)
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { v.set(x, y, z).project(camera); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y) } })
      return hi > lo ? (hi - lo) / 2 : 0
    }
  }, [scene, camera])
  return null
}

function ReadyOnce({ onReady }: { onReady?: () => void }) {
  const done = useRef(false)
  useFrame(() => { if (!done.current) { done.current = true; onReady?.() } })
  return null
}

function Redraw({ deps }: { deps: unknown[] }) { // reducedMotion: vòng lặp theo yêu cầu, vẽ lại khi tiến trình/trạng thái đổi
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => { invalidate() }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

/** Chỉ vẽ khi thấy được: tab ẩn hoặc canvas ngoài khung → dừng vòng lặp (tiết kiệm pin/GPU). */
function useVisible() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true), [tabOn, setTabOn] = useState(typeof document === 'undefined' || !document.hidden)
  useEffect(() => {
    const on = () => setTabOn(!document.hidden)
    document.addEventListener('visibilitychange', on)
    const el = ref.current, io = el && typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => setInView(e.isIntersecting)) : null
    if (el && io) io.observe(el)
    return () => { document.removeEventListener('visibilitychange', on); io?.disconnect() }
  }, [])
  return { ref, visible: inView && tabOn }
}

/** Mức đồ họa data-fx (0|1|2) do sân khấu đặt; 0 → giảm hạt/bọt, DPR 1; 2 → DPR tới 2. */
function useFx(ref: React.RefObject<HTMLElement | null>) {
  const [q, setQ] = useState(1)
  useEffect(() => {
    const host = ref.current?.closest('[data-fx]') ?? document.documentElement
    const read = () => setQ(Number(host.getAttribute('data-fx') ?? document.documentElement.getAttribute('data-fx') ?? 1))
    read()
    const mo = new MutationObserver(read)
    mo.observe(host, { attributes: true, attributeFilter: ['data-fx'] })
    return () => mo.disconnect()
  }, [ref])
  return q
}

export function Engine({ scene, props }: { scene: Scene; props: SceneProps }) {
  const { progress, state, size, reducedMotion, onReady, onError, onPhaseText, shot = 'bench' } = props
  const bg = useSceneBg()
  const { ref: boxRef, visible } = useVisible()
  const q = useFx(boxRef)
  const n = vesselCount(scene)
  const hasLamp = scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object)))
  const kinds = Array.from({ length: n }, (_, i) => (vesselKind(scene, i) === 'cell' ? 'beaker' : ['beaker', 'jar', 'flask'].includes(vesselKind(scene, i)) ? vesselKind(scene, i) : 'tube') as K3)
  const burners = Array.from({ length: n }, (_, i) => vesselKind(scene, i) === 'burner') // đèn Bunsen: dụng cụ không có kính (3D-8)
  const reactor = vesselKind(scene, 0) === 'reactor' // sơ đồ bình công nghiệp (3D-8c): không có kính/chất lỏng
  const cellMode = (scene as { pin?: boolean }).pin || Array.from({ length: n }, (_, i) => vesselKind(scene, i)).includes('cell') || JSON.stringify(scene.ph).includes('"el"') // pin / điện phân / thử dẫn điện (3D-8)
  const conduct3 = cellMode && !(scene as { pin?: boolean }).pin && JSON.stringify(scene.ph).includes('"el"') // thử dẫn điện: bóng đèn thấp hơn → khung thấp hơn
  const tall = hasLamp || Boolean(scene.hood) || kinds.some((k, i) => k !== 'beaker' && !burners[i]) // ống nghiệm, lọ, bình tam giác cao hơn cốc
  const plans = useMemo(() => kinds.map((k, i) => planOf(scene, i, String(vesselLabel(scene, i)), props.itemId, k, true)), [scene, props.itemId]) // eslint-disable-line react-hooks/exhaustive-deps
  const tools = plans.some((pl) => Boolean(pl && (pl.solid || pl.drip || pl.pour || pl.gas)))
  const adding = plans.map((pl, i) => Boolean(pl && (pl.drip || pl.pour)) && progress >= addOffset(scene, i) && progress < addOffset(scene, i) + ADD_WIN) // đang nhỏ/rót vào bình i
  const stateRef = useRef({ progress, state })
  stateRef.current = { progress, state }
  const getState = useMemo(() => (i: number, p?: number) => phaseAt(scene, p ?? stateRef.current.progress, i, stateRef.current.state), [scene])
  const SP0 = kinds.some((k) => k === 'beaker') ? 1.45 : 1.25
  const aspect = size.width > 0 && size.height > 0 ? size.width / size.height : 2
  const hUnits = (hasLamp ? (kinds.every((k) => k === 'beaker') ? 3.0 : 5.3) : tall ? (n === 1 ? 2.6 : 2.9) : reactor ? 2.1 : burners.some(Boolean) ? 2.55 : cellMode ? (conduct3 ? 2.45 : (scene as { pin?: boolean }).pin ? 2.5 : 2.95) : 2.1) + (plans.some((pl) => pl?.drip) ? 0.25 : tools ? 0.35 : 0) + (csqOf(scene) === 'plume' ? (kinds[0] === 'tube' ? 0.55 : 0.4) : 0) // chiều cao khung (đơn vị cảnh) — đã siết để vật chiếm ≥60% (1 ống) / ≥50% (nhiều bình)
  const simple = n === 1 && !reactor && !hasLamp && !scene.hood && !(scene as { pin?: boolean }).pin
  const room0 = (size.width || 600) / 2 - 0.75 * ((size.height || 340) / (hUnits * 1.12)) - 14 // ước lượng lề trái cho chip (trước khi biết dải nhãn cao bao nhiêu)
  const phaseText = tagTexts(scene, progress).join('; ') // cùng chuỗi và cùng nguồn với 2D: báo cho khối 'Đang xảy ra' của sân khấu
  useEffect(() => { if (phaseText) onPhaseText?.(phaseText) }, [phaseText, onPhaseText])
  const model = buildLabels(scene, progress, state, n, adding, size.width || 600, room0, simple)
  const warned = Boolean(csqOf(scene)) && !props.warnOutside // thẻ mức ≥3: dải cảnh báo ở đầu khung, camera chừa chỗ (đếm dòng theo bề ngang)
  const topRes = warned ? Math.min(0.3, (Math.ceil((WARN_TEXT.length * 7.8) / Math.max(120, (size.width || 600) - 16)) * 18 + 8) / Math.max(200, size.height || 340)) : 0
  const linesAll = Math.max(model.lines, ...[0.05, 0.5, 0.95].map((q) => buildLabels(scene, q, state, n, adding.map(() => false), size.width || 600, room0, simple).lines)) // lấy số dòng lớn nhất qua các pha: khung ổn định, không nhảy cỡ vật giữa các pha
  const reserve = Math.min(0.4, (linesAll * 17 + 12) / Math.max(200, size.height || 340)) // dải nhãn dưới bình (px) / chiều cao khung: đủ cho số dòng ước lượng
  const SP = n > 1 ? Math.min(3.2, Math.max(SP0, (hUnits / (1 - reserve - topRes)) * 1.12 * aspect / n)) : SP0 // trải các bình theo bề ngang để mỗi bình nằm trên đúng cột nhãn của nó (như 2D)
  const wUnits = Math.max(reactor ? 4.4 : 3.4, n * SP)
  const pxPerUnit = (size.height || 340) / (Math.max(hUnits / (1 - reserve - topRes), wUnits / aspect) * 1.12), halfPx = ((n - 1) / 2 * SP + 0.75) * pxPerUnit // chiều ngang bình ngoài cùng → lề trống cho chip
  return (
    <Boundary onError={onError}>
      <div ref={boxRef} className="sc3box" style={{ width: "100%" }}>
      <Canvas style={{ width: '100%', height: size.height || 340 }} dpr={q === 0 ? 1 : [1, q === 2 ? 2 : 1.5]} camera={{ position: [0, 2.75, 6.5], fov: FOV }} frameloop={!visible ? 'never' : reducedMotion ? 'demand' : 'always'}
        onCreated={({ gl }) => { if (/[?&]r3info\b/.test(location.search)) { const w = window as unknown as { __gl?: unknown; __gls?: unknown[] }; w.__gl = gl; (w.__gls ??= []).push(new WeakRef(gl)) } // đo renderer.info bằng scripts/r3-info.mjs
           gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onError?.(new Error('webglcontextlost')) }) }}>
        <color attach="background" args={[bg]} />
        <EnvProvider>
        <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <directionalLight position={[-3.5, 3, -4]} intensity={0.9} color="#b9cbff" />{/* đèn viền (rim) từ phía sau: tách thành kính khỏi nền */}
        <ShareProbe />
        <CameraRig top={topRes} viewReset={props.viewReset} w={wUnits} h={hUnits} aspect={aspect} shot={shot} reserve={reserve} frozen={Boolean(reducedMotion)} ty={(reactor ? 0.55 : burners.some(Boolean) ? 0.84 : cellMode ? ((scene as { pin?: boolean }).pin ? 0.68 : 0.97) : 0) + (hasLamp ? 1.75 : tall ? 1.45 : 0.95) + (tools ? 0.3 : 0) - (hasLamp ? 0.62 : tall ? 0.52 : 0.42)} />
        <Table w={Math.max(4.6, n * SP + 2.4)} />
        <ContactShadows xs={kinds.map((_, i) => (i - (n - 1) / 2) * SP)} r={kinds.some((k) => k === 'beaker') ? 0.62 : 0.4} />
        {cellMode && <CellRig scene={scene as unknown as { pin?: boolean; ph: unknown[] }} xs={kinds.map((_, i) => (i - (n - 1) / 2) * SP)} getState={getState} frozen={Boolean(reducedMotion)} />}
        {csqOf(scene) === 'plume' && kinds.map((k, i) => <Plume key={`pl${i}`} x={(i - (n - 1) / 2) * SP} mouth={SPEC[k].B + SPEC[k].IN} rise={k === 'tube' ? (scene.hood ? 0.3 : 0.3) : scene.hood ? 0.7 : 0.65} hood={Boolean(scene.hood)} getState={() => getState(i)} frozen={Boolean(reducedMotion)} />)}
        {scene.hood && <Hood />}
        {hasLamp && kinds[0] === 'tube' && <Tag text="Giá đỡ" position={[(0 - (n - 1) / 2) * SP + 1.0, 2.15, 0]} />}
        {reactor && <Reactor3D colors={(scene as unknown as { rc?: string[] }).rc ?? []} getState={getState} frozen={Boolean(reducedMotion)} />}
        {!reactor && kinds.map((kind, i) => burners[i] ? <Burner3D key={i} x={(i - (n - 1) / 2) * SP} i={i} getState={getState} getP={() => stateRef.current.progress} frozen={Boolean(reducedMotion)} /> : <Vessel key={i} scene={scene} i={i} itemId={props.itemId} getP={() => stateRef.current.progress} x={(i - (n - 1) / 2) * SP} getState={getState} frozen={reducedMotion} kind={kind} q={q} />)}
        <OrbitControls makeDefault minDistance={3.6} maxDistance={10} minPolarAngle={Math.PI / 2 - 0.55} maxPolarAngle={Math.PI / 2} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} enablePan={false} enableDamping dampingFactor={0.12} autoRotate={false} />
        </EnvProvider>
        <ReadyOnce onReady={onReady} />
        {reducedMotion && <Redraw deps={[progress, state, size.width, size.height]} />}
      </Canvas>
      {warned && <p className="sc3warn">{WARN_TEXT}</p>}
      <Labels3D model={model} scene={scene} progress={progress} widthPx={size.width || 600} room={(size.width || 600) / 2 - halfPx - 14} />
      </div>
    </Boundary>
  )
}
