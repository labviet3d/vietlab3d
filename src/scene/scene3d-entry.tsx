// Cầu nối v0 giữa hợp đồng (contract.ts) và Scene3D hiện có. `state`, `size`, `reducedMotion` CHƯA được dùng — bộ máy mới (src/scene/3d/) sẽ dùng.
import { useEffect, useRef } from 'react'
import type { Scene } from '../contract'
import scenes from '../data/scenes.json'
import type { SceneProps } from './contract'
import { Scene3D } from './scene3d'

const SCENES = scenes as unknown as Record<string, Scene>

export default function Scene3DEntry({ itemId, progress, onReady }: SceneProps) {
  const scene = SCENES[itemId]
  const pRef = useRef(0)
  pRef.current = scene ? Math.min(1, Math.max(0, progress)) * (scene.ph.length - 1) : 0
  useEffect(() => { onReady?.() }, [onReady])
  return scene ? <Scene3D scene={scene} pRef={pRef} /> : null
}
