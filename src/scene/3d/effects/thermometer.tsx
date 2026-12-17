// Khóa `tp` (nhiệt kế, °C): cột đỏ cao theo (tp+10)/110 như bản 2D; số hiển thị bằng nhãn vẽ lên canvas 2D (không cần DOM/phông ngoài).
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CanvasTexture } from 'three'
import type { Group, Mesh, Sprite } from 'three'
import { num } from '../util'

export function Thermometer({ getState, i, r, base, inner }: { getState: (i: number) => Record<string, unknown>; i: number; r: number; base: number; inner: number }) {
  const group = useRef<Group>(null), col = useRef<Mesh>(null), sprite = useRef<Sprite>(null), shown = useRef('')
  const len = inner + 0.3
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 56
    return { canvas, texture: new CanvasTexture(canvas) }
  }, [])
  useFrame(() => {
    const s = getState(i), has = 'tp' in s, tp = num(s, 'tp')
    if (group.current) group.current.visible = has
    if (!has) return
    const hh = Math.max(0.01, len * Math.min(1, Math.max(0, (tp + 10) / 110)))
    if (col.current) { col.current.scale.y = hh; col.current.position.y = base + 0.1 + hh / 2 }
    const t = `${Math.round(tp)} °C`
    if (t !== shown.current && sprite.current) { // chỉ vẽ lại nhãn khi số làm tròn đổi
      shown.current = t
      const c = canvas.getContext('2d')
      if (c) {
        c.clearRect(0, 0, 160, 56); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, 0, 160, 56)
        c.strokeStyle = '#6b7b8a'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 157, 53)
        c.fillStyle = '#16314d'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 80, 29)
        texture.needsUpdate = true
      }
    }
  })
  return (
    <group ref={group} visible={false} position={[r * 0.55, 0, r * 0.35]}>
      <mesh position={[0, base + 0.1 + len / 2, 0]}><cylinderGeometry args={[0.035, 0.035, len, 10]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} /></mesh>
      <mesh ref={col}><cylinderGeometry args={[0.016, 0.016, 1, 8]} /><meshBasicMaterial color="#d9342b" /></mesh>
      <mesh position={[0, base + 0.1, 0]}><sphereGeometry args={[0.065, 12, 8]} /><meshBasicMaterial color="#d9342b" /></mesh>
      <sprite ref={sprite} position={[0.32, base + inner + 0.2, 0]} scale={[0.5, 0.175, 1]}><spriteMaterial map={texture} depthTest={false} transparent /></sprite>
    </group>
  )
}
