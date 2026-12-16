import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Object3D, PerspectiveCamera, Vector2 } from 'three'
import type { Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import type { ReactionInput, ReactionState } from '../contract'
import { BROWN_NO2, COLORLESS_SOLUTION, CU_RANGES } from '../data/experiments'
import { nitricCases, nitricPhaseEvent } from './cases'
import type { NitricPhase, NitricPhaseUpdate } from './cases'
import { METALS } from '../data/metals'
import { computeReaction } from './compute'
import { dropDuration, dropStagger, grainHeight, makeGrains } from './grains'
import { HeatedTube } from './tube-clamp'
import { dropKey, playbackSpeed, reactionKey, showsAlcoholLamp, startPhase, tubeBase } from './playback'
import { replayReactionEvent } from './replay'

export const glassProfile = [
  [0, 0.06], [0.17, 0.09], [0.3, 0.21], [0.36, 0.39],
  [0.36, 2.62], [0.39, 2.66], [0.33, 2.66], [0.32, 2.62],
  [0.32, 0.39], [0.27, 0.24], [0.14, 0.13], [0, 0.11],
].map(([radius, height]) => new Vector2(radius, height))

const nailProfile = [[0, -1], [0.55, -0.75], [0.55, 0.82], [1, 0.82], [1, 1], [0, 1]]
  .map(([radius, height]) => new Vector2(radius, height))

const maxBubbles = 24
const liquidProfile = [
  new Vector2(0, 0.13), new Vector2(0.14, 0.15),
  new Vector2(0.26, 0.25), new Vector2(0.31, 0.39),
  new Vector2(0.31, 1), new Vector2(0, 1),
]

function TestTube({ input, nextDrop, state, x = 0 }: { input: ReactionInput; nextDrop: string; state: ReactionState; x?: number }) {
  const id = input.experiment
  const nitric = id && id !== 'metal-hcl' ? id : undefined
  const metal = METALS[nitric ? 'Cu' : input.metal ?? 'Zn']
  const reacts = (nitric ? Boolean(state.gas && state.gas.formula !== 'H2') : metal.reactive) && state.reacts !== false
  const maxGas = state.gas?.nMax ?? state.nH2Max
  const initialColor = useMemo(() => reacts && nitric
    ? state.progressAt(0).solutionColor ?? state.solutionColor : nitric ? COLORLESS_SOLUTION : state.solutionColor, [nitric, reacts, state])
  const elapsed = useRef(0)
  const reactionClock = useRef(0)
  const metalMesh = useRef<InstancedMesh>(null)
  const bubbles = useRef<InstancedMesh>(null)
  const instance = useMemo(() => new Object3D(), [])
  const liquid = useRef<LatheGeometry>(null)
  const meniscus = useRef<Mesh>(null)
  const solution = useRef<MeshStandardMaterial>(null)
  const cloud = useRef<Group>(null)
  const cloudMaterial = useRef<MeshBasicMaterial>(null)
  const lastPhase = useRef<NitricPhase>(undefined)
  const [minVolume, maxVolume] = nitric ? CU_RANGES.vAcid : [10, 100]
  const fill = Math.min(1, Math.max(0, (input.vHCl - minVolume) / (maxVolume - minVolume)))
  const targetTop = 0.55 + 1.65 * fill
  const form = nitric ? 'lump' : input.form ?? 'granule'
  const nail = form === 'lump' && metal.id === 'Fe'
  const grains = useMemo(() => makeGrains(input.mZn, form, metal.id), [input.mZn, form, metal.id])
  const settleTime = dropDuration + (grains.length > 1 ? dropStagger : 0)

  const surface = useRef(targetTop)
  const previousDrop = useRef<string>(undefined)
  const nextReaction = reactionKey(input)

  useLayoutEffect(() => {
    elapsed.current = startPhase(previousDrop.current, nextDrop) === 'drop' ? 0 : settleTime
    previousDrop.current = nextDrop
    reactionClock.current = 0
    lastPhase.current = undefined
  }, [nextDrop, nextReaction, settleTime])

  useFrame((_, delta) => {
    const priorTop = surface.current
    const offset = targetTop - priorTop
    surface.current = Math.abs(offset) < 0.001 ? targetTop : priorTop + offset * (1 - Math.exp(-13 * delta))
    const liquidTop = surface.current
    if (meniscus.current && liquid.current && meniscus.current.position.y !== liquidTop) {
      meniscus.current.position.y = liquidTop
      const positions = liquid.current.attributes.position
      for (let i = 4; i < positions.count; i += liquidProfile.length) {
        positions.setY(i, liquidTop)
        positions.setY(i + 1, liquidTop)
      }
      positions.needsUpdate = true
    }
    const previous = elapsed.current
    elapsed.current += delta
    reactionClock.current += Math.max(0, elapsed.current - Math.max(settleTime, previous)) * playbackSpeed
    const reactionTime = reactionClock.current
    const progress = reacts && reactionTime > 0 ? state.progressAt(reactionTime) : undefined
    const remaining = progress?.znRemainingFrac ?? 1
    const gasFraction = progress && maxGas > 0 ? progress.nH2 / maxGas : 0
    const brown = progress?.brownFrac ?? 0
    if (solution.current) solution.current.color.set(progress?.solutionColor ?? initialColor)
    if (cloud.current && cloudMaterial.current) {
      cloud.current.visible = brown > 0
      cloud.current.scale.setScalar(0.75 + brown * 0.45)
      cloudMaterial.current.opacity = brown * 0.23
    }
    if (nitric) {
      const phase: NitricPhase = !progress ? 'waiting' : gasFraction >= 1 ? 'finished'
        : state.gas?.turnsBrownInAir && brown > 0 ? 'air' : 'reacting'
      if (lastPhase.current !== phase) {
        lastPhase.current = phase
        window.dispatchEvent(new CustomEvent<NitricPhaseUpdate>(nitricPhaseEvent, { detail: { id: nitric, phase } }))
      }
    }
    if (metalMesh.current) {
      metalMesh.current.count = remaining > 0 ? grains.length : 0
      for (let i = 0; i < metalMesh.current.count; i++) {
        const grain = grains[i]
        const shrink = Math.cbrt(remaining * (1 + grain.dissolve * gasFraction * (1 - gasFraction)))
        const bottom = grain.floor + (grain.bottom - grain.floor) * shrink
        instance.position.set(grain.x, grainHeight(elapsed.current - grain.delay, liquidTop, bottom), grain.z)
        instance.rotation.set(0, grain.yaw, nail ? Math.PI / 2 : 0, 'YXZ')
        instance.scale.set(
          (nail ? grain.height : grain.width) * shrink,
          (nail ? grain.width : grain.height) * shrink,
          grain.depth * shrink,
        )
        instance.updateMatrix()
        metalMesh.current.setMatrixAt(i, instance.matrix)
      }
      if (metalMesh.current.count > 0) metalMesh.current.instanceMatrix.needsUpdate = true
    }

    const mesh = bubbles.current
    if (!mesh) return
    mesh.count = progress && progress.nH2 < maxGas ? Math.ceil(state.rate * maxBubbles) : 0
    for (let i = 0; i < mesh.count; i++) {
      const rise = (i * 0.618 + reactionTime * (0.3 + state.rate * 0.5)) % 1
      const angle = i * 2.4 + rise * 2
      const radius = 0.05 + (i % 5) * 0.035
      instance.position.set(
        Math.cos(angle) * radius,
        0.32 + rise * (liquidTop - 0.35),
        Math.sin(angle) * radius,
      )
      instance.rotation.set(0, 0, 0)
      instance.scale.setScalar(0.018 + (i % 4) * 0.004)
      instance.updateMatrix()
      mesh.setMatrixAt(i, instance.matrix)
    }
    if (mesh.count > 0) mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group position={[x, 0, 0]}>
      <mesh renderOrder={3}>
        <latheGeometry args={[glassProfile, 32]} />
        <meshPhysicalMaterial color="#93b4c4" roughness={0.13} clearcoat={0.65} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh renderOrder={2} frustumCulled={false}>
        <latheGeometry ref={liquid} args={[liquidProfile, 32]} />
        <meshStandardMaterial ref={solution} color={initialColor} transparent opacity={0.58} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.66, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <torusGeometry args={[0.36, 0.024, 8, 32]} />
        <meshStandardMaterial color="#6c919f" roughness={0.2} />
      </mesh>
      <mesh ref={meniscus} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <torusGeometry args={[0.307, 0.011, 6, 32]} />
        <meshBasicMaterial color="#5c8e9d" transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <instancedMesh ref={metalMesh} args={[undefined, undefined, grains.length]} count={0} frustumCulled={false}>
        {nail ? <latheGeometry args={[nailProfile, 6]} /> : form === 'lump'
          ? <boxGeometry args={[2, 2, 2]} /> : <icosahedronGeometry args={[1, 0]} />}
        <meshStandardMaterial color={metal.solidColor} metalness={0.38} roughness={0.37} />
      </instancedMesh>
      <instancedMesh ref={bubbles} args={[undefined, undefined, maxBubbles]} count={0} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color={state.gas?.formula === 'NO2' ? BROWN_NO2 : nitric ? '#bbc5c8' : '#8db8c9'} transparent opacity={state.gas?.formula === 'NO' ? 0.55 : 1} roughness={0.24} />
      </instancedMesh>
      {nitric && <group ref={cloud} position={[0, 2.83, 0]} visible={false}>
        <mesh scale={[0.31, 0.19, 0.23]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial ref={cloudMaterial} color={BROWN_NO2} transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>}
    </group>
  )
}

function TubeShadow({ x = 0 }: { x?: number }) {
  return (
    <mesh position={[x, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.36, 32]} />
      <meshBasicMaterial color="#53616a" transparent opacity={0.22} depthWrite={false} />
    </mesh>
  )
}

export function Lab({ input }: { input: ReactionInput }) {
  const [replay, setReplay] = useState(0)
  const setDpr = useThree((state) => state.setDpr)
  const camera = useThree((state) => state.camera)
  const { width, height } = useThree((state) => state.size)
  const scenarios = useMemo(() => nitricCases(input), [input])
  const compare = scenarios.length === 2
  const heated = showsAlcoholLamp(input.experiment)
  const nextDrop = dropKey(input, replay)
  const hclState = useMemo(() => showsAlcoholLamp(input.experiment) ? computeReaction(input) : undefined, [input])

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || width === 0 || height === 0) return
    const halfWidth = compare ? 2.1 : heated ? 1.55 : 0.85
    const distance = Math.max(5.2, halfWidth / (Math.tan(camera.fov * Math.PI / 360) * width / height))
    camera.position.set(heated ? -0.65 : 0, heated ? 2.45 : 1.85, distance)
  }, [camera, compare, heated, width, height])

  useEffect(() => {
    setDpr([1, 1.5])
    const restart = () => setReplay((count) => count + 1)
    window.addEventListener(replayReactionEvent, restart)
    return () => window.removeEventListener(replayReactionEvent, restart)
  }, [setDpr])

  return (
    <>
      <color attach="background" args={['#e2edf0']} />
      <hemisphereLight args={['#f8fcff', '#9ca8a8', 2.25]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh position={[0, -0.17, 0]}>
        <boxGeometry args={[5, 0.34, 3.6]} />
        <meshStandardMaterial color="#d3c2aa" roughness={0.72} />
      </mesh>
      {hclState && <>
        <TubeShadow />
        <HeatedTube tempC={input.tempC}>
          <TestTube input={input} nextDrop={nextDrop} state={hclState} />
        </HeatedTube>
      </>}
      {scenarios.map(({ id, state }, index) => {
        const x = compare ? (index === 0 ? -1.15 : 1.15) : 0
        return (
          <group key={id}>
            <TubeShadow x={x} />
            <group position-y={-tubeBase}>
              <TestTube input={compare ? { ...input, experiment: id } : input} nextDrop={nextDrop} state={state} x={x} />
            </group>
          </group>
        )
      })}
      <OrbitControls target={[0, heated ? 1.68 : 1.43, 0]} makeDefault minDistance={3.6} maxDistance={Math.max(10, 5 * height / Math.max(1, width))} maxPolarAngle={Math.PI / 2} />
    </>
  )
}
