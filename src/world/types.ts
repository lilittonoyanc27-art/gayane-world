import type { SceneId } from '../store'

export interface Part {
  t?: 'box' | 'cyl' | 'sphere' | 'cone'
  p: [number, number, number]
  s: [number, number, number]
  c: string
  rot?: [number, number, number]
  collide?: boolean
  emissive?: string
  facade?: { cols: number; rows: number; style?: 'modern' | 'classic' | 'shop' }
  rough?: number
  metal?: number
  opacity?: number
  noShadow?: boolean
  wood?: boolean
}

export interface Inter {
  id: string
  pos: [number, number]
  r: number
  es: string
  hy: string
  icon: string
  action: () => void
  marker?: boolean // show floating marker
}

export interface NPCPlace {
  id: string // npc id from NPCS
  pos: [number, number]
  rot?: number
  dialog: string | (() => string)
  wander?: [number, number][]
  label?: string
}

export interface Sign {
  text: string
  sub?: string
  p: [number, number, number]
  rotY?: number
  w: number
  bg?: string
  fg?: string
}

export interface SceneDef {
  id: SceneId
  indoor: boolean
  bounds: [number, number, number, number] // minX, minZ, maxX, maxZ
  floor: { c: string; size: [number, number]; tex?: 'tile' | 'wood' | 'grass' }
  parts: Part[]
  colliders: { x1: number; z1: number; x2: number; z2: number }[]
  inters: Inter[]
  npcs: NPCPlace[]
  signs: Sign[]
  spawn: [number, number]
  ambient?: string
  extras?: string[]
}

export function partsToColliders(parts: Part[]) {
  return parts
    .filter((p) => p.collide)
    .map((p) => {
      const [x, , z] = p.p
      let [w, , d] = p.s
      if (p.t === 'cyl' || p.t === 'sphere') {
        w = p.s[0] * 2
        d = p.s[2] !== undefined && p.t === 'sphere' ? p.s[0] * 2 : p.s[0] * 2
      }
      const ry = p.rot?.[1] || 0
      if (Math.abs(Math.sin(ry)) > 0.7) [w, d] = [d, w]
      return { x1: x - w / 2, z1: z - d / 2, x2: x + w / 2, z2: z + d / 2 }
    })
}
