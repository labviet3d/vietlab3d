/** Thăm dò máy: nhân CPU, RAM (nếu trình duyệt báo), tên bộ vẽ WebGL (null = không có WebGL). */
export interface Probe { cores?: number; memGB?: number; renderer?: string | null }

const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i

/** Máy có WebGL phần mềm hoặc không có WebGL → coi là yếu (không bật 3D mặc định). Ít nhân/RAM chỉ để nhắc "có thể chậm", không khóa. */
export function isWeak({ renderer }: Probe): boolean {
  return renderer === null || SOFTWARE.test(renderer ?? '')
}

/** Lý do ngắn gọn (cho console/chú thích) vì sao 3D không bật mặc định; null = máy đủ điều kiện. */
export function weakReason({ cores, memGB, renderer }: Probe): string | null {
  if (renderer === null) return 'không có WebGL'
  if (SOFTWARE.test(renderer ?? '')) return `WebGL chạy bằng phần mềm (${renderer})`
  if (cores !== undefined && cores <= 2) return `chỉ ${cores} nhân CPU`
  if (memGB !== undefined && memGB <= 2) return `RAM báo ≤ ${memGB} GB`
  return null
}

export function probe(): Probe {
  let renderer: string | null = null
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    }
  } catch { /* không có WebGL → renderer = null */ }
  const n = navigator as Navigator & { deviceMemory?: number }
  return { cores: n.hardwareConcurrency, memGB: n.deviceMemory, renderer }
}

const forced = () => typeof document !== 'undefined' && /[?&]3d=1\b/.test(location.search)

/** Có WebGL (kể cả phần mềm) hoặc `?3d=1`: em được tự bấm xem 3D. Không có WebGL (và không ép) → khóa hẳn. */
export const canTry3D = () => typeof document !== 'undefined' && (forced() || probe().renderer !== null)

/** Mặc định 3D có nên bật không: `?3d=1` ép bật; có WebGL thật (không phải phần mềm) → bật. Không có DOM (máy chủ/test) → 2D. */
export const canUse3D = () => typeof document !== 'undefined' && (forced() || !isWeak(probe()))

/** Cảnh báo nhẹ khi bật 3D trên máy có dấu hiệu yếu (ít nhân/RAM, WebGL phần mềm); null nếu không. */
export const slowHint = () => typeof document === 'undefined' ? null : weakReason(probe())

let logged = false
/** Ghi lý do ra console một lần (giáo viên/đội kỹ thuật xem trên máy học sinh). */
export function logCapability(): void {
  if (logged || typeof document === 'undefined') return
  logged = true
  const p = probe(), r = weakReason(p)
  console.info(`[3D] canUse3D=${canUse3D()} canTry3D=${canTry3D()} lý do=${r ?? 'đủ điều kiện'} | nhân=${p.cores} RAM=${p.memGB ?? '?'} GB WebGL=${p.renderer === null ? 'không' : p.renderer || 'có (không đọc được tên)'}`)
}
