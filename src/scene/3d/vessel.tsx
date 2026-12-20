import { Tag } from './effects/tag'
import { useEnv } from './env'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BackSide, Color, DoubleSide, LatheGeometry, MeshBasicMaterial as BasicMat, MeshStandardMaterial, Object3D, ShaderMaterial, Vector2 } from 'three'
import type { Group, InstancedMesh, Mesh, MeshBasicMaterial } from 'three'
import type { Scene } from '../../contract'
import { Handling, lumpY } from './effects/handling'
import { Thermometer } from './effects/thermometer'
import { effP, handle, planOf } from '../plan'
import { GASP } from '../2d/contents'
import gasMap from '../2d/gas-map.json'
import { phaseAt } from '../phase'
import { vesselLabel } from '../scene2d'
import { fill, liquidView, num, readable, str } from './util'
import { SPEC } from './vessels'
import type { K3 } from './vessels'

const B_RIM = (k: K3) => SPEC[k].B + SPEC[k].IN + 0.5 // điểm bắt đầu thả (trên miệng bình)
const FLAME = new LatheGeometry([[0, 0], [0.07, 0.04], [0.1, 0.16], [0.08, 0.3], [0.04, 0.46], [0, 0.58]].map(([r, y]) => new Vector2(r, y)), 14) // lửa dạng giọt nước, cao 0,58
export const LS = 1.15 // đèn cồn + kiềng phóng to để thấy rõ ở khung nhỏ
const MAX_BUBBLES = 28
const MAX_PUFFS = 24

