import { useMemo } from 'react'
import { DataTexture, LinearFilter, RGBAFormat } from 'three'

/** Bóng tiếp xúc mềm dưới mỗi bình (thay bóng đổ thật, rẻ cho máy yếu): đĩa tròn đen, alpha giảm dần ra mép. Một texture 64×64 dùng chung. */
function useBlob() {
  return useMemo(() => {
    const N = 64, d = new Uint8Array(N * N * 4)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const r = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2), a = Math.max(0, 1 - r) ** 1.6
      const o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = Math.round(a * 255)
    }
    const t = new DataTexture(d, N, N, RGBAFormat); t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true
    return t
  }, [])
}

export function ContactShadows({ xs, r }: { xs: number[]; r: number }) {
  const map = useBlob()
  return <>{xs.map((x, i) => (
    <mesh key={i} position={[x, 0.006, 0.02]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[r * 2.8, r * 2.8]} /><meshBasicMaterial map={map} transparent opacity={0.5} depthWrite={false} />
    </mesh>
  ))}</>
}
