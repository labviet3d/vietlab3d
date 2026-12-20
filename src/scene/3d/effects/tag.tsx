// Nhãn dụng cụ trong cảnh 3D ('Đèn cồn', 'Giá đỡ': cùng chữ với chip 2D): sprite vẽ từ canvas 2D, luôn hướng về camera, không phụ thuộc DOM.
import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

export function Tag({ text, position, h = 0.32 }: { text: string; position: [number, number, number]; h?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'), W = 320, H = 96, x = c.getContext('2d')!
    c.width = W; c.height = H
    x.font = '700 46px system-ui, sans-serif'; const w = Math.min(W - 8, x.measureText(text).width + 52)
    x.fillStyle = 'rgba(255,255,255,0.96)'; x.strokeStyle = '#4b5a67'; x.lineWidth = 4
    x.beginPath(); x.roundRect((W - w) / 2, 8, w, H - 16, 40); x.fill(); x.stroke()
    x.fillStyle = '#1f2933'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 2)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t
  }, [text])
  useEffect(() => () => tex.dispose(), [tex])
  return <sprite position={position} scale={[h * (320 / 96), h, 1]} renderOrder={10}><spriteMaterial map={tex} transparent depthTest={false} /></sprite>
}
