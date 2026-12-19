// Bộ máy 3D: Canvas + camera khớp khung + nền theo token + các bình + giàn (tủ hút…). Mọi hình ảnh đọc từ kịch bản cảnh + state từ lõi.
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { PerspectiveCamera } from 'three'
import type { Scene } from '../../contract'
import type { SceneProps } from '../contract'
import { planOf } from '../plan'
import { vesselCount, vesselKind, vesselLabel } from '../scene2d'
import { Hood } from './rig'
import { phaseAt } from './state'
import { useSceneBg } from './theme'
import { Tag } from './effects/tag'
import { Vessel } from './vessel'

const FOV = 40

class Boundary extends Component<{ onError?: (e: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { this.props.onError?.(e) }
  render() { return this.state.failed ? null : this.props.children }
}

/** Đặt khoảng cách camera sao cho cảnh (cao H, rộng W theo đơn vị cảnh) vừa khung theo tỉ lệ thực của khung. */
function FitCamera({ w, h, aspect }: { w: number; h: number; aspect: number }) {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const t = Math.tan((FOV * Math.PI) / 360)
    const dist = Math.max(h / 2 / t, w / 2 / (t * aspect)) * 1.12
    camera.position.set(0, h * 0.42 - h * 0.17, Math.max(4.5, dist))
    camera.updateProjectionMatrix()
  }, [camera, w, h, aspect])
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
  const { progress, state, size, reducedMotion, onReady, onError } = props
  const bg = useSceneBg()
  const { ref: boxRef, visible } = useVisible()
  const q = useFx(boxRef)
  const n = vesselCount(scene)
  const hasLamp = scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object)))
  const kinds = Array.from({ length: n }, (_, i) => (vesselKind(scene, i) === 'beaker' ? 'beaker' : 'tube') as 'tube' | 'beaker')
  const tall = hasLamp || Boolean(scene.hood) || kinds.some((k) => k === 'tube') // ống nghiệm cao hơn cốc
  const tools = useMemo(() => kinds.some((_, i) => { const pl = planOf(scene, i, String(vesselLabel(scene, i)), props.itemId, kinds[i]); return Boolean(pl && (pl.solid || pl.drip || pl.pour || pl.gas)) }), [scene, props.itemId]) // eslint-disable-line react-hooks/exhaustive-deps
  const stateRef = useRef({ progress, state })
  stateRef.current = { progress, state }
  const getState = useMemo(() => (i: number) => phaseAt(scene, stateRef.current.progress, i, stateRef.current.state), [scene])
  const SP = kinds.some((k) => k === 'beaker') ? 1.45 : 1.25 // khoảng cách giữa các bình
  const aspect = size.width > 0 && size.height > 0 ? size.width / size.height : 2
  return (
    <Boundary onError={onError}>
      <div ref={boxRef} className="sc3box" style={{ width: "100%" }}>
      <Canvas style={{ width: '100%', height: size.height || 340 }} dpr={q === 0 ? 1 : [1, q === 2 ? 2 : 1.5]} camera={{ position: [0, 2.75, 6.5], fov: FOV }} frameloop={!visible ? 'never' : reducedMotion ? 'demand' : 'always'}
        onCreated={({ gl }) => { if (/[?&]r3info\b/.test(location.search)) (window as unknown as { __gl?: unknown }).__gl = gl // đo renderer.info bằng scripts/r3-info.mjs
           gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onError?.(new Error('webglcontextlost')) }) }}>
        <color attach="background" args={[bg]} />
        <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <FitCamera w={Math.max(3.4, n * SP + 0.9)} h={(hasLamp ? (kinds.every((k) => k === 'beaker') ? 3.0 : 4.9) : tall ? 3.45 : 2.3) + (tools ? 0.3 : 0)} aspect={aspect} />
        <mesh position={[0, -0.17, 0]}><boxGeometry args={[5, 0.34, 2.2]} /><meshStandardMaterial color="#d3c2aa" roughness={0.72} /></mesh>
        {scene.hood && <Hood />}
        {hasLamp && kinds[0] === 'tube' && <Tag text="Giá đỡ" position={[(0 - (n - 1) / 2) * SP + 1.0, 2.15, 0]} />}
        {kinds.map((kind, i) => <Vessel key={i} scene={scene} i={i} itemId={props.itemId} getP={() => stateRef.current.progress} x={(i - (n - 1) / 2) * SP} getState={getState} frozen={reducedMotion} kind={kind} q={q} />)}
        <OrbitControls target={[0, (hasLamp ? 1.75 : tall ? 1.45 : 0.95) + (tools ? 0.3 : 0) - (hasLamp ? 0.62 : tall ? 0.52 : 0.42), 0]} makeDefault minDistance={3.6} maxDistance={10} maxPolarAngle={Math.PI / 2} autoRotate={false} />
        <ReadyOnce onReady={onReady} />
        {reducedMotion && <Redraw deps={[progress, state, size.width, size.height]} />}
      </Canvas>
      </div>
    </Boundary>
  )
}
