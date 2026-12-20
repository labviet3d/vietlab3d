import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

/** Mặt bàn gọn: vệt gỗ be mờ dần ra mép (không còn khối bìa dày chiếm ~25% khung); bóng dưới chân do ContactShadows. */
export function Table({ w, d = 1.9 }: { w: number; d?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!
    const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(214,196,170,0.95)'); g.addColorStop(0.6, 'rgba(214,196,170,0.75)'); g.addColorStop(1, 'rgba(214,196,170,0)')
    x.fillStyle = g; x.fillRect(0, 0, 128, 128)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[w, d]} /><meshBasicMaterial map={tex} transparent depthWrite={false} /></mesh>
}
