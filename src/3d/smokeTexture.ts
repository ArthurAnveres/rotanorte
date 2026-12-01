import * as THREE from 'three'

let cached: THREE.Texture | null = null

/** Sprite de fumaça de pneu: vários lóbulos suaves sobrepostos, com borda irregular. */
export function getSmokeTexture() {
  if (cached) return cached

  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const c = size / 2

  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  const blob = (x: number, y: number, r: number, a: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(235, 238, 242, ${a})`)
    g.addColorStop(0.45, `rgba(205, 210, 216, ${a * 0.55})`)
    g.addColorStop(1, 'rgba(180, 186, 194, 0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  blob(c, c, c * 0.9, 0.42)
  for (let i = 0; i < 14; i++) {
    const angle = rand() * Math.PI * 2
    const dist = rand() * c * 0.45
    blob(c + Math.cos(angle) * dist, c + Math.sin(angle) * dist, c * (0.25 + rand() * 0.3), 0.22 + rand() * 0.2)
  }

  // Limita ao círculo para o sprite nunca mostrar bordas quadradas.
  ctx.globalCompositeOperation = 'destination-in'
  const mask = ctx.createRadialGradient(c, c, c * 0.35, c, c, c)
  mask.addColorStop(0, 'rgba(0,0,0,1)')
  mask.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = mask
  ctx.fillRect(0, 0, size, size)

  cached = new THREE.CanvasTexture(canvas)
  cached.colorSpace = THREE.SRGBColorSpace
  return cached
}