export function Vessel({ scene, i, x, getState, getP, itemId, frozen, kind, q }: { q: number; scene: Scene; i: number; x: number; getState: (i: number, p?: number) => Record<string, unknown>; getP: () => number; itemId: string; frozen: boolean; kind: K3 }) {
  const { B: BOTTOM, IN: INNER, R, PR, profile } = SPEC[kind]
  const lift = useRef<Group>(null), flame = useRef<Group>(null), flameMat = useRef<MeshBasicMaterial>(null), glow = useRef<Mesh>(null), glowMat = useRef<MeshBasicMaterial>(null)
  const rise = useRef(0), lampBody = useRef<Group>(null)
  const hasLamp = useMemo(() => scene.ph.some((p) => [p].flat().some((q) => q && 'lamp' in (q as object))), [scene])
  const liquidCap = useRef<Mesh>(null), precipCap = useRef<Mesh>(null)
  const [lampOn, setLampOn] = useState(false), lampOnRef = useRef(false)
  const pTop = useRef<Mesh>(null), liquid = useRef<Mesh>(null), surfLine = useRef<Mesh>(null), surfHi = useRef<Mesh>(null), milkEdge = useRef<Mesh>(null), precipEdge = useRef<Mesh>(null), motes = useRef<InstancedMesh>(null) // surfHi: đường sáng mảnh ở mặt thoáng; motes: đốm sáng lơ lửng cho thấy thể tích
  const inkGlass = useMemo(() => new ShaderMaterial({ // kính "viền mực": gần như trong suốt ở giữa, đậm dần ở mép theo góc nhìn (không transmission, nhẹ cho máy yếu)
    transparent: true, depthWrite: false,
    uniforms: { ink: { value: new Color('#15212a') } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix * normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 ink; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(mix(vec3(0.85,0.93,0.97), ink, f), 0.12 + 0.88 * f); }',
  }), [])
  const env = useEnv()
  const gasMaterial = useMemo(() => new BasicMat({ transparent: true, opacity: 0.3, depthWrite: false, side: DoubleSide }), [])
  const liquidMaterial = useMemo(() => new MeshStandardMaterial({ transparent: true, opacity: 0.74, depthWrite: false }), [])
  const precipMaterial = useMemo(() => new MeshStandardMaterial({ roughness: 0.95, emissiveIntensity: 0.55, transparent: true, opacity: 0.999 }), [])
  const solid = useRef<Mesh>(null), solidMat = useRef<MeshStandardMaterial>(null)
  const rod = useRef<Mesh>(null), rodMat = useRef<MeshStandardMaterial>(null)
  const coat = useRef<Mesh>(null), coatMat = useRef<MeshStandardMaterial>(null)
  const solidEdge = useRef<Mesh>(null), heapEdge = useRef<Mesh>(null)
  const heap = useRef<Mesh>(null), heapMat = useRef<MeshStandardMaterial>(null)
  const precip = useRef<Mesh>(null)
  const layer = useRef<Mesh>(null), layerMat = useRef<MeshStandardMaterial>(null)
  const glow2 = useRef<Mesh>(null), glow2Mat = useRef<MeshBasicMaterial>(null)
  const puffs = useRef<InstancedMesh>(null), puffMat = useRef<MeshBasicMaterial>(null)
  const etchG = useRef<Group>(null), foamM = useRef<Mesh>(null), foamCap = useRef<Mesh>(null), foamMat = useRef<MeshStandardMaterial>(null), froth = useRef<InstancedMesh>(null) // hậu quả định tính (3D-10 lô C): vết ăn mòn thành kính, khối than xốp, bọt sủi mặt chất lỏng
  const tint = useMemo(() => new Color(), [])
  const bubbleRing = useRef<InstancedMesh>(null), bubbles = useRef<InstancedMesh>(null), bubbleMat = useRef<MeshStandardMaterial>(null)
  const dummy = useMemo(() => new Object3D(), [])
  useEffect(() => () => { inkGlass.dispose(); liquidMaterial.dispose(); precipMaterial.dispose(); gasMaterial.dispose() }, [inkGlass, liquidMaterial, precipMaterial, gasMaterial]) // vật liệu tự tạo bằng useMemo/primitive: R3F không tự giải phóng
  const plan = useMemo(() => planOf(scene, i, String(vesselLabel(scene, i)), itemId, kind, true), [scene, i, itemId, kind])
  const gp = useMemo(() => GASP[(gasMap as Record<string, string>)[itemId]] ?? { n: 1, r: 1, v: 1, grow: 0.15 }, [itemId]) // bảng khí dùng chung 2D; khí không xác định → bọt mặc định
  const pk = useMemo(() => { const t = JSON.stringify([scene.lab, scene.tags.map((x) => x[0])]); return /Ag(Cl|Br|I)|AgNO/i.test(t) ? 'curd' : /BaSO|BaCl|Ba²|CaCO|BaCO|PbSO|SO₄²|nước vôi/i.test(t) ? 'fine' : 'floc' }, [scene]) // cùng quy tắc chọn kiểu kết tủa như 2D
  const pgr = useRef<InstancedMesh>(null), pgrMat = useRef<MeshStandardMaterial>(null)
  const gasFill = useRef<Mesh>(null), gasNeck = useRef<Mesh>(null), mirror = useRef<Mesh>(null), mirrorMat = useRef<MeshStandardMaterial>(null)
  const burn = useRef<Group>(null), burnMat = useRef<MeshBasicMaterial>(null), burnMid = useRef<MeshBasicMaterial>(null)

  useFrame(({ clock }, delta) => {
    const s0 = getState(i, effP(plan, scene, i, getP())), hand = handle(scene, plan, getP(), i, s0), s = hand?.s ?? s0, t = frozen ? 0 : clock.elapsedTime // frozen = reducedMotion: bọt/lửa đứng yên
    const h = str(s, 'lq') ? Math.max(0.001, Math.min(0.97, num(s, 'lv')) * INNER) : 0.001
    fill(liquidCap.current, liquid.current, kind, str(s, 'lq') ? BOTTOM + h : 0, R, BOTTOM)
    if (liquidCap.current) liquidCap.current.visible = liquidCap.current.visible && h > 0.01
    if (surfLine.current) { surfLine.current.visible = h > 0.01; surfLine.current.position.y = BOTTOM + h + 0.002; surfLine.current.scale.setScalar(R) } // vòng mực: thấy rõ mực nước ở dung dịch nhạt
    if (surfHi.current) { surfHi.current.visible = h > 0.01; surfHi.current.position.y = BOTTOM + h + 0.006; surfHi.current.scale.setScalar(R) }
    if (motes.current) { // 8 đốm sáng nhỏ trôi chậm trong chất lỏng (tất định theo thời gian; khung tĩnh khi Giảm hiệu ứng)
      const turb = num(s, 'ta') > 0.25, mc = h > 0.25 ? (turb ? 20 : 8) : 0; motes.current.count = mc; motes.current.visible = mc > 0
      for (let k = 0; k < mc; k++) { const a = k * 2.4 + t * 0.15, rr = R * 0.62 * (((k * 0.618) % 1) ** 0.5); dummy.position.set(Math.cos(a) * rr, BOTTOM + 0.12 + (h - 0.2) * ((k * 0.382 + Math.sin(t * 0.3 + k) * 0.08 + 0.5) % 1), Math.sin(a) * rr); dummy.scale.setScalar((0.026 + 0.012 * (k % 3)) * (turb ? 1.9 : 1)); dummy.updateMatrix(); motes.current.setMatrixAt(k, dummy.matrix) }
      if (mc > 0) motes.current.instanceMatrix.needsUpdate = true
    }
    const ta = Math.min(1, num(s, 'ta'))
    if (milkEdge.current) { fill(null, milkEdge.current, kind, str(s, 'lq') ? BOTTOM + h : 0, R * 1.04, BOTTOM); milkEdge.current.visible = milkEdge.current.visible && ta > 0.25 } // dung dịch đục trắng: viền xám sau thân lỏng để thấy trên nền sáng
    liquidMaterial.color.set(liquidView(str(s, 'lq') ?? '#ffffff')).multiplyScalar(0.85).lerp(tint.set(str(s, 'tc') ?? '#cccccc'), ta * 0.97) // vẩn đục: kéo hẳn về màu đục (trắng sữa) theo ta, không bị hạ sáng // ánh sáng cảnh mạnh: hạ để chất lỏng không cháy sáng thành trắng
    liquidMaterial.opacity = 0.74 + 0.24 * ta; liquidMaterial.emissive.copy(liquidMaterial.color).multiplyScalar(0.55 * ta) // đục trắng sữa: tự sáng thêm theo ta // cap dùng chung vật liệu
    const sk = str(s, 'sk'), sa = Math.min(1, num(s, 'sa')), sp = str(s, 'sp'), on = Boolean(sk) && sa > 0.02
    const col = str(s, 'sc') ?? '#888888'
    tint.set(col); const hsl = { h: 0, s: 0, l: 0 }; tint.getHSL(hsl)
    const light = hsl.l > 0.78 // chất rắn trắng/nhạt: hạ độ sáng + viền tối + to hơn 15% (chỉ hiển thị, không đổi nghĩa lượng)
    const solidCol = light ? tint.setHSL(hsl.h, Math.min(hsl.s, 0.25), 0.58).getStyle() : col // chất rắn trắng/nhạt: hạ độ sáng để thấy trên nền sáng
    const size = (0.14 + 0.3 * sa) * (light ? 1.15 : 1)
    const lump = on && sk === 'lump', wire = on && sk === 'wire', powder = on && sk === 'powder'
    if (solid.current) {
      solid.current.visible = lump
      solid.current.scale.set(size, size * 0.6, size)
      const rest = sp === 'float' ? BOTTOM + h - 0.05 : sp === 'hang' ? 1.0 : BOTTOM + size * 0.55
      const falling = hand && !hand.pw && hand.fall !== undefined && hand.fall < 1
      solid.current.position.set(sp === 'float' ? Math.sin(t * (num(s, 'bb') > 0.3 ? 2.2 : 0.6)) * (num(s, 'bb') > 0.3 ? 0.28 : 0.03) : 0, falling ? lumpY(hand!.fall!, hand!.ta, B_RIM(kind), BOTTOM + h, rest) : rest, 0)
    }
    if (solidEdge.current && solid.current) {
      solidEdge.current.visible = lump
      solidEdge.current.scale.copy(solid.current.scale).multiplyScalar(1.2); solidEdge.current.position.copy(solid.current.position)
    }
    if (heapEdge.current && heap.current) {
      heapEdge.current.visible = false // bột không viền (viền tối quanh đống dẹt trông như bát đen); chỉ cục có viền
    }
    if (heap.current) { // bột: đống dẹt ở đáy
      heap.current.visible = powder
      heap.current.scale.set(0.12 + 0.28 * sa, 0.07 + 0.18 * sa, 0.12 + 0.28 * sa)
      heap.current.position.set(0, BOTTOM + 0.02, 0)
    }
    if (rod.current) { // dây/dải kim loại: treo từ miệng ống hoặc nằm giữa dung dịch
      rod.current.visible = wire
      const hang = sp !== 'mid'
      rod.current.scale.set(1, hang ? 1.95 : 0.7, 1)
      rod.current.position.set(hang ? 0 : 0.03, hang ? 1.55 : BOTTOM + h * 0.5, 0)
      rod.current.rotation.z = hang ? 0 : 0.35
    }
    if (heapEdge.current && heap.current) { heapEdge.current.scale.copy(heap.current.scale).multiplyScalar(1.2); heapEdge.current.position.copy(heap.current.position) }
    const pa = Math.min(1, num(s, 'pa')) // kết tủa lắng ở đáy: pa = lượng, pc = màu
    if (pTop.current) { pTop.current.visible = pa > 0.02 && h > 0.05; pTop.current.position.y = BOTTOM + 0.08 + 0.62 * pa + 0.004; pTop.current.scale.setScalar(PR) } // vòng viền đậm ở mặt lớp lắng: thấy rõ kết tủa trắng trên nền sáng
    if (precip.current) {
      const ph = 0.08 + 0.62 * pa
      fill(precipCap.current, precip.current, kind, pa > 0.02 && h > 0.05 ? BOTTOM + ph : 0, PR, BOTTOM)
      if (precipEdge.current) fill(null, precipEdge.current, kind, pa > 0.02 && h > 0.05 ? BOTTOM + ph : 0, PR * 1.07, BOTTOM) // viền xám sau lớp kết tủa: kết tủa trắng vẫn thấy trên nền sáng
      if (precipCap.current) precipCap.current.visible = precipCap.current.visible && pa > 0.02 && h > 0.05
    }
    precipMaterial.color.set(readable(str(s, 'pc') ?? '#cccccc', 0.92)).multiplyScalar(0.95); precipMaterial.emissive.copy(precipMaterial.color) // phát sáng nhẹ: kết tủa trắng nổi lên dưới lớp chất lỏng
    if (pgr.current) { // 3 kiểu kết tủa: bông (mảng dẹt lớn), cục (cầu tròn), mịn (hạt nhỏ); hạt lơ lửng CHỈ khi lượng kết tủa đang đổi
      const P = getP(), rate = Math.abs(num(phaseAt(scene, Math.min(1, P + 0.04), i, undefined), 'pa') - num(phaseAt(scene, Math.max(0, P - 0.04), i, undefined), 'pa')) * 6
      const top = BOTTOM + 0.08 + 0.62 * pa, n = pa > 0.02 && h > 0.05 ? Math.ceil((pk === 'fine' ? 22 : pk === 'curd' ? 14 : 12) * (q === 0 ? 0.5 : 1)) : 0, sus = rate > 0.05 ? Math.min(10, Math.ceil(rate * 10)) : 0
      pgr.current.count = n + sus; pgr.current.visible = n + sus > 0
      for (let k = 0; k < n + sus; k++) {
        const susp = k >= n, u = (k * 0.618) % 1
        const y = susp ? Math.max(BOTTOM + 0.1, top + 0.05 + ((k * 0.37 + t * 0.12 * rate) % 1) * Math.max(0.05, h - 0.2) * 0.6) : BOTTOM + 0.03 + u * (top - BOTTOM - 0.03)
        dummy.position.set((((k * 0.7548) % 1) - 0.5) * PR * 1.5, y, (((k * 0.5698) % 1) - 0.5) * PR * 1.3)
        const sz = (pk === 'fine' ? 0.034 : pk === 'curd' ? 0.07 : 0.09) * (susp ? 0.6 : 1) * (0.8 + 0.4 * ((k * 7) % 3) / 2)
        dummy.scale.set(sz, pk === 'floc' ? sz * 0.55 : sz, sz); dummy.updateMatrix(); pgr.current.setMatrixAt(k, dummy.matrix)
      }
      pgr.current.instanceMatrix.needsUpdate = true
      pgrMat.current?.color.set(readable(str(s, 'pc') ?? '#cccccc', 0.66)).multiplyScalar(0.75)
    }
    const ck = Math.min(1, num(s, 'ck'))
    if (coat.current) { // lớp kim loại/ chất bám trên dây (ck = mức, cc = màu)
      coat.current.visible = wire && ck > 0.02 && sp !== 'mid'
      const wb = 0.575, ch = Math.max(0.08, (BOTTOM + h - wb) * (0.4 + 0.6 * ck)) // lớp bám lớn dần từ đầu dây dưới lên tới mặt thoáng theo ck
      coat.current.scale.set(2.3, ch, 2.3)
      coat.current.position.set(0, wb + ch / 2, 0)
    }
    for (const m of [solidMat.current, rodMat.current, heapMat.current]) { m?.color.set(solidCol); m?.emissive.set(solidCol) } // phát sáng nhẹ để chất rắn trắng không bị tối trong dung dịch
    coatMat.current?.color.set(str(s, 'cc') === '#d9dde2' ? '#c9ced6' : readable(str(s, 'cc') ?? '#b5651d', 0.78)); coatMat.current?.emissive.set('#6b7078')
    if (coatMat.current) coatMat.current.opacity = 0.92
    const bb = num(s, 'bb'), m = bubbles.current, ring = bubbleRing.current // vòng tối quanh bọt để thấy trên dung dịch nhạt
    if (m) {
      m.count = Math.ceil(Math.min(1, bb * gp.n) * MAX_BUBBLES * (q === 0 ? 0.5 : 1))
      if (ring) ring.count = m.count
      for (let k = 0; k < m.count; k++) {
        const rise = (k * 0.618 + t * (0.25 + bb * 0.6) * gp.v) % 1, a = k * 2.4 + rise * 2, r = (0.04 + (k % 5) * 0.045) * (1 + gp.grow * rise)
        dummy.position.set(Math.cos(a) * r, BOTTOM + 0.05 + rise * Math.max(0.05, h - 0.1), Math.sin(a) * r)
        dummy.scale.setScalar((0.032 + (k % 4) * 0.006) * gp.r * (1 + gp.grow * rise))
        dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix)
        if (ring) { dummy.scale.multiplyScalar(1.45); dummy.updateMatrix(); ring.setMatrixAt(k, dummy.matrix) }
      }
      if (m.count > 0) { m.instanceMatrix.needsUpdate = true; if (ring) ring.instanceMatrix.needsUpdate = true }
    }
    bubbleMat.current?.color.set(str(s, 'bc') ?? '#ffffff')
    const l2 = str(s, 'l2'), l2h = l2 ? Math.min(0.97 - num(s, 'lv'), num(s, 'l2v')) * INNER : 0 // lớp lỏng thứ hai nổi phía trên (dầu/mỡ/xà phòng)
    if (layer.current) { layer.current.visible = l2h > 0.01; layer.current.scale.y = Math.max(0.001, l2h); layer.current.position.y = BOTTOM + h + l2h / 2 }
    layerMat.current?.color.set(readable(l2 ?? '#f1e6a8', 0.7))
    const gl = Math.min(1, num(s, 'gl')) // quầng sáng/nóng quanh chất rắn (nung): glc = màu
    if (glow2.current && glow2Mat.current) {
      glow2.current.visible = gl > 0.02 && on
      glow2.current.position.set(0, BOTTOM + 0.12, 0); glow2.current.scale.setScalar(0.22 + 0.2 * gl)
      glow2Mat.current.color.set(str(s, 'glc') ?? '#ff6a1a'); glow2Mat.current.opacity = 0.55 * gl
    }
    const st = Math.min(1, num(s, 'st')), gz = Math.min(1, num(s, 'gz')), sm = Math.min(1, num(s, 'sm')), pf = Math.max(st, gz, sm), pm = puffs.current // hơi nước (st, trắng) hoặc khí (gz, xám xanh) bay lên khỏi miệng
    if (pm) {
      pm.count = pf > 0.02 ? Math.max(q === 0 ? 4 : 8, Math.ceil(pf * MAX_PUFFS * (q === 0 ? 0.5 : 1))) : 0
      for (let k = 0; k < pm.count; k++) {
        const f = (k * 0.382 + t * 0.18) % 1, a = k * 2.4
        dummy.position.set(Math.cos(a) * R * 0.5 * f + (sm > 0.02 ? Math.sin(t * 1.4 + k) * 0.08 * f : 0), BOTTOM + INNER * (kind === 'tube' ? 0.92 : 0.9) + f * (kind === 'tube' ? 0.3 : 0.7), Math.sin(a) * R * 0.5 * f)
        dummy.scale.setScalar((0.09 + f * 0.14) * 1.8); dummy.updateMatrix(); pm.setMatrixAt(k, dummy.matrix)
      }
      if (pm.count > 0) pm.instanceMatrix.needsUpdate = true
      if (puffMat.current) { puffMat.current.color.set(sm >= Math.max(st, gz) ? readable(str(s, 'smc') ?? '#dddddd', 0.82) : st >= gz ? '#ffffff' : '#6f808f'); puffMat.current.opacity = 0.3 + 0.35 * pf }
    }
    const et = Math.min(1, num(s, 'et')) // vết ăn mòn: vòng mờ trên thành kính, đậm dần theo et
    if (etchG.current) { etchG.current.visible = et > 0.02; etchG.current.children.forEach((m, k) => { ((m as Mesh).material as MeshBasicMaterial).opacity = Math.min(0.75, 0.15 + 0.6 * et) * (k === 1 ? 0.8 : 1) }) }
    const foamOn = on && sk === 'foam', fh = BOTTOM + INNER * (0.12 + 0.62 * sa) // khối than xốp phồng lên theo sa, không vượt miệng bình
    if (foamM.current && foamCap.current) {
      foamM.current.visible = foamCap.current.visible = foamOn
      if (foamOn) { foamM.current.position.y = (BOTTOM + fh) / 2; foamM.current.scale.set(R * 0.72, Math.max(0.02, fh - BOTTOM), R * 0.72); foamCap.current.position.y = fh; foamCap.current.scale.set(R * 0.72, 0.16 + 0.1 * sa, R * 0.72); foamMat.current?.color.set(col); (foamCap.current.material as MeshStandardMaterial).color.set(col) }
    }
    const fs = Math.min(1, num(s, 'fs')), fr = froth.current // bọt sủi mặt chất lỏng, thấp, nằm TRONG bình
    if (fr) {
      fr.count = fs > 0.02 ? 12 : 0; fr.visible = fr.count > 0
      for (let k = 0; k < fr.count; k++) { const a = k * 2.4 + t * 0.6, rr = R * 0.75 * (((k * 0.618) % 1) ** 0.5); dummy.position.set(Math.cos(a) * rr, Math.min(BOTTOM + INNER * 0.95, BOTTOM + h + 0.05 + ((k * 0.382 + t * 0.3) % 1) * 0.3 * fs), Math.sin(a) * rr); dummy.scale.setScalar(0.05 + 0.05 * ((k * 7) % 3) / 3); dummy.updateMatrix(); fr.setMatrixAt(k, dummy.matrix) }
      if (fr.count > 0) fr.instanceMatrix.needsUpdate = true
    }
    const ga = Math.min(1, num(s, 'ga')) // khí trong bình (gc = màu, ga = độ đậm): khối khí mờ từ mặt chất lỏng lên miệng, KHÔNG che chất lỏng
    if (gasFill.current) {
      const g0 = BOTTOM + (str(s, 'lq') ? h : 0), g1 = BOTTOM + INNER * 0.99, flask = kind === 'flask', gb = flask ? Math.min(g1, 1.6) : g1 // bình tam giác: thân loe (xấp xỉ trụ ở bán kính giữa đoạn) + cổ hẹp riêng
      const rAt = (y: number) => (y < 1.1 ? 0.7 - ((Math.max(y, 0.24) - 0.24) / 0.86) * 0.2 : 0.5 - ((y - 1.1) / 0.5) * 0.24) - 0.06
      const on2 = ga > 0.02 && Boolean(str(s, 'gc'))
      gasFill.current.visible = on2 && gb > g0 + 0.05
      gasFill.current.position.y = (g0 + gb) / 2; const rg = flask ? rAt((g0 + gb) / 2) : R * 0.97; gasFill.current.scale.set(rg, Math.max(0.01, gb - g0), rg)
      if (gasNeck.current) { const n0 = Math.max(g0, 1.6); gasNeck.current.visible = on2 && flask && g1 > n0 + 0.03; gasNeck.current.position.y = (n0 + g1) / 2; gasNeck.current.scale.set(0.17, Math.max(0.01, g1 - n0), 0.17) }
      gasMaterial.color.set(str(s, 'gc') ?? '#c9d44a'); gasMaterial.opacity = 0.1 + 0.4 * ga
    }
    const mir = Math.min(1, num(s, 'mir')) // gương bạc bám thành ống: lớp kim loại mỏng sát thành, đậm theo mir
    if (mirror.current && mirrorMat.current) {
      mirror.current.visible = mir > 0.02 && h > 0.05
      mirror.current.position.y = BOTTOM + 0.3 + (h - 0.3) / 2; mirror.current.scale.set(R * 0.985, Math.max(0.01, h - 0.3), R * 0.985)
      mirrorMat.current.opacity = 0.35 + 0.6 * mir
    }
    const fl = Math.min(1, num(s, 'fl')) // lửa cháy TRONG bình (không phải đèn cồn): nhỏ, trên mẫu rắn hoặc mặt chất lỏng, cao ≤ 0,28 chiều cao trong
    if (burn.current) {
      burn.current.visible = fl > 0.02
      const base = on && sk === 'lump' ? (sp === 'hang' ? 1.0 + size * 0.28 : BOTTOM + size * 1.1) : BOTTOM + (str(s, 'lq') ? h : 0.02)
      const hF = Math.min(0.28 * INNER, Math.max(0.12, BOTTOM + INNER * 0.97 - base - 0.05)), f = 1 + Math.sin(t * 22) * 0.06
      burn.current.position.y = base; burn.current.scale.set(1.2 * (0.7 + 0.3 * fl), (hF / 0.58) * f * fl, 1.2 * (0.7 + 0.3 * fl))
      burnMat.current?.color.set(str(s, 'flc') ?? '#ff9d2e'); burnMid.current?.color.set('#fff0a8')
    }
    const lamp = Math.min(1, num(s, 'lamp') / 0.6), ht = Math.min(1, num(s, 'ht'))
    rise.current += (lamp * (kind === 'tube' ? 1.1 : 0.62) - rise.current) * (frozen ? 1 : 1 - Math.exp(-6 * delta)) // bình nâng lên khi hơ (ống nghiệm lên kẹp, cốc lên kiềng)
    if (lift.current) lift.current.position.y = rise.current
    if ((lamp > 0.6) !== lampOnRef.current) { lampOnRef.current = lamp > 0.6; setLampOn(lampOnRef.current) } // nhãn 'Đèn cồn' chỉ hiện khi đèn đã vào vị trí
    if (lampBody.current) { lampBody.current.visible = lamp > 0.02; lampBody.current.position.x = (1 - Math.min(1, lamp * 2)) * 1.1 } // đèn đưa vào từ xa (như 2D), tới chỗ rồi mới có lửa
    if (flame.current) {
      const f = 1 + Math.sin(t * 22) * 0.05, hF = Math.max(0.04, (rise.current - 0.28 * LS) / (0.58 * LS)) // đỉnh lửa chạm đáy bình (không vào chất lỏng)
      flame.current.visible = lamp > 0.5
      flame.current.scale.set(1.9 * (0.8 + 0.2 * lamp), LS * hF * f, 1.9 * (0.8 + 0.2 * lamp)) // lửa rộng gần gấp đôi để thấy ở khung nhỏ
      if (flameMat.current) flameMat.current.opacity = 0.55 + 0.3 * lamp
    }
    if (glow.current && glowMat.current) { // nhiệt tỏa ra (ht): quầng ấm mờ quanh vật rắn/miệng bình
      glow.current.visible = ht > 0.02
      glow.current.position.set(0, BOTTOM + h + 0.12, 0); glow.current.scale.set(R * 1.1, 0.22 + 0.2 * ht, R * 1.1)
      glowMat.current.opacity = 0.05 + 0.18 * ht
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <group ref={flame} position={[0, 0.28 * LS, 0]} visible={false}>
        <mesh geometry={FLAME} renderOrder={7}><meshBasicMaterial ref={flameMat} color="#ff9d2e" transparent opacity={0.8} depthWrite={false} depthTest={false} /></mesh>
        <mesh geometry={FLAME} scale={[0.62, 0.7, 0.62]} renderOrder={8}><meshBasicMaterial color="#ffe36b" transparent opacity={0.95} depthWrite={false} depthTest={false} /></mesh>
        <mesh geometry={FLAME} scale={[0.34, 0.32, 0.34]} renderOrder={9}><meshBasicMaterial color="#4f86e6" transparent opacity={0.95} depthWrite={false} depthTest={false} /></mesh>
      </group>
      {hasLamp && (
        <group ref={lampBody} visible={false} scale={LS}>
          {(kind === 'beaker' || kind === 'flask') && ( // kiềng ba chân + lưới amiăng đỡ cốc phía trên đèn
            <group>
              {[0, 2.094, 4.189].map((a) => <mesh key={a} position={[Math.cos(a) * 0.5, 0.25, Math.sin(a) * 0.5]}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /><meshStandardMaterial color="#4b5258" metalness={0.4} /></mesh>)}
              <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.55, 0.55, 0.025, 24]} /><meshStandardMaterial color="#8a9096" metalness={0.3} roughness={0.7} /></mesh>
            </group>
          )}
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.19, 0.19, 0.2, 20]} /><meshStandardMaterial color="#c4dce1" /></mesh>
          <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.04, 0.05, 0.08, 10]} /><meshStandardMaterial color="#67635a" metalness={0.3} /></mesh>
        </group>
      )}
      {hasLamp && i === 0 && lampOn && <Tag text="Đèn cồn" position={[-0.95, 0.2, 0.3]} />}
      {hasLamp && kind === 'tube' && ( // giá đỡ: cột gỗ phía sau + kẹp giữ ống ở 2/3 chiều cao (cột đứng yên, kẹp nâng cùng ống)
        <mesh position={[0.75, 1.3, -0.05]}><cylinderGeometry args={[0.022, 0.022, 2.6, 10]} /><meshStandardMaterial color="#7a5a3a" roughness={0.8} /></mesh>
      )}
      <group ref={lift}>
        {hasLamp && kind === 'tube' && (
          <group position={[0, 1.8, 0]}>
            <mesh position={[0.37, 0, -0.03]}><boxGeometry args={[0.8, 0.045, 0.045]} /><meshStandardMaterial color="#7a5a3a" roughness={0.8} /></mesh>
            <mesh><boxGeometry args={[0.14, 0.1, 0.14]} /><meshStandardMaterial color="#5a3f26" roughness={0.8} /></mesh>
          </group>
        )}
      <mesh name="glass3d" renderOrder={3}>
        <latheGeometry args={[profile, 32]} />
        <primitive object={inkGlass} attach="material" />
      </mesh>
      {/* shortcut: dung dịch là hình trụ (đáy ống không tròn), nâng cấp khi cần đúng đáy */}
      <mesh ref={liquid} renderOrder={2} material={liquidMaterial}>
        <cylinderGeometry args={[1, 1, 1, 32]} />
      </mesh>
      <mesh ref={precipEdge} renderOrder={1}><cylinderGeometry args={[1, 1, 1, 32]} /><meshBasicMaterial color="#4c5d69" transparent opacity={0.65} side={BackSide} depthWrite={false} /></mesh>
      <mesh ref={milkEdge} renderOrder={1} visible={false}><cylinderGeometry args={[1, 1, 1, 32]} /><meshBasicMaterial color="#44566a" transparent opacity={0.92} side={BackSide} depthWrite={false} /></mesh>
      <mesh ref={surfHi} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6} visible={false}><ringGeometry args={[0.8, 0.9, 40]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} depthWrite={false} side={DoubleSide} /></mesh>
      <instancedMesh ref={motes} args={[undefined, undefined, 20]} count={0} frustumCulled={false} renderOrder={5}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} depthWrite={false} /></instancedMesh>
      <mesh ref={surfLine} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6} visible={false}><ringGeometry args={[0.9, 1, 40]} /><meshBasicMaterial color="#15212a" transparent opacity={0.55} depthWrite={false} side={DoubleSide} /></mesh>
      <mesh ref={pTop} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6} visible={false}><ringGeometry args={[0.86, 1, 40]} /><meshBasicMaterial color="#587b96" transparent opacity={0.85} depthWrite={false} side={DoubleSide} /></mesh>
      <mesh ref={liquidCap} renderOrder={2} visible={false} material={liquidMaterial}>
        <sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh ref={precip} visible={false} material={precipMaterial} renderOrder={3}>
        <cylinderGeometry args={[1, 1, 1, 24]} />
      </mesh>
      <mesh ref={precipCap} visible={false} material={precipMaterial} renderOrder={3}>
        <sphereGeometry args={[1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh ref={gasFill} visible={false} renderOrder={2} material={gasMaterial}><cylinderGeometry args={[1, 1, 1, 24, 1, true]} /></mesh>
      {kind === 'flask' && <mesh ref={gasNeck} visible={false} renderOrder={2} material={gasMaterial}><cylinderGeometry args={[1, 1, 1, 16, 1, true]} /></mesh>}
      <mesh ref={mirror} visible={false} renderOrder={3}><cylinderGeometry args={[1, 1, 1, 24, 1, true]} /><meshStandardMaterial ref={mirrorMat} color="#e4e8ee" envMap={env} envMapIntensity={1.4} metalness={0.95} roughness={0.12} transparent opacity={0.6} depthWrite={false} side={DoubleSide} /></mesh>
      <group ref={burn} visible={false}>
        <mesh geometry={FLAME} renderOrder={7}><meshBasicMaterial ref={burnMat} color="#5aa8ff" transparent opacity={0.8} depthWrite={false} depthTest={false} /></mesh>
        <mesh geometry={FLAME} scale={[0.6, 0.7, 0.6]} renderOrder={8}><meshBasicMaterial ref={burnMid} color="#fff0a8" transparent opacity={0.9} depthWrite={false} depthTest={false} /></mesh>
      </group>
      <mesh ref={rod} visible={false}>
        <cylinderGeometry args={[0.04, 0.04, 1, 10]} />
        <meshStandardMaterial ref={rodMat} emissiveIntensity={0.15} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh ref={coat} visible={false}>
        <cylinderGeometry args={[0.06, 0.06, 1, 10]} />
        <meshStandardMaterial ref={coatMat} transparent roughness={0.2} metalness={0.85} envMap={env} envMapIntensity={1.1} emissiveIntensity={0.5} />
      </mesh>
      <mesh ref={heap} visible={false}>
        <sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial ref={heapMat} emissiveIntensity={0.15} roughness={0.9} />
      </mesh>
      <mesh ref={solid} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial ref={solidMat} emissiveIntensity={0.15} metalness={0.38} roughness={0.37} />
      </mesh>
      <Handling scene={scene} i={i} kind={kind} itemId={itemId} getState={getState} getP={getP} q={q} />
      <Thermometer getState={getState} i={i} r={R} base={BOTTOM} inner={INNER} />
      <mesh ref={solidEdge} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#3b4651" side={BackSide} />
      </mesh>
      <mesh ref={heapEdge} visible={false}>
        <sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#3b4651" side={BackSide} />
      </mesh>
      <mesh ref={glow} visible={false} renderOrder={5}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial ref={glowMat} color="#ffb066" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={layer} visible={false} renderOrder={2}>
        <cylinderGeometry args={[R, R, 1, 32]} />
        <meshStandardMaterial ref={layerMat} transparent opacity={0.9} depthWrite={false} />
      </mesh>
      <mesh ref={glow2} visible={false} renderOrder={5}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial ref={glow2Mat} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <group ref={etchG} visible={false}>
        {[0.3, 0.5, 0.68].map((f) => <mesh key={f} position={[0, BOTTOM + INNER * f, 0]} renderOrder={4}><cylinderGeometry args={[R * 1.005, R * 1.005, 0.14, 20, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.4} side={DoubleSide} depthWrite={false} /></mesh>)}
      </group>
      <mesh ref={foamM} visible={false}><cylinderGeometry args={[1, 1, 1, 16]} /><meshStandardMaterial ref={foamMat} color="#111111" roughness={0.95} /></mesh>
      <mesh ref={foamCap} visible={false}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#111111" roughness={0.95} /></mesh>
      <instancedMesh ref={froth} args={[undefined, undefined, 12]} count={0} frustumCulled={false} renderOrder={5}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#f4f7fa" roughness={0.25} transparent opacity={0.92} /></instancedMesh>
      <instancedMesh ref={puffs} args={[undefined, undefined, MAX_PUFFS]} count={0} frustumCulled={false} renderOrder={5}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial ref={puffMat} transparent opacity={0.3} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={pgr} args={[undefined, undefined, 36]} count={0} visible={false} frustumCulled={false} renderOrder={3}>
        <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial ref={pgrMat} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={bubbleRing} args={[undefined, undefined, MAX_BUBBLES]} count={0} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#3b4651" side={BackSide} transparent opacity={0.7} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={bubbles} args={[undefined, undefined, MAX_BUBBLES]} count={0} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial ref={bubbleMat} transparent opacity={0.85} roughness={0.24} />
      </instancedMesh>
      </group>
    </group>
  )
}

