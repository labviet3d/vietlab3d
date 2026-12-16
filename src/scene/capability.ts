/** Máy yếu → dùng cảnh 2D. Tiêu chí đơn giản: ≤2 nhân CPU, ≤2 GB RAM (nếu trình duyệt báo), không có WebGL, hoặc WebGL chạy bằng phần mềm. */
export interface Probe { cores?: number; memGB?: number; renderer?: string | null }

export function isWeak({ cores, memGB, renderer }: Probe): boolean {
  if (cores !== undefined && cores <= 2) return true
  if (memGB !== undefined && memGB <= 2) return true
  return renderer === null || /swiftshader|llvmpipe|software|basic render/i.test(renderer ?? '')
}

function probe(): Probe {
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

/** `?3d=1` ép bật (để thử trên máy không GPU, ví dụ Chrome headless); mặc định tự phát hiện. */
export const canUse3D = () => typeof document !== 'undefined' && (/[?&]3d=1\b/.test(location.search) || !isWeak(probe())) // không có DOM (render phía máy chủ/test) → 2D
