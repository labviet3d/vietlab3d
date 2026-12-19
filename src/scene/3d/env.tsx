import { useThree } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { PMREMGenerator } from 'three'
import type { Texture } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Môi trường phản chiếu (phòng sáng có sẵn của three, không tải mạng) CHỈ cho vật liệu kim loại (gương bạc, lớp Ag, dây): vật liệu khác không đổi. */
const Ctx = createContext<Texture | null>(null)
export const useEnv = () => useContext(Ctx)

export function EnvProvider({ children }: { children: ReactNode }) {
  const gl = useThree((s) => s.gl)
  const tex = useMemo(() => { const p = new PMREMGenerator(gl), t = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); return t }, [gl])
  useEffect(() => () => tex.dispose(), [tex])
  return <Ctx.Provider value={tex}>{children}</Ctx.Provider>
}
