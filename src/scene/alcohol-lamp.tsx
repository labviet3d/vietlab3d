import { useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group, MeshBasicMaterial, PointLight } from 'three'
import { flameBase, flameHeight, flameLevel, flameScale, lampOffset, tubeBase } from './playback'

export function AlcoholLamp({ tempC, tube }: { tempC: number; tube: RefObject<Group | null> }) {
  const lamp = useRef<Group>(null)
  const flame = useRef<Group>(null)
  const outer = useRef<MeshBasicMaterial>(null)
  const light = useRef<PointLight>(null)
  const level = flameLevel(tempC)

  useFrame(({ clock }) => {
    if (!lamp.current || !tube.current) return
    const y = tube.current.position.y
    lamp.current.position.x = lampOffset(y)
    if (!flame.current || !outer.current || !light.current) return
    const flicker = 1 + Math.sin(clock.elapsedTime * 22) * 0.065
    const clearance = Math.max(0, (y + tubeBase - flameBase - 0.01) / flameHeight)
    const scale = Math.min(flameScale(level) * flicker, clearance)
    flame.current.visible = scale > 0
    flame.current.scale.set(0.65 + 0.35 * level, scale, 0.65 + 0.35 * level)
    outer.current.opacity = (0.5 + level * 0.45) * flicker
    light.current.intensity = level * scale * 0.65
  })

  return (
    <group ref={lamp} position={[0.78, 0, 0]}>
      <mesh position={[0, 0.105, 0]} scale={[0.25, 0.105, 0.25]}>
        <sphereGeometry args={[1, 20, 12]} />
        <meshPhysicalMaterial color="#a2bdc5" transparent opacity={0.42} depthWrite={false} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.19, 0.15, 0.1, 20]} />
        <meshStandardMaterial color="#c4dce1" />
      </mesh>
      <mesh position={[0, 0.208, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.055, 16]} />
        <meshStandardMaterial color="#67635a" metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.251, 0]}>
        <cylinderGeometry args={[0.023, 0.025, 0.05, 8]} />
        <meshStandardMaterial color="#403831" />
      </mesh>
      {level > 0 && <group position={[0, flameBase, 0]} ref={flame} visible={false}>
        <mesh position={[0, flameHeight / 2, 0]}>
          <coneGeometry args={[0.062, flameHeight, 12]} />
          <meshBasicMaterial ref={outer} color="#ff9b34" toneMapped={false} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.049, 0]} renderOrder={1}>
          <coneGeometry args={[0.032, 0.098, 10]} />
          <meshBasicMaterial color="#b9eaff" toneMapped={false} depthTest={false} depthWrite={false} transparent opacity={0.92} />
        </mesh>
        <pointLight ref={light} position={[0, 0.12, 0]} color="#ffb56c" distance={1.3} />
      </group>}
    </group>
  )
}
