import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { AlcoholLamp } from './alcohol-lamp'
import { liftDuration, liftHeight, tubeHeight } from './playback'

export function HeatedTube({ tempC, children }: { tempC: number; children: ReactNode }) {
  const tube = useRef<Group>(null)
  const target = tubeHeight(tempC)
  const motion = useRef({ start: target, elapsed: liftDuration })

  useLayoutEffect(() => {
    motion.current.start = tube.current?.position.y ?? target
    motion.current.elapsed = 0
  }, [target])

  useFrame((_, delta) => {
    if (!tube.current || motion.current.elapsed >= liftDuration) return
    motion.current.elapsed += delta
    tube.current.position.y = liftHeight(motion.current.start, target, motion.current.elapsed)
  }, -1)

  return (
    <>
      <AlcoholLamp tempC={tempC} tube={tube} />
      <group ref={tube} position-y={tubeHeight(20)}>
        {children}
        <group position={[0, 1.8, 0]}>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[0.12, 0, side * 0.354]}>
                <boxGeometry args={[0.54, 0.1, 0.10]} />
                <meshStandardMaterial color="#b98450" roughness={0.78} />
              </mesh>
              <mesh position={[0.80, 0, side * 0.255]} rotation={[0, side * 0.21, 0]}>
                <boxGeometry args={[0.94, 0.087, 0.115]} />
                <meshStandardMaterial color="#c1996c" roughness={0.78} />
              </mesh>
            </group>
          ))}
          <mesh position={[0.42, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.73, 12]} />
            <meshStandardMaterial color="#777b80" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0.47, 0, 0]}>
            <torusGeometry args={[0.068, 0.012, 6, 12]} />
            <meshStandardMaterial color="#777b80" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </>
  )
}
