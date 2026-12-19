/** Tủ hút đơn giản (đủ nhận ra): hai cột, thanh ngang trên, tấm kính sau. Không mô phỏng luồng khí. */
export function Hood() {
  const frame = <meshStandardMaterial color="#8d99a3" roughness={0.6} metalness={0.2} />
  return (
    <group position={[0, 0, -0.5]}>
      {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.3, 0]}><boxGeometry args={[0.14, 2.6, 0.5]} />{frame}</mesh>)}
      <mesh position={[0, 2.6, 0]}><boxGeometry args={[4, 0.28, 0.6]} />{frame}</mesh>
      <mesh position={[0, 1.3, -0.2]}><boxGeometry args={[3.7, 2.4, 0.03]} /><meshStandardMaterial color="#b9d4df" transparent opacity={0.35} depthWrite={false} /></mesh>
    </group>
  )
}

