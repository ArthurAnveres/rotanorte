import * as THREE from 'three'

/** Cavallino rampante estilizado, voltado para a esquerda, em viewBox 100 x 140. */
const HORSE = new Path2D(
  'M34 3 L37 11 L40 11 L42 16 L45 17 L47 22 L50 24 L52 30 L56 33 L58 38 L66 45 L76 51 L82 55 ' +
    'C85 49 89 42 88 32 C87 25 90 19 96 15 C93 21 92 27 93 34 C94 43 92 52 87 61 ' +
    'L86 70 L82 79 L84 90 L88 100 L85 104 L84 118 L87 128 L86 133 L78 133 L79 128 L79 118 L80 106 L76 96 L72 88 ' +
    'L68 94 L66 104 L64 116 L58 124 L54 122 L59 115 L61 104 L62 92 L58 84 ' +
    'L50 79 L43 73 L39 68 L33 70 L26 74 L20 72 L14 78 L10 80 L10 76 L16 70 L23 66 L31 62 ' +
    'L30 56 L22 56 L16 50 L10 54 L7 52 L10 46 L16 44 L24 48 L31 48 ' +
    'L32 40 L30 32 L26 30 L18 34 L13 33 L12 29 L18 24 L26 16 L30 11 L31 5 Z',
)

const YELLOW = '#f6c600'
const cache = new Map<string, THREE.CanvasTexture>()

function makeTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  cache.set(key, texture)
  return texture
}

function drawHorse(ctx: CanvasRenderingContext2D, x: number, y: number, height: number) {
  const s = height / 140
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#0b0b0b'
  ctx.strokeStyle = '#0b0b0b'
  ctx.lineWidth = 2.2
  ctx.lineJoin = 'round'
  ctx.fill(HORSE)
  ctx.stroke(HORSE)
  ctx.restore()
}

function tricolor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const third = w / 3
  ctx.fillStyle = '#009246'
  ctx.fillRect(x, y, third, h)
  ctx.fillStyle = '#f4f5f0'
  ctx.fillRect(x + third, y, third, h)
  ctx.fillStyle = '#ce2b37'
  ctx.fillRect(x + third * 2, y, third, h)
}

function shieldPath(w: number, h: number, inset = 0) {
  const p = new Path2D()
  const l = inset
  const r = w - inset
  const t = inset
  const b = h - inset
  p.moveTo(l, t)
  p.lineTo(r, t)
  p.lineTo(r, h * 0.62)
  p.quadraticCurveTo(r, b * 0.9, w / 2, b)
  p.quadraticCurveTo(l, b * 0.9, l, h * 0.62)
  p.closePath()
  return p
}

/** Escudo Scuderia (paralamas dianteiros). Proporção 0.78 : 1. */
export function getShieldTexture() {
  return makeTexture('shield', 312, 400, (ctx) => {
    const w = 312
    const h = 400
    ctx.fillStyle = '#c9cdd3'
    ctx.fill(shieldPath(w, h))
    ctx.save()
    ctx.clip(shieldPath(w, h, 10))
    ctx.fillStyle = YELLOW
    ctx.fillRect(0, 0, w, h)
    tricolor(ctx, 0, 0, w, 46)
    ctx.restore()
    drawHorse(ctx, w / 2 - 82, 70, 230)
    ctx.fillStyle = '#0b0b0b'
    ctx.font = 'bold 58px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('S', w * 0.3, h * 0.83)
    ctx.fillText('F', w * 0.7, h * 0.83)
  })
}

/** Emblema retangular do capô. Proporção 0.72 : 1. */
export function getHoodBadgeTexture() {
  return makeTexture('hood', 288, 400, (ctx) => {
    const w = 288
    const h = 400
    const outer = new Path2D()
    outer.roundRect(0, 0, w, h, 26)
    ctx.fillStyle = '#d4d8de'
    ctx.fill(outer)
    const inner = new Path2D()
    inner.roundRect(10, 10, w - 20, h - 20, 18)
    ctx.save()
    ctx.clip(inner)
    ctx.fillStyle = YELLOW
    ctx.fillRect(0, 0, w, h)
    tricolor(ctx, 0, 0, w, 40)
    ctx.restore()
    drawHorse(ctx, w / 2 - 90, 70, 300)
  })
}

/** Brilho quente das explosões do escapamento. */
export function getFlameTexture() {
  return makeTexture('flame', 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255, 246, 214, 1)')
    g.addColorStop(0.2, 'rgba(255, 190, 90, 0.85)')
    g.addColorStop(0.5, 'rgba(255, 110, 40, 0.35)')
    g.addColorStop(1, 'rgba(255, 60, 20, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
}

/** Letreiro "FERRARI" cromado da traseira. Proporção 5 : 1. */
export function getWordmarkTexture() {
  return makeTexture('wordmark', 1000, 200, (ctx) => {
    const w = 1000
    const h = 200
    ctx.font = 'italic 700 150px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const chrome = ctx.createLinearGradient(0, 30, 0, 170)
    chrome.addColorStop(0, '#ffffff')
    chrome.addColorStop(0.45, '#c6ccd4')
    chrome.addColorStop(0.55, '#7d858f')
    chrome.addColorStop(1, '#e8ecf0')
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(0,0,0,0.65)'
    ctx.strokeText('FERRARI', w / 2, h / 2 + 4)
    ctx.fillStyle = chrome
    ctx.fillText('FERRARI', w / 2, h / 2)
  })
}
