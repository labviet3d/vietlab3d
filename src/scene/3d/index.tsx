import type { Scene } from '../../contract'
import scenes from '../../data/scenes.json'
import type { SceneProps } from '../contract'
import { Engine } from './engine'

const SCENES = scenes as unknown as Record<string, Scene>

/** Bộ vẽ 3D theo hợp đồng (SceneComponent). Mặc định export để `lazy(load3D)` dùng. */
export default function Scene3D(props: SceneProps) {
  const scene = SCENES[props.itemId]
  return scene ? <Engine scene={scene} props={props} /> : null
}
