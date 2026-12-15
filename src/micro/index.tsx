import { Html, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { DynamicDrawUsage, Object3D } from 'three'
import type { InstancedMesh, MeshStandardMaterial, PerspectiveCamera as Camera } from 'three'
import type { ReactionInput } from '../contract'
import { METALS } from '../data/metals'
import { computeReaction } from '../scene/compute'

const side = 8
const spacing = 0.43
const surface = -1.2
const bounds = 1.7
const top = 1.65
const lifetime = 1.35
const barPixels = 56

function atomCoordinate(index: number) {
  return (index - (side - 1) / 2) * spacing
}

function sampleIon() {
  return {
    x: (Math.random() * 2 - 1) * bounds,
    y: surface + Math.random() * (top - surface),
    z: (Math.random() * 2 - 1) * bounds,
    vx: Math.random() * 2 - 1,
    vy: Math.random() * 2 - 1,
    vz: Math.random() * 2 - 1,
  }
}

function Particles({ input }: { input: ReactionInput }) {
  const metal = METALS[input.metal ?? 'Zn']
  const state = useMemo(() => computeReaction(input), [input])
  const concentration = Math.min(3, Math.max(0.1, input.cHCl || 0.1))
  const ionCount = Math.round(8 + 54 * (concentration - 0.1) / 2.9)
  const thermalSpeed = 0.55 + 1.35 * (Math.min(80, Math.max(20, input.tempC || 20)) - 20) / 60
  const ions = useMemo(() => Array.from({ length: 2 * ionCount }, sampleIon), [ionCount])
  const scratch = useMemo(() => new Object3D(), [])
  const clock = useRef(0)
  const nextCollision = useRef(0)
  const sample = useRef({ age: lifetime, x: 0, z: 0 })
  const lattice = useRef<InstancedMesh>(null)
  const protons = useRef<InstancedMesh>(null)
  const chloride = useRef<InstancedMesh>(null)
  const electrons = useRef<InstancedMesh>(null)
  const hydrogen = useRef<InstancedMesh>(null)
  const hydrogenMaterial = useRef<MeshStandardMaterial>(null)
  const metalIon = useRef<InstancedMesh>(null)
  const camera = useRef<Camera>(null)
  const scaleLabel = useRef<HTMLSpanElement>(null)
  const scaleTenths = useRef(-1)
  const scaleFormatter = useMemo(() => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }), [])

  function place(mesh: InstancedMesh, index: number, x: number, y: number, z: number) {
    scratch.position.set(x, y, z)
    scratch.updateMatrix()
    mesh.setMatrixAt(index, scratch.matrix)
  }

  useFrame(({ size }, frameDelta) => {
    const atoms = lattice.current
    const h = protons.current
    const cl = chloride.current
    const e = electrons.current
    const h2 = hydrogen.current
    const cation = metalIon.current
    if (!atoms || !h || !cl || !e || !h2 || !cation) return

    const delta = Math.min(frameDelta, 0.05)
    clock.current += delta
    const { nH2, znRemainingFrac } = state.progressAt(clock.current)
    const event = sample.current
    event.age += delta

    atoms.count = Math.ceil(side ** 2 * znRemainingFrac)
    for (let i = 0; i < atoms.count; i++) {
      place(atoms, i, atomCoordinate(i % side), surface, atomCoordinate(Math.floor(i / side)))
    }

    const acidRemainingFrac = Math.max(0, 1 - 2 * nH2 / state.nHCl)
    h.count = Math.ceil(ionCount * acidRemainingFrac)
    for (let i = 0; i < ions.length; i++) {
      const ion = ions[i]
      const isProton = i < ionCount
      if (isProton && i >= h.count) continue
      ion.x += ion.vx * thermalSpeed * delta
      ion.y += ion.vy * thermalSpeed * delta
      ion.z += ion.vz * thermalSpeed * delta
      if (Math.abs(ion.x) > bounds) {
        ion.x = Math.sign(ion.x) * bounds
        ion.vx *= -1
      }
      if (Math.abs(ion.z) > bounds) {
        ion.z = Math.sign(ion.z) * bounds
        ion.vz *= -1
      }
      if (ion.y > top) {
        ion.y = top
        ion.vy = -Math.abs(ion.vy)
      }
      const floor = surface + 0.22
      if (ion.y < floor) {
        ion.y = floor
        ion.vy = Math.abs(ion.vy)
        const column = Math.round(ion.x / spacing + (side - 1) / 2)
        const row = Math.round(ion.z / spacing + (side - 1) / 2)
        const hitsMetal = row >= 0 && row < side && column >= 0 && column < side
          && row * side + column < atoms.count
        if (isProton && hitsMetal && state.reacts && nH2 < state.nH2Max
          && event.age >= lifetime && clock.current >= nextCollision.current) {
          event.age = 0
          event.x = atomCoordinate(column)
          event.z = atomCoordinate(row)
          nextCollision.current = clock.current + lifetime + (1 - state.rate) * 1.8
          ion.y = top
          ion.vy = -Math.abs(ion.vy)
        }
      }
      place(isProton ? h : cl, isProton ? i : i - ionCount, ion.x, ion.y, ion.z)
    }

    const active = event.age < lifetime
    const transfer = 0.42
    const bonding = 0.64
    const flight = Math.max(0, event.age - bonding)
    e.count = active && event.age < transfer ? 2 : 0
    h2.count = active ? 2 : 0
    cation.count = 0
    if (active) {
      const dissolution = Math.max(0, event.age - transfer)
      cation.count = dissolution > 0 ? 1 : 0
      place(cation, 0, event.x - dissolution * 0.58, surface + dissolution * 0.92, event.z)
      hydrogenMaterial.current?.color.setHex(event.age < transfer ? 0xe04b38 : 0xffe1a1)
      const separation = 0.072 + 0.17 * (1 - Math.min(1, dissolution / (bonding - transfer)))
      for (let i = 0; i < 2; i++) {
        const offset = (i === 0 ? -1 : 1) * separation
        if (e.count > 0) {
          const part = event.age / transfer
          place(e, i, event.x + offset * part, surface + 0.14 + part * 0.41, event.z)
        }
        place(h2, i, event.x + offset, surface + 0.55 + flight * 2.5, event.z)
      }
    }

    atoms.instanceMatrix.needsUpdate = h.instanceMatrix.needsUpdate = cl.instanceMatrix.needsUpdate = true
    e.instanceMatrix.needsUpdate = h2.instanceMatrix.needsUpdate = cation.instanceMatrix.needsUpdate = true

    if (camera.current && scaleLabel.current && size.height > 0) {
      const view = camera.current
      const distance = Math.hypot(view.position.x, view.position.y - 0.2, view.position.z)
      const tenths = Math.max(1, Math.round(20 * distance * Math.tan(view.fov * Math.PI / 360) * barPixels / size.height))
      if (tenths !== scaleTenths.current) {
        scaleLabel.current.textContent = `~${scaleFormatter.format(tenths / 10)} nm`
        scaleTenths.current = tenths
      }
    }
  })

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault position={[5, 3.1, 5]} fov={42} />
      <OrbitControls target={[0, 0.2, 0]} minDistance={4} maxDistance={11} maxPolarAngle={Math.PI / 2} enablePan={false} />
      <color attach="background" args={['#dbf2f9']} />
      <hemisphereLight args={['#ffffff', '#68829a', 2]} />
      <directionalLight position={[4, 5, 2]} intensity={2} />
      <instancedMesh ref={lattice} args={[undefined, undefined, side ** 2]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.19, 10, 8]} />
        <meshStandardMaterial color={metal.solidColor} />
      </instancedMesh>
      <instancedMesh ref={protons} args={[undefined, undefined, ionCount]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <meshStandardMaterial color="#e04b38" />
      </instancedMesh>
      <instancedMesh ref={chloride} args={[undefined, undefined, ionCount]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.11, 8, 6]} />
        <meshStandardMaterial color="#26845b" />
      </instancedMesh>
      <instancedMesh ref={electrons} args={[undefined, undefined, 2]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.043, 8, 6]} />
        <meshBasicMaterial color="#2147b8" />
      </instancedMesh>
      <instancedMesh ref={hydrogen} args={[undefined, undefined, 2]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.077, 8, 6]} />
        <meshStandardMaterial ref={hydrogenMaterial} color="#ffe1a1" />
      </instancedMesh>
      <instancedMesh ref={metalIon} args={[undefined, undefined, 1]} count={0} frustumCulled={false} instanceMatrix-usage={DynamicDrawUsage}>
        <sphereGeometry args={[0.145, 10, 8]} />
        <meshStandardMaterial color="#8b60b7" />
      </instancedMesh>
      <Html fullscreen style={{ pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, font: '0.85rem/1.4 system-ui', color: '#173449' }}>
          <div><span style={{ display: 'inline-block', width: barPixels, borderTop: '2px solid' }} /> <span ref={scaleLabel}>~1 nm</span></div>
          <div>Đỏ: ion H⁺ · Xanh lá: ion Cl⁻ · Nguyên tử {metal.symbol}</div>
          <div>{state.reacts ? `Tím: ion ${metal.symbol}²⁺ · Xanh lam: electron · Vàng nhạt: H₂` : 'Cu không nhường electron cho H⁺'}</div>
          <div>Mô hình trực quan hóa để quan sát, không theo đúng tỉ lệ thật.</div>
        </div>
      </Html>
    </>
  )
}

export function Micro({ input }: { input: ReactionInput }) {
  const { metal, form, cHCl, vHCl, mZn, tempC } = input
  return <Particles key={`${metal}/${form}/${cHCl}/${vHCl}/${mZn}/${tempC}`} input={input} />
}
