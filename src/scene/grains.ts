import type { MetalForm, MetalId } from '../data/metals'

const slots = [
  [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1],
  [-1, -1], [1, 1], [-1, 1], [1, -1],
]
const powderSlots = Array.from({ length: 81 }, (_, index) => [index % 9 - 4, Math.floor(index / 9) - 4])
  .filter(([x, z]) => x * x + z * z <= 16)
  .sort(([ax, az], [bx, bz]) => ax * ax + az * az - bx * bx - bz * bz)

export const dropStart = 2.97
export const dropDuration = 0.96
export const dropStagger = 0.18
const gravity = 14

export function makeGrains(mass: number, form: MetalForm = 'granule', metal: MetalId = 'Zn') {
  const lump = form === 'lump'
  const powder = form === 'powder'
  const count = lump ? Math.ceil(mass / 2) : powder ? Math.min(150, Math.ceil(mass * 30)) : Math.min(40, Math.ceil(mass / 0.15))
  const size = 0.103 * Math.cbrt(mass / count)
  const packing = powder ? powderSlots : slots
  const spacing = powder ? 0.065 : 0.125
  const layerHeight = powder ? 0.043 : 0.073
  let seed = 723
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }

  return Array.from({ length: count }, (_, index) => {
    const [column, row] = packing[index % packing.length]
    const x = lump ? 0 : column * spacing
    const z = lump ? (index - (count - 1) / 2) * 0.105 : row * spacing
    const height = lump ? size * (metal === 'Mg' || metal === 'Cu' ? 0.2 : 0.45) : size * (0.49 + random() * 0.12)
    const radial = Math.hypot(x, z)
    const floor = 0.123 + radial * (powder ? 0.66 : 0.49)
    const layer = Math.floor(index / packing.length)
    return {
      x,
      z,
      floor,
      bottom: floor + height + layer * layerHeight,
      delay: index * dropStagger / Math.max(1, count - 1),
      yaw: lump ? (random() - 0.5) * 0.14 : random() * Math.PI * 2,
      width: size * (lump ? (metal === 'Fe' ? 1.6 : 1.45) : 0.9 + random() * 0.18),
      height,
      depth: size * (lump ? (metal === 'Mg' ? 0.4 : metal === 'Cu' ? 0.16 : 0.36) : 0.85 + random() * 0.18),
      dissolve: random() - 0.5,
    }
  })
}

export function grainHeight(time: number, surface: number, bottom: number) {
  const impact = Math.sqrt(2 * (dropStart - surface) / gravity)
  const elapsed = Math.max(0, time)
  if (elapsed < impact) return dropStart - gravity * elapsed ** 2 / 2
  const sink = Math.min(1, (elapsed - impact) / (dropDuration - impact))
  const distance = surface - bottom
  const entrySpeed = Math.min(gravity * impact * 0.65, 2 * distance / (dropDuration - impact))
  return bottom + (1 - sink) ** 2 * (distance * (1 + 2 * sink) - entrySpeed * (dropDuration - impact) * sink)
}
