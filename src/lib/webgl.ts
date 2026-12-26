let supported: boolean | null = null

/** Probes for a usable WebGL context once, then releases it so the real renderer has the slot. */
export function hasWebGL(): boolean {
  if (supported !== null) return supported
  if (typeof window === 'undefined') return (supported = false)
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
    supported = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    supported = false
  }
  return supported
}
