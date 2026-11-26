import * as THREE from 'three'

export const isMobile =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent))

const labelCache = new Map<string, THREE.CanvasTexture>()
export function labelTexture(text: string, opts: { bg?: string; fg?: string; font?: number; pad?: number; radius?: number; sub?: string } = {}) {
  const key = JSON.stringify([text, opts])
  const cached = labelCache.get(key)
  if (cached) return cached
  const font = opts.font ?? 56
  const pad = opts.pad ?? 24
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = `600 ${font}px "Segoe UI", system-ui, sans-serif`
  const w1 = g.measureText(text).width
  let w2 = 0
  if (opts.sub) {
    g.font = `400 ${font * 0.55}px "Segoe UI", system-ui, sans-serif`
    w2 = g.measureText(opts.sub).width
  }
  const W = Math.ceil(Math.max(w1, w2) + pad * 2)
  const H = Math.ceil(font * (opts.sub ? 1.9 : 1.3) + pad)
  c.width = W
  c.height = H
  const r = opts.radius ?? H / 2.5
  g.fillStyle = opts.bg ?? 'rgba(255,255,255,0.92)'
  g.beginPath()
  g.roundRect(0, 0, W, H, r)
  g.fill()
  g.fillStyle = opts.fg ?? '#5a3d5c'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 ${font}px "Segoe UI", system-ui, sans-serif`
  g.fillText(text, W / 2, opts.sub ? H * 0.38 : H / 2)
  if (opts.sub) {
    g.font = `400 ${font * 0.55}px "Segoe UI", system-ui, sans-serif`
    g.globalAlpha = 0.8
    g.fillText(opts.sub, W / 2, H * 0.74)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  ;(tex as any).aspect = W / H
  labelCache.set(key, tex)
  return tex
}

const winCache = new Map<string, THREE.CanvasTexture>()
export function facadeTexture(color: string, cols: number, rows: number, style: 'modern' | 'classic' | 'shop' = 'modern') {
  const key = `${color}-${cols}-${rows}-${style}`
  const cached = winCache.get(key)
  if (cached) return cached
  const cw = 64
  const c = document.createElement('canvas')
  c.width = cols * cw
  c.height = rows * cw
  const g = c.getContext('2d')!
  g.fillStyle = color
  g.fillRect(0, 0, c.width, c.height)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = x * cw
      const py = y * cw
      if (style === 'shop' && y === rows - 1) {
        g.fillStyle = '#bcd7e6'
        g.fillRect(px + 4, py + 10, cw - 8, cw - 10)
        continue
      }
      // window frame
      g.fillStyle = 'rgba(255,255,255,0.85)'
      g.fillRect(px + 14, py + 12, cw - 28, cw - 22)
      const lit = Math.random() < 0.25
      g.fillStyle = lit ? '#ffe9b8' : '#9fb9cc'
      g.fillRect(px + 17, py + 15, cw - 34, cw - 28)
      if (style === 'classic') {
        g.fillStyle = 'rgba(80,60,60,0.35)'
        g.fillRect(px + 10, py + cw - 12, cw - 20, 4) // balcony
      }
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  winCache.set(key, tex)
  return tex
}

let groundTex: THREE.CanvasTexture | null = null
export function tileTexture(a = '#efe3dc', b = '#e7d7cf') {
  if (groundTex) return groundTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  g.fillStyle = a
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = b
  g.fillRect(0, 0, 64, 64)
  g.fillRect(64, 64, 64, 64)
  groundTex = new THREE.CanvasTexture(c)
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping
  groundTex.colorSpace = THREE.SRGBColorSpace
  return groundTex
}

let woodTex: THREE.CanvasTexture | null = null
export function woodTexture() {
  if (woodTex) return woodTex
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')!
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#d9b996' : '#d2b08b'
    g.fillRect(0, i * 32, 256, 32)
    g.fillStyle = 'rgba(120,80,50,0.12)'
    g.fillRect(0, i * 32, 256, 2)
    g.fillRect((i * 97) % 256, i * 32, 2, 32)
  }
  woodTex = new THREE.CanvasTexture(c)
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping
  woodTex.colorSpace = THREE.SRGBColorSpace
  return woodTex
}
