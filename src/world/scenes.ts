import { useGame, type SceneId } from '../store'
import { emit } from '../events'
import { cityById } from '../data/cities'
import { SHELVES } from '../data/catalog'
import type { Inter, NPCPlace, Part, SceneDef, Sign } from './types'
import { partsToColliders } from './types'
import { sfx } from '../lib/audio'

const G = () => useGame.getState()
const open = (o: any) => G().open(o)
const go = (scene: SceneId, pos: [number, number]) => {
  sfx('whoosh')
  G().goto(scene, pos)
  emit({ type: 'enter', id: scene.startsWith('travel:') ? 'travel' : scene })
}

function wallsRect(x1: number, z1: number, x2: number, z2: number, h: number, c: string, gaps: { side: 'n' | 's' | 'e' | 'w'; from: number; to: number }[] = []): Part[] {
  const out: Part[] = []
  const t = 0.3
  const seg = (side: 'n' | 's' | 'e' | 'w', a: number, b: number) => {
    const g = gaps.filter((g) => g.side === side).sort((p, q) => p.from - q.from)
    let cur = a
    const pieces: [number, number][] = []
    for (const gp of g) {
      if (gp.from > cur) pieces.push([cur, gp.from])
      cur = Math.max(cur, gp.to)
    }
    if (cur < b) pieces.push([cur, b])
    for (const [s, e] of pieces) {
      const mid = (s + e) / 2
      const len = e - s
      if (side === 'n') out.push({ p: [mid, h / 2, z1], s: [len, h, t], c, collide: true })
      if (side === 's') out.push({ p: [mid, h / 2, z2], s: [len, h, t], c, collide: true })
      if (side === 'w') out.push({ p: [x1, h / 2, mid], s: [t, h, len], c, collide: true })
      if (side === 'e') out.push({ p: [x2, h / 2, mid], s: [t, h, len], c, collide: true })
    }
  }
  seg('n', x1, x2)
  seg('s', x1, x2)
  seg('w', z1, z2)
  seg('e', z1, z2)
  return out
}

function finish(def: Omit<SceneDef, 'colliders'> & { extraColliders?: SceneDef['colliders'] }): SceneDef {
  const colliders = [...partsToColliders(def.parts), ...(def.extraColliders || [])]
  return { ...def, colliders }
}

// ───────────────────────── CITY ─────────────────────────
interface Building {
  id: string
  name?: string
  sub?: string
  p: [number, number]
  s: [number, number, number] // w, h, d
  c: string
  roof?: string
  style?: 'modern' | 'classic' | 'shop'
  door?: { side: 'n' | 's' | 'e' | 'w'; enter?: SceneId; spawn?: [number, number]; es?: string; hy?: string; action?: () => void }
}

const CITY_BUILDINGS: Building[] = [
  { id: 'casa', name: 'Mi casa', sub: 'Residencial Rosa', p: [-20, 18], s: [14, 16, 12], c: '#f6e3e8', roof: '#c9a7b4', style: 'classic', door: { side: 'e', enter: 'home', spawn: [10, 0], es: 'Entrar en casa', hy: 'Մտնել տուն' } },
  { id: 'sport', name: 'Centro Deportivo y de Baile', sub: 'Deporte y baile', p: [-24, -22], s: [24, 11, 18], c: '#ebe3f7', roof: '#b9a8dc', style: 'modern', door: { side: 'e', enter: 'sport', spawn: [0, 11], es: 'Entrar al centro deportivo', hy: 'Մտնել մարզական կենտրոն' } },
  { id: 'mall', name: 'Centro Comercial Lila', sub: 'Moda y compras', p: [22, -18], s: [20, 13, 14], c: '#f5e8f6', roof: '#d6b4d9', style: 'shop', door: { side: 'w', enter: 'mall', spawn: [0, 7.5], es: 'Entrar al centro comercial', hy: 'Մտնել առևտրի կենտրոն' } },
  { id: 'market', name: 'Supermercado Fresco', sub: 'El supermercado', p: [20, 18], s: [16, 7, 12], c: '#eef7ef', roof: '#9fcfae', style: 'shop', door: { side: 'w', enter: 'market', spawn: [0, 7], es: 'Entrar al supermercado', hy: 'Մտնել սուպերմարկետ' } },
  { id: 'cine', name: 'Cine Lumière', p: [22, -42], s: [14, 9, 10], c: '#f3dde4', roof: '#b56f87', style: 'shop', door: { side: 'w', es: 'Ver una película', hy: 'Ֆիլմ դիտել', action: () => cinema() } },
  { id: 'cafe', name: 'Café Lila', p: [-40, 14], s: [10, 6, 8], c: '#f5eadf', roof: '#c79f8a', style: 'shop', door: { side: 'e', es: 'Tomar algo en el café', hy: 'Ինչ-որ բան խմել սրճարանում', action: () => cafe() } },
  { id: 'airport', name: 'Aeropuerto', sub: 'Terminal de vuelos', p: [30, 46], s: [26, 9, 12], c: '#eef2f7', roof: '#9fb6cf', style: 'modern', door: { side: 'n', enter: 'airport', spawn: [0, 7.5], es: 'Entrar al aeropuerto', hy: 'Մտնել օդանավակայան' } },
  { id: 'hotelrosa', name: 'Hotel Rosa', p: [40, 15], s: [10, 12, 8], c: '#fbe9ef', roof: '#e2a3b7', style: 'classic' },
  { id: 'r1', p: [-46, -12], s: [12, 18, 10], c: '#f2ece4', style: 'classic' },
  { id: 'r2', p: [-44, -42], s: [14, 14, 12], c: '#e9e4f3', style: 'modern' },
  { id: 'r3', p: [46, -14], s: [10, 20, 12], c: '#f4e6dc', style: 'modern' },
  { id: 'r4', p: [46, -40], s: [12, 15, 12], c: '#e8eef4', style: 'classic' },
  { id: 'r5', p: [-24, -48], s: [14, 12, 8], c: '#f7e7ea', style: 'classic' },
  { id: 'r6', p: [4, -48], s: [10, 22, 10], c: '#ede7f5', style: 'modern' },
  { id: 'r7', p: [48, 30], s: [8, 12, 10], c: '#f5efe6', style: 'classic' },
  { id: 'r8', p: [6, 46], s: [10, 10, 10], c: '#f1e5ec', style: 'classic' },
]

function cinema() {
  const s = G()
  if (s.euros < 7) return s.toast('No tienes suficiente dinero (7 €).', 'Բավարար գումար չունես (7 €)։', '🎬')
  s.addEuros(-7)
  s.toast('Has visto «Amor en Sevilla». ¡Qué peli tan bonita!', 'Դիտեցիր «Սեր Սևիլիայում» ֆիլմը։ Ինչ գեղեցիկ ֆիլմ էր։', '🎬')
  emit({ type: 'visit', id: 'cine' })
  open({ kind: 'practice', phrases: [
    { es: 'La película me ha gustado mucho.', hy: 'Ֆիլմը ինձ շատ դուր է եկել։' },
    { es: '¿Qué te ha parecido la película?', hy: 'Ինչպե՞ս թվաց քեզ ֆիլմը։' },
  ] })
}

function cafe() {
  const s = G()
  if (s.euros < 3) return s.toast('No tienes suficiente dinero.', 'Բավարար գումար չունես։', '☕')
  s.addEuros(-2.5)
  emit({ type: 'visit', id: 'cafe' })
  open({ kind: 'practice', phrases: [
    { es: 'Un chocolate con churros, por favor.', hy: 'Մեկ շոկոլադ չուրոսով, խնդրում եմ։' },
    { es: '¿Me cobras, por favor?', hy: 'Հաշիվը, խնդրում եմ։' },
  ] })
}

function doorPos(b: Building): [number, number] {
  const [x, z] = b.p
  const [w, , d] = b.s
  switch (b.door!.side) {
    case 'e': return [x + w / 2 + 0.9, z]
    case 'w': return [x - w / 2 - 0.9, z]
    case 'n': return [x, z - d / 2 - 0.9]
    case 's': return [x, z + d / 2 + 0.9]
  }
}

export const TREE_SPOTS: [number, number][] = (() => {
  const out: [number, number][] = []
  // along avenues
  for (let z = -52; z <= 52; z += 8) {
    if (Math.abs(z) < 13) continue
    out.push([-6.5, z], [6.5, z])
  }
  for (let x = -52; x <= 52; x += 8) {
    if (Math.abs(x) < 13) continue
    out.push([x, -6.5], [x, 6.5])
  }
  // park
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 26; i++) {
    const x = -42 + rnd() * 32
    const z = 29 + rnd() * 24
    if (Math.abs(x + 24) < 4 && Math.abs(z - 41) < 4) continue // pond
    if (Math.abs(x + 18) < 2.5 && Math.abs(z - 36) < 2.5) continue // lucia
    out.push([x, z])
  }
  return out.filter(([x, z]) => !(x > 17 && x < 43 && z > 38 && z < 52))
})()

export function cityScene(): SceneDef {
  const parts: Part[] = []
  const inters: Inter[] = []
  const signs: Sign[] = []
  for (const b of CITY_BUILDINGS) {
    const [x, z] = b.p
    const [w, h, d] = b.s
    parts.push({ p: [x, h / 2, z], s: [w, h, d], c: b.c, collide: true, facade: { cols: Math.max(2, Math.round(w / 3)), rows: Math.max(2, Math.round(h / 3)), style: b.style } })
    parts.push({ p: [x, h + 0.25, z], s: [w + 0.6, 0.5, d + 0.6], c: b.roof || '#d8c8d0' })
    if (b.door) {
      const [dx, dz] = doorPos(b)
      const horiz = b.door.side === 'e' || b.door.side === 'w'
      const fx = b.door.side === 'e' ? x + w / 2 + 0.05 : b.door.side === 'w' ? x - w / 2 - 0.05 : dx
      const fz = b.door.side === 'n' ? z - d / 2 - 0.05 : b.door.side === 's' ? z + d / 2 + 0.05 : dz
      parts.push({ p: [fx, 1.3, fz], s: horiz ? [0.12, 2.6, 2.4] : [2.4, 2.6, 0.12], c: '#7d5a6b' })
      parts.push({ p: [fx + (b.door.side === 'e' ? 0.6 : b.door.side === 'w' ? -0.6 : 0), 2.9, fz + (b.door.side === 's' ? 0.6 : b.door.side === 'n' ? -0.6 : 0)], s: horiz ? [1.4, 0.12, 3.2] : [3.2, 0.12, 1.4], c: '#f4a9c0' })
      const door = b.door
      inters.push({
        id: 'door_' + b.id, pos: [dx, dz], r: 2.2, es: door.es || 'Entrar', hy: door.hy || 'Մտնել', icon: '🚪', marker: true,
        action: door.action || (() => go(door.enter!, door.spawn || [0, 0])),
      })
      if (b.name) {
        const rotY = b.door.side === 'e' ? Math.PI / 2 : b.door.side === 'w' ? -Math.PI / 2 : b.door.side === 'n' ? Math.PI : 0
        signs.push({ text: b.name, sub: b.sub, p: [fx + (b.door.side === 'e' ? 0.1 : b.door.side === 'w' ? -0.1 : 0), Math.min(h - 1, 4.6), fz + (b.door.side === 's' ? 0.1 : b.door.side === 'n' ? -0.1 : 0)], rotY, w: Math.min(w, d, 9) * 0.8 })
      }
    } else if (b.name) {
      signs.push({ text: b.name, p: [x - w / 2 - 0.1, h - 2, z], rotY: -Math.PI / 2, w: 6 })
    }
  }
  // fountain & plaza props
  parts.push({ t: 'cyl', p: [0, 0.35, 0], s: [3.2, 0.7, 3.4], c: '#f3eef5', collide: true })
  parts.push({ t: 'cyl', p: [0, 1.2, 0], s: [0.5, 1.8, 0.7], c: '#efe6f0' })
  parts.push({ t: 'cyl', p: [0, 2.1, 0], s: [1.3, 0.2, 1.1], c: '#efe6f0' })
  // kiosk
  parts.push({ p: [-7.5, 1.2, 7.5], s: [2.4, 2.4, 2.4], c: '#ffd6e3', collide: true })
  parts.push({ t: 'cone', p: [-7.5, 2.9, 7.5], s: [2.2, 1.2, 0], c: '#f08bb0' })
  signs.push({ text: 'Helados', p: [-7.5, 2.0, 8.75], w: 2.2, bg: '#ffffff', fg: '#d0507a' })
  // benches
  for (const [bx, bz, r] of [[7.5, 9, 0], [-9, -2, Math.PI / 2], [9, -3, Math.PI / 2], [-20, 46, 0], [-30, 34, 0], [-14, 50, 0]] as [number, number, number][]) {
    parts.push({ p: [bx, 0.45, bz], s: [2.2, 0.12, 0.7], c: '#b88a6a', rot: [0, r, 0], collide: true, wood: true })
    parts.push({ p: [bx, 0.8, bz - (r ? 0 : 0.3)], s: [2.2, 0.5, 0.1], c: '#b88a6a', rot: [0, r, 0] })
  }
  // trees colliders
  const extraColliders = TREE_SPOTS.map(([x, z]) => ({ x1: x - 0.4, z1: z - 0.4, x2: x + 0.4, z2: z + 0.4 }))
  // lamps
  for (let i = -48; i <= 48; i += 16) {
    if (Math.abs(i) < 12) continue
    parts.push({ t: 'cyl', p: [5.2, 2, i], s: [0.08, 4, 0.1], c: '#6b6070' })
    parts.push({ t: 'cyl', p: [-5.2, 2, i + 8], s: [0.08, 4, 0.1], c: '#6b6070' })
  }
  // pond
  parts.push({ t: 'cyl', p: [-24, 0.05, 41], s: [3.5, 0.1, 3.5], c: '#8ec9e6', opacity: 0.9, collide: true })
  // bike rental
  parts.push({ p: [-7, 0.6, 26], s: [3, 1.2, 1], c: '#b79ce6', collide: true })
  signs.push({ text: 'Bicis', sub: 'Alquiler', p: [-7, 1.9, 26.6], w: 2.2 })
  // playground
  parts.push({ p: [-36, 1.2, 50], s: [0.15, 2.4, 0.15], c: '#e36d8f' }, { p: [-33, 1.2, 50], s: [0.15, 2.4, 0.15], c: '#e36d8f' }, { p: [-34.5, 2.4, 50], s: [3.2, 0.15, 0.15], c: '#e36d8f' })

  const s = G()
  inters.push(
    { id: 'heladeria', pos: [-7.5, 9.6], r: 2, es: 'Comprar un helado (2 €)', hy: 'Պաղպաղակ գնել (2 €)', icon: '🍦', action: () => {
      if (G().euros < 2) return G().toast('No tienes dinero suficiente.', 'Բավարար գումար չունես։')
      G().addEuros(-2)
      sfx('coin')
      G().toast('—¿De qué sabor lo quieres? —De fresa, por favor.', '—Ի՞նչ համով ես ուզում։ —Ելակի, խնդրում եմ։', '🍦')
      emit({ type: 'visit', id: 'heladeria' })
    } },
    { id: 'bici', pos: [-7, 27.5], r: 2, es: 'Alquilar una bici', hy: 'Հեծանիվ վարձել', icon: '🚲', action: () => {
      const on = !G().riding
      G().set({ riding: on })
      if (on) {
        G().toast('¡Bici alquilada! Ahora vas más rápido.', 'Հեծանիվը վարձված է։ Հիմա ավելի արագ ես շարժվում։', '🚲')
        emit({ type: 'sport', id: 'bici' })
      } else G().toast('Has devuelto la bici.', 'Վերադարձրիր հեծանիվը։', '🚲')
    } },
  )
  void s
  const npcs: NPCPlace[] = [
    { id: 'lucia', pos: [-18, 36], dialog: 'lucia_plan' },
    { id: 'sofia', pos: [9.5, -13], dialog: 'sofia_moda', rot: -Math.PI / 2 },
    { id: 'valentina', pos: [-32.5, 18], dialog: 'valentina_libros' },
    { id: 'diego', pos: [-9.5, -16], dialog: 'diego_deporte' },
    { id: 'abuela', pos: [7.5, 10], dialog: 'abuela_historia', rot: Math.PI },
    { id: 'policia', pos: [-5.5, -8], dialog: 'policia_perrito' },
    { id: 'turista', pos: [8, 26], dialog: 'turista_hotel' },
  ]
  return finish({
    id: 'city', indoor: false, bounds: [-56, -56, 56, 56], floor: { c: '#cfe3c4', size: [130, 130], tex: 'grass' },
    parts, inters, npcs, signs, spawn: [-8.8, 18], extraColliders, extras: ['city'],
  })
}

// ───────────────────────── HOME ─────────────────────────
export function homeScene(): SceneDef {
  const up = G().upgrades
  const W = '#fbf3f5'
  const parts: Part[] = [
    ...wallsRect(-12, -8, 12, 8, 2.6, W, [{ side: 'e', from: -1.2, to: 1.2 }]),
    // interior walls
    { p: [-3, 1.15, -6], s: [0.25, 2.3, 4], c: '#f3e6ec', collide: true },
    { p: [-3, 1.15, 2.5], s: [0.25, 2.3, 5], c: '#f3e6ec', collide: true },
    { p: [-3, 1.15, 7.25], s: [0.25, 2.3, 1.5], c: '#f3e6ec', collide: true },
    { p: [-10.5, 1.15, 1], s: [3, 2.3, 0.25], c: '#f3e6ec', collide: true },
    { p: [-4.5, 1.15, 1], s: [3, 2.3, 0.25], c: '#f3e6ec', collide: true },
    // bedroom
    { p: [-9, 0.3, -5.6], s: [2.2, 0.6, 3.2], c: '#e9d9e5', collide: true, wood: true },
    { p: [-9, 0.65, -5.5], s: [2.1, 0.15, 3], c: '#fdf7fb' },
    { p: [-9, 0.75, -6.7], s: [1.6, 0.2, 0.5], c: '#f4a9c0' },
    { p: [-9, 1.1, -7.1], s: [2.2, 1.2, 0.15], c: '#c9a7b4', wood: true },
    { p: [-11.4, 1.2, -1.5], s: [0.9, 2.4, 2.4], c: '#e4d4c4', collide: true, wood: true },
    { p: [-10.92, 1.3, -1.5], s: [0.02, 1.8, 0.8], c: '#dfeef7', metal: 0.6, rough: 0.1 },
    { p: [-5.2, 0.75, -7.2], s: [2.6, 0.08, 1.1], c: '#e7d3bf', collide: true, wood: true },
    { p: [-5.2, 0.37, -7.2], s: [2.4, 0.74, 0.9], c: '#e7d3bf', collide: false },
    { p: [-5.4, 0.92, -7.3], s: [0.6, 0.35, 0.05], c: '#3b3b4f' },
    { p: [-4.3, 0.88, -7.1], s: [0.35, 0.05, 0.25], c: '#b79ce6' },
    { p: [-5.2, 0.45, -6.2], s: [0.6, 0.9, 0.6], c: '#f4a9c0', collide: true },
    { p: [-7.2, 0.4, -2], s: [1.4, 0.8, 0.7], c: '#c79fb7' }, // suitcase-like chest
    // living room
    { p: [3, 0.45, -6.6], s: [4.2, 0.9, 1.3], c: up.includes('sofa_rosa') ? '#e98fb0' : '#cfc3d6', collide: true },
    { p: [3, 0.95, -7.2], s: [4.2, 0.9, 0.3], c: up.includes('sofa_rosa') ? '#e98fb0' : '#cfc3d6' },
    { p: [3, 0.25, -4.2], s: [1.8, 0.5, 1], c: '#e9dccd', collide: true, wood: true },
    { p: [3, 1.6, 7.8], s: [0, 0, 0], c: '#000' },
    { p: [11.7, 1.6, -5], s: [0.1, 1.0, 2.2], c: '#222' }, // TV
    { p: [11.2, 0.4, -5], s: [0.8, 0.8, 2.6], c: '#e7d3bf', collide: true, wood: true },
    // plants living
    { t: 'cyl', p: [10.8, 0.35, -7.2], s: [0.35, 0.7, 0.28], c: '#d9c2a5', collide: true },
    { t: 'sphere', p: [10.8, 1.1, -7.2], s: [0.55, 0, 0], c: '#6cae5a' },
    { t: 'cyl', p: [-1.8, 0.35, -7.2], s: [0.3, 0.7, 0.25], c: '#d9c2a5', collide: true },
    { t: 'sphere', p: [-1.8, 1.0, -7.2], s: [0.5, 0, 0], c: '#7fbf6a' },
    // kitchen
    { p: [6, 0.5, 7.4], s: [6, 1, 1], c: '#f6f1ec', collide: true },
    { p: [6, 1.02, 7.4], s: [6, 0.06, 1.05], c: '#d9cbd6' },
    { p: [7.6, 1.08, 7.35], s: [1.2, 0.04, 0.8], c: '#2c2c33' }, // stove
    { p: [4.3, 1.06, 7.35], s: [1, 0.05, 0.6], c: '#c8d6e0', metal: 0.6, rough: 0.2 }, // sink
    { p: [10.6, 1.1, 7.3], s: [1.2, 2.2, 1.0], c: '#f0f4f7', collide: true, metal: 0.3, rough: 0.3 }, // fridge
    { p: [6, 0.75, 3.8], s: [2.6, 0.08, 1.4], c: '#e7d3bf', collide: true, wood: true },
    { p: [6, 0.37, 3.8], s: [0.2, 0.74, 0.2], c: '#c8b49c' },
    { p: [9.5, 1.0, 2.05], s: [5, 2, 0.2], c: '#f3e6ec', collide: true },
    // bathroom / laundry
    { p: [-10.6, 0.5, 7.3], s: [1.1, 1, 1], c: '#f7f7fb', collide: true },
    { t: 'cyl', p: [-10.6, 0.55, 6.78], s: [0.3, 0.05, 0.3], c: '#9db8cf', rot: [Math.PI / 2, 0, 0] },
    { t: 'cyl', p: [-5.2, 0.4, 7.4], s: [0.3, 0.8, 0.28], c: '#8a9aa5', collide: true },
    { p: [-11.5, 0.9, 3.2], s: [0.6, 1.8, 1.2], c: '#e4d4c4', collide: true, wood: true },
    { p: [-7.8, 0.4, 7.3], s: [1.6, 0.8, 0.9], c: '#ffffff', collide: true },
    // rug
    { p: [3, 0.02, -3.5], s: [6, 0.02, 4], c: up.includes('alfombra') ? '#c7b2ec' : '#efe2ea', noShadow: true },
  ]
  if (up.includes('lampara')) parts.push({ t: 'cyl', p: [0.4, 0.9, -7], s: [0.05, 1.8, 0.05], c: '#d9b45b' }, { t: 'cone', p: [0.4, 1.9, -7], s: [0.35, 0.4, 0], c: '#fff3d6', emissive: '#ffd98a' })
  if (up.includes('plantas_extra')) for (let i = 0; i < 4; i++) parts.push({ t: 'sphere', p: [-1 + i * 2.5, 0.5, -0.4], s: [0.45, 0, 0], c: '#5fa855' }, { t: 'cyl', p: [-1 + i * 2.5, 0.15, -0.4], s: [0.3, 0.3, 0.25], c: '#d9c2a5' })
  if (up.includes('espejo_baile')) parts.push({ p: [0.5, 1.5, -7.8], s: [0, 0, 0], c: '#fff' }, { p: [-3.12, 1.5, -2], s: [0.04, 2.2, 0], c: '#dfeef7' }, { p: [-11.82, 1.5, -4.5], s: [0.04, 2.2, 3], c: '#e6f2fa', metal: 0.8, rough: 0.05 })
  if (up.includes('poster')) parts.push({ p: [-11.82, 1.8, -5.6], s: [0.03, 1.2, 0.9], c: '#d8334a', emissive: '#300' })
  if (up.includes('luces')) for (let i = 0; i < 10; i++) parts.push({ t: 'sphere', p: [-11 + i * 0.85, 2.9, -7.8], s: [0.06, 0, 0], c: '#fff5c0', emissive: '#ffe680' })
  if (up.includes('estanteria')) parts.push({ p: [-1.6, 1.2, -3], s: [0.5, 2.4, 2], c: '#d8c0a8', collide: true, wood: true })

  const inters: Inter[] = [
    { id: 'exit', pos: [11, 0], r: 1.8, es: 'Salir a la calle', hy: 'Դուրս գալ փողոց', icon: '🚪', marker: true, action: () => go('city', [-8.8, 18]) },
    { id: 'cama', pos: [-7.3, -5.5], r: 1.8, es: 'Hacer la cama', hy: 'Անկողինը հավաքել', icon: '🛏️', action: () => open({ kind: 'chore', id: 'cama' }) },
    { id: 'ordenar', pos: [-7.2, -3], r: 1.4, es: 'Ordenar la habitación', hy: 'Կարգի բերել սենյակը', icon: '🧸', action: () => open({ kind: 'chore', id: 'ordenar' }) },
    { id: 'armario', pos: [-10.3, -1.5], r: 1.5, es: 'Abrir el armario / espejo', hy: 'Բացել պահարանը / հայելին', icon: '👗', action: () => open({ kind: 'wardrobe' }) },
    { id: 'diario', pos: [-5.2, -6.2], r: 1.4, es: 'Escribir en mi diario', hy: 'Գրել օրագրումս', icon: '📔', action: () => open({ kind: 'diary' }) },
    { id: 'mejoras', pos: [-4, -6.4], r: 1.2, es: 'Mejorar mi casa', hy: 'Բարելավել տունս', icon: '🛋️', action: () => open({ kind: 'upgrades' }) },
    { id: 'aspiradora', pos: [-10.6, 3.2], r: 1.5, es: 'Pasar la aspiradora', hy: 'Փոշեկուլով մաքրել', icon: '🧹', action: () => open({ kind: 'chore', id: 'aspiradora' }) },
    { id: 'lavadora', pos: [-10.4, 6.2], r: 1.4, es: 'Poner la lavadora', hy: 'Միացնել լվացքի մեքենան', icon: '🧺', action: () => open({ kind: 'chore', id: 'lavadora' }) },
    { id: 'basura', pos: [-5.2, 6.5], r: 1.3, es: 'Sacar la basura', hy: 'Աղբը դուրս տանել', icon: '🗑️', action: () => open({ kind: 'chore', id: 'basura' }) },
    { id: 'maleta', pos: [-7.2, -1.2], r: 1.2, es: 'Hacer la maleta', hy: 'Հավաքել ճամպրուկը', icon: '🧳', action: () => {
      const t = G().ticket
      if (!t) return G().toast('Primero compra un billete en el aeropuerto.', 'Նախ տոմս գնիր օդանավակայանում։', '🧳')
      open({ kind: 'pack', city: t })
    } },
    { id: 'plantas', pos: [10, -6.4], r: 1.5, es: 'Regar las plantas', hy: 'Ջրել բույսերը', icon: '🪴', action: () => open({ kind: 'chore', id: 'plantas' }) },
    { id: 'cocina', pos: [7.6, 6.4], r: 1.5, es: 'Cocinar', hy: 'Ճաշ պատրաստել', icon: '🍳', action: () => open({ kind: 'cook' }) },
    { id: 'platos', pos: [4.3, 6.4], r: 1.3, es: 'Fregar los platos', hy: 'Լվանալ սպասքը', icon: '🍽️', action: () => open({ kind: 'chore', id: 'platos' }) },
    { id: 'nevera', pos: [10.4, 6.2], r: 1.3, es: 'Abrir la nevera', hy: 'Բացել սառնարանը', icon: '🧊', action: () => open({ kind: 'fridge' }) },
    { id: 'mesa', pos: [6, 2.9], r: 1.6, es: 'Poner la mesa', hy: 'Սեղան գցել', icon: '🍴', action: () => open({ kind: 'chore', id: 'mesa' }) },
    { id: 'gata', pos: [1.2, -3.2], r: 1.4, es: 'Cuidar a Luna', hy: 'Խնամել Լունային', icon: '🐱', action: () => open({ kind: 'chore', id: 'gata' }) },
    { id: 'perro', pos: [8, -3], r: 1.4, es: 'Jugar con Toby', hy: 'Խաղալ Թոբիի հետ', icon: '🐶', action: () => open({ kind: 'chore', id: 'perro' }) },
  ]
  return finish({
    id: 'home', indoor: true, bounds: [-11.6, -7.6, 11.6, 7.6], floor: { c: '#e9d6c2', size: [24, 16], tex: 'wood' },
    parts, inters,
    npcs: [
      { id: 'mama', pos: [6.5, -2], dialog: () => (G().missionsDone.includes('c1_bienvenida') ? 'mama_revision' : 'mama_ayuda'), rot: Math.PI },
      { id: 'papa', pos: [9, 4.5], dialog: 'papa_charla', rot: -Math.PI / 2 },
    ],
    signs: [], spawn: [10, 0], extras: ['home'],
  })
}

// ───────────────────────── MARKET ─────────────────────────
export function marketScene(): SceneDef {
  const parts: Part[] = [...wallsRect(-12, -9, 12, 9, 4, '#f4fbf5', [{ side: 's', from: -1.5, to: 1.5 }])]
  const inters: Inter[] = []
  const signs: Sign[] = []
  const slots: [number, number][] = [[-7, -6], [0, -6], [7, -6], [-7, -1], [0, -1], [7, -1], [-7, 4]]
  SHELVES.forEach((sh, i) => {
    const [x, z] = slots[i]
    parts.push({ p: [x, 1, z], s: [5, 2, 1.2], c: '#ffffff', collide: true })
    for (let r = 0; r < 3; r++) {
      parts.push({ p: [x, 0.45 + r * 0.6, z + 0.62], s: [4.8, 0.05, 0.1], c: '#d7e8dc' })
      for (let k = 0; k < 7; k++) {
        const colors = ['#e0412d', '#f0d64a', '#6cbf4a', '#f39a2b', '#f4e7d1', '#b79ce6', '#c9a46a']
        parts.push({ p: [x - 2.1 + k * 0.7, 0.62 + r * 0.6, z + 0.45], s: [0.45, 0.32, 0.25], c: colors[(k + i + r) % colors.length], noShadow: true })
      }
    }
    signs.push({ text: sh.es, p: [x, 2.6, z + 0.62], w: 3.6, bg: '#4caf7a', fg: '#ffffff' })
    inters.push({ id: 'shelf_' + sh.id, pos: [x, z + 1.6], r: 1.8, es: `Mirar: ${sh.es}`, hy: `Նայել՝ ${sh.hy}`, icon: '🛒', action: () => open({ kind: 'shelf', id: sh.id }) })
  })
  // checkout
  parts.push({ p: [7, 0.5, 5.5], s: [3, 1, 1.2], c: '#9fcfae', collide: true }, { p: [7.8, 1.05, 5.5], s: [0.6, 0.1, 0.4], c: '#333' })
  signs.push({ text: 'Caja', p: [7, 2.6, 5.5], w: 1.8, bg: '#f4a9c0', fg: '#fff' })
  inters.push(
    { id: 'caja', pos: [7, 7], r: 1.8, es: 'Pagar en la caja', hy: 'Վճարել դրամարկղում', icon: '💳', marker: true, action: () => open({ kind: 'checkout' }) },
    { id: 'exit', pos: [0, 8], r: 1.8, es: 'Salir a la calle', hy: 'Դուրս գալ փողոց', icon: '🚪', marker: true, action: () => go('city', [8, 18]) },
  )
  return finish({
    id: 'market', indoor: true, bounds: [-11.6, -8.6, 11.6, 8.6], floor: { c: '#eef1ea', size: [24, 18], tex: 'tile' },
    parts, inters, npcs: [{ id: 'cajera', pos: [7, 4.6], dialog: 'cajera_pago', rot: 0 }], signs, spawn: [0, 7],
  })
}

// ───────────────────────── SPORT ─────────────────────────
export function sportScene(): SceneDef {
  const parts: Part[] = [
    ...wallsRect(-20, -14, 20, 14, 6, '#f1ecfa', [{ side: 's', from: -2, to: 2 }]),
    // dance floor
    { p: [-10, 0.03, -7], s: [16, 0.06, 12], c: '#e9d2c0', noShadow: true, wood: true },
    { p: [-10, 2.5, -13.8], s: [15, 3.5, 0.08], c: '#e4f0f8', metal: 0.9, rough: 0.05 },
    // stage
    { p: [-17, 0.4, 5], s: [5, 0.8, 7], c: '#b79ce6', collide: true },
    { p: [-19.7, 3, 5], s: [0.2, 4, 7], c: '#d8334a' },
    // yoga mats
    { p: [7, 0.03, -10], s: [1, 0.04, 2.2], c: '#c7b2ec', noShadow: true },
    { p: [9, 0.03, -10], s: [1, 0.04, 2.2], c: '#f4a9c0', noShadow: true },
    { p: [11, 0.03, -10], s: [1, 0.04, 2.2], c: '#9fd0c0', noShadow: true },
    // fitness
    { p: [16, 0.6, -10], s: [1.2, 1.2, 2.5], c: '#4b4560', collide: true },
    { p: [16, 1.3, -11], s: [1, 0.8, 0.3], c: '#2d2a38' },
    { p: [18.5, 0.5, -6], s: [1.2, 1, 1.2], c: '#7b61c9', collide: true },
    // tennis court
    { p: [10, 0.02, 6], s: [14, 0.04, 8], c: '#6c9e6a', noShadow: true },
    { p: [10, 0.5, 6], s: [0.06, 1, 8], c: '#ffffff', opacity: 0.6 },
    // pool
    { p: [-6, 0.02, 8], s: [10, 0.04, 6], c: '#7ec8e8', noShadow: true, opacity: 0.95 },
    { p: [-6, 0.12, 4.9], s: [10.4, 0.25, 0.25], c: '#ffffff' },
  ]
  const danceSpots: [string, number, number, string][] = [
    ['salsa', -15, -9, 'Salsa'], ['bachata', -11, -9, 'Bachata'], ['flamenco', -7, -9, 'Flamenco'], ['hiphop', -15, -4, 'Hip-hop'], ['contemporaneo', -7, -4, 'Contemporáneo'],
  ]
  const inters: Inter[] = danceSpots.map(([id, x, z, n]) => ({
    id: 'dance_' + id, pos: [x, z], r: 1.4, es: `Bailar ${n}`, hy: `Պարել ${n}`, icon: '💃', marker: true, action: () => open({ kind: 'dance', style: id }),
  }))
  for (const [, x, z] of danceSpots) parts.push({ t: 'cyl', p: [x, 0.07, z], s: [0.7, 0.04, 0.7], c: '#f4a9c0', emissive: '#a04060', noShadow: true })
  inters.push(
    { id: 'concurso', pos: [-14, 5], r: 2, es: 'Concurso de baile', hy: 'Պարային մրցույթ', icon: '🏆', marker: true, action: () => open({ kind: 'dance', style: 'concurso', competition: true }) },
    { id: 'yoga', pos: [9, -8.2], r: 1.8, es: 'Clase de yoga', hy: 'Յոգայի դաս', icon: '🧘', action: () => open({ kind: 'coach', id: 'yoga' }) },
    { id: 'fitness', pos: [16, -7.5], r: 1.8, es: 'Entrenar fitness', hy: 'Ֆիթնես մարզում', icon: '🏋️', action: () => open({ kind: 'coach', id: 'fitness' }) },
    { id: 'tenis', pos: [5, 6], r: 1.8, es: 'Jugar al tenis', hy: 'Թենիս խաղալ', icon: '🎾', action: () => open({ kind: 'coach', id: 'tenis' }) },
    { id: 'natacion', pos: [-6, 4.2], r: 1.8, es: 'Nadar en la piscina', hy: 'Լողալ լողավազանում', icon: '🏊', action: () => open({ kind: 'coach', id: 'natacion' }) },
    { id: 'exit', pos: [0, 13], r: 2, es: 'Salir a la calle', hy: 'Դուրս գալ փողոց', icon: '🚪', marker: true, action: () => go('city', [-8, -22]) },
  )
  const signs: Sign[] = [
    { text: 'Estudio de baile', p: [-10, 4.8, -13.7], w: 6, bg: '#d8334a', fg: '#fff' },
    { text: 'Escenario — Concurso', p: [-19.6, 5.4, 5], rotY: Math.PI / 2, w: 5, bg: '#ffffff', fg: '#7b3b8a' },
    { text: 'Yoga y fitness', p: [12, 4, -13.8], w: 5 },
    { text: 'Piscina', p: [-6, 3.6, 13.8], rotY: Math.PI, w: 3 },
    { text: 'Pista de tenis', p: [10, 3.6, 13.8], rotY: Math.PI, w: 4 },
  ]
  return finish({
    id: 'sport', indoor: true, bounds: [-19.6, -13.6, 19.6, 13.6], floor: { c: '#e3dcea', size: [40, 28], tex: 'tile' },
    parts, inters, npcs: [{ id: 'elena', pos: [-10, -11.5], dialog: 'elena_clase', rot: 0 }, { id: 'diego', pos: [14, 9], dialog: 'diego_deporte', rot: -Math.PI / 2 }], signs, spawn: [0, 11], extras: ['sport'],
  })
}

// ───────────────────────── MALL ─────────────────────────
export function mallScene(): SceneDef {
  const parts: Part[] = [...wallsRect(-15, -10, 15, 10, 6, '#fbf4fb', [{ side: 's', from: -2, to: 2 }])]
  const shops: [string, number, number, string, string, string][] = [
    ['ropa', -10, -6, 'Moda Bella', 'Ropa', '#f4a9c0'],
    ['zapatos', 0, -6, 'Paso a Paso', 'Zapatos', '#c7b2ec'],
    ['accesorios', 10, -6, 'Brillo', 'Accesorios', '#e6c98f'],
    ['belleza', 10, 4, 'Peluquería Glam', 'Peluquería y belleza', '#9fd0c0'],
  ]
  const inters: Inter[] = []
  const signs: Sign[] = []
  for (const [id, x, z, name, sub, c] of shops) {
    parts.push({ p: [x, 2.5, z - 3.6], s: [8, 5, 0.3], c })
    parts.push({ p: [x - 3.8, 2.5, z - 1.8], s: [0.3, 5, 3.6], c, collide: true })
    parts.push({ p: [x + 3.8, 2.5, z - 1.8], s: [0.3, 5, 3.6], c, collide: true })
    parts.push({ p: [x, 0.5, z - 2.6], s: [3, 1, 0.8], c: '#ffffff', collide: true })
    // racks
    for (let k = -1; k <= 1; k++) parts.push({ p: [x + k * 1.2, 1.3, z - 3.2], s: [0.8, 1.2, 0.2], c: ['#ee8fb0', '#b79ce6', '#f2f0ea', '#7c9cc6'][(k + 2) % 4] })
    signs.push({ text: name, sub, p: [x, 4.4, z - 3.4], w: 5 })
    inters.push({ id: 'shop_' + id, pos: [x, z - 1], r: 2, es: `Entrar en ${name}`, hy: `Մտնել ${name}`, icon: '🛍️', marker: true, action: () => open({ kind: 'boutique', shop: id }) })
  }
  // fitting room
  parts.push({ p: [-10, 1.5, 6.5], s: [3, 3, 0.2], c: '#d6b4d9' }, { p: [-11.6, 1.5, 5], s: [0.2, 3, 3], c: '#d6b4d9', collide: true }, { p: [-10, 1.5, 7.3], s: [1.2, 2.2, 0.05], c: '#e6f2fa', metal: 0.8, rough: 0.05 })
  signs.push({ text: 'Probadores', p: [-10, 3.4, 6.4], w: 3 })
  inters.push(
    { id: 'probador', pos: [-10, 4.5], r: 1.8, es: 'Probarme ropa (mi armario)', hy: 'Փորձել հագուստ (իմ պահարանը)', icon: '🪞', action: () => open({ kind: 'wardrobe' }) },
    { id: 'exit', pos: [0, 9], r: 2, es: 'Salir a la calle', hy: 'Դուրս գալ փողոց', icon: '🚪', marker: true, action: () => go('city', [8, -18]) },
  )
  // fountain center
  parts.push({ t: 'cyl', p: [0, 0.3, 2], s: [1.8, 0.6, 2], c: '#f0e6f5', collide: true })
  return finish({
    id: 'mall', indoor: true, bounds: [-14.6, -9.6, 14.6, 9.6], floor: { c: '#f3eef4', size: [30, 20], tex: 'tile' },
    parts, inters, npcs: [{ id: 'dependienta', pos: [-10, -8], dialog: 'dependienta_moda', rot: 0 }, { id: 'sofia', pos: [3, 5], dialog: 'sofia_moda', rot: Math.PI }], signs, spawn: [0, 7.5],
  })
}

// ───────────────────────── AIRPORT ─────────────────────────
export function airportScene(): SceneDef {
  const parts: Part[] = [
    ...wallsRect(-15, -10, 15, 10, 7, '#f2f5f9', [{ side: 's', from: -2, to: 2 }]),
    { p: [-10, 0.6, -7], s: [5, 1.2, 1.2], c: '#3d5a80', collide: true },
    { p: [0, 0.6, -7], s: [5, 1.2, 1.2], c: '#5b7fa8', collide: true },
    { p: [10, 0.6, -7], s: [5, 1.2, 1.2], c: '#9fb6cf', collide: true },
    { p: [0, 4.5, -9.8], s: [10, 2.4, 0.1], c: '#1e2a3a', emissive: '#0a1220' },
    // baggage belt
    { p: [10, 0.3, 4], s: [7, 0.6, 2.2], c: '#4b4f5a', collide: true },
    { p: [10, 0.62, 4], s: [6.6, 0.04, 1.8], c: '#2a2d33' },
    // gate
    { p: [-10, 1.5, 6], s: [0.2, 3, 4], c: '#c9d3df' },
    // chairs
    ...[-6, -4, -2].map((x) => ({ p: [x, 0.4, 7] as [number, number, number], s: [1.4, 0.8, 0.8] as [number, number, number], c: '#b79ce6', collide: true })),
  ]
  const signs: Sign[] = [
    { text: 'Billetes', p: [-10, 2.4, -7.6], w: 3, bg: '#3d5a80', fg: '#fff' },
    { text: 'Facturación', p: [0, 2.4, -7.6], w: 3, bg: '#5b7fa8', fg: '#fff' },
    { text: 'Objetos perdidos', p: [10, 2.4, -7.6], w: 3.5, bg: '#9fb6cf', fg: '#fff' },
    { text: 'SALIDAS · DEPARTURES', p: [0, 4.5, -9.7], w: 9, bg: '#1e2a3a', fg: '#ffd66b' },
    { text: 'Cinta 3', p: [10, 2.2, 5.3], w: 2, bg: '#ffd66b', fg: '#333' },
    { text: 'Puerta B12 — Embarque', p: [-10, 3.6, 8.2], w: 5, bg: '#f4a9c0', fg: '#fff' },
  ]
  const inters: Inter[] = [
    { id: 'billetes', pos: [-10, -5.6], r: 1.8, es: 'Comprar un billete', hy: 'Տոմս գնել', icon: '🎫', marker: true, action: () => open({ kind: 'travelmap' }) },
    { id: 'facturacion', pos: [0, -5.6], r: 1.8, es: 'Facturar', hy: 'Գրանցվել', icon: '🛄', marker: true, action: () => {
      const s = G()
      if (!s.ticket) return s.toast('Primero necesitas un billete.', 'Նախ քեզ տոմս է պետք։', '🎫')
      if (s.packedFor !== s.ticket) return s.toast('Primero haz la maleta (en casa o aquí, en el banco).', 'Նախ հավաքիր ճամպրուկը (տանը կամ այստեղ՝ նստարանի մոտ)։', '🧳')
      open({ kind: 'dialog', id: 'azafata_checkin' })
    } },
    { id: 'perdidos', pos: [10, -5.6], r: 1.8, es: 'Objetos perdidos', hy: 'Կորած իրեր', icon: '❓', action: () => open({ kind: 'dialog', id: 'objetos_perdidos' }) },
    { id: 'banco', pos: [-4, 6], r: 1.8, es: 'Hacer la maleta', hy: 'Հավաքել ճամպրուկը', icon: '🧳', action: () => {
      const t = G().ticket
      if (!t) return G().toast('Primero compra un billete.', 'Նախ տոմս գնիր։', '🎫')
      open({ kind: 'pack', city: t })
    } },
    { id: 'embarque', pos: [-9, 6], r: 1.8, es: 'Puerta de embarque', hy: 'Նստեցման դարպաս', icon: '✈️', marker: true, action: () => {
      const s = G()
      if (!s.ticket) return s.toast('No tienes billete.', 'Տոմս չունես։', '🎫')
      if (!s.checkedIn) return s.toast('Primero tienes que facturar.', 'Նախ պետք է գրանցվես։', '🛄')
      const city = cityById(s.ticket)
      s.set({ checkedIn: false, ticket: null, passport: s.passport.includes(city.id) ? s.passport : [...s.passport, city.id] })
      s.toast(`¡Bienvenida a ${city.name}! ${city.flag}`, `Բարի գալուստ ${city.hy}`, '✈️')
      go(`travel:${city.id}`, [0, 26])
      emit({ type: 'travel', id: city.id })
    } },
    { id: 'exit', pos: [0, 9], r: 2, es: 'Salir a la ciudad', hy: 'Դուրս գալ քաղաք', icon: '🚪', marker: true, action: () => go('city', [30, 35.5]) },
  ]
  return finish({
    id: 'airport', indoor: true, bounds: [-14.6, -9.6, 14.6, 9.6], floor: { c: '#eceff3', size: [30, 20], tex: 'tile' },
    parts, inters, npcs: [{ id: 'azafata', pos: [0, -8], dialog: 'azafata_checkin', rot: 0 }], signs, spawn: [0, 7.5],
  })
}

// ───────────────────────── TRAVEL CITY ─────────────────────────
export function travelScene(cityId: string): SceneDef {
  const city = cityById(cityId)
  const parts: Part[] = []
  const signs: Sign[] = []
  let seed = cityId.length * 31
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  // ring of buildings
  const ring: [number, number, number, number][] = []
  for (let x = -36; x <= 36; x += 10) ring.push([x, -38, 9, 8], [x, 38, 9, 8])
  for (let z = -28; z <= 28; z += 10) ring.push([-38, z, 8, 9], [38, z, 8, 9])
  for (const [x, z, w, d] of ring) {
    if (city.beach && z > 30) continue
    const h = 6 + rnd() * 10
    const c = city.buildings[Math.floor(rnd() * city.buildings.length)]
    parts.push({ p: [x, h / 2, z], s: [w, h, d], c, collide: true, facade: { cols: 3, rows: Math.round(h / 3), style: rnd() > 0.5 ? 'classic' : 'modern' } })
    parts.push({ p: [x, h + 0.2, z], s: [w + 0.4, 0.4, d + 0.4], c: city.accent })
  }
  // landmark collider handled in renderer; add a base collider
  parts.push({ p: [0, 0.15, -20], s: [12, 0.3, 10], c: '#e8dccb', collide: true })
  // buildings with function
  const fn: [string, number, number, string, string, string][] = [
    ['hotel', -18, 8, city.hotel.es, '🏨', '#ffffff'],
    ['museo', 18, -6, city.museum.es, '🏛️', '#f6efe3'],
    ['tienda', -18, -8, 'Tienda de recuerdos', '🎁', '#ffe6ef'],
    ['metro', 18, 10, city.metro.line, '🚇', '#dde8f5'],
  ]
  const inters: Inter[] = []
  for (const [id, x, z, name, icon, c] of fn) {
    parts.push({ p: [x, 3, z], s: [8, 6, 6], c, collide: true, facade: { cols: 3, rows: 2, style: 'shop' } })
    parts.push({ p: [x, 6.2, z], s: [8.4, 0.4, 6.4], c: city.accent })
    const doorX = x > 0 ? x - 4.9 : x + 4.9
    signs.push({ text: name, p: [x > 0 ? x - 4.05 : x + 4.05, 4.6, z], rotY: x > 0 ? -Math.PI / 2 : Math.PI / 2, w: 5 })
    inters.push({
      id, pos: [doorX, z], r: 2, es: name, hy: '', icon, marker: true,
      action: () => {
        if (id === 'hotel') open({ kind: 'hotel', city: cityId })
        if (id === 'museo') open({ kind: 'museum', city: cityId })
        if (id === 'tienda') open({ kind: 'souvenir', city: cityId })
        if (id === 'metro') open({ kind: 'metro', city: cityId })
      },
    })
  }
  inters.push(
    { id: 'foto', pos: [0, -12.5], r: 2.6, es: `Hacerme una foto: ${city.landmark.es}`, hy: 'Լուսանկարվել', icon: '📸', marker: true, action: () => open({ kind: 'photo', city: cityId }) },
    { id: 'taxi', pos: [8, 29.5], r: 2.4, es: 'Taxi al aeropuerto (volver a casa)', hy: 'Տաքսի դեպի օդանավակայան (վերադառնալ տուն)', icon: '🚕', marker: true, action: () => {
      G().toast('¡De vuelta a casa! ¡Qué viaje tan bonito!', 'Վերադարձ տուն։ Ինչ գեղեցիկ ճանապարհորդություն էր։', '🏠')
      go('airport', [0, 6])
    } },
  )
  parts.push({ p: [8, 0.7, 32], s: [2.2, 1.4, 4], c: '#f2c230', collide: true })
  signs.push({ text: 'TAXI', p: [8, 1.8, 29.9], w: 1.6, bg: '#222', fg: '#f2c230' })
  // trees & benches
  const extraColliders: SceneDef['colliders'] = []
  for (let i = 0; i < 14; i++) {
    const x = (rnd() - 0.5) * 56
    const z = (rnd() - 0.5) * 50
    if (Math.abs(x) < 9 && z < -10) continue
    if (Math.abs(x) < 6 && z > 20) continue
    if (fn.some(([, fx, fz]) => Math.abs(fx - x) < 6 && Math.abs(fz - z) < 5)) continue
    extraColliders.push({ x1: x - 0.4, z1: z - 0.4, x2: x + 0.4, z2: z + 0.4 })
    parts.push({ t: 'cyl', p: [x, 1, z], s: [0.18, 2, 0.22], c: '#7a5a3e' }, { t: 'sphere', p: [x, 2.6, z], s: [1.3, 0, 0], c: rnd() > 0.5 ? '#6aa85a' : '#82b96a' })
  }
  if (city.beach) {
    parts.push({ p: [0, 0.02, 44], s: [90, 0.04, 14], c: '#f3dfb0', noShadow: true })
    parts.push({ p: [0, 0.05, 56], s: [120, 0.06, 14], c: '#4aa3d8', opacity: 0.9, noShadow: true })
    for (let i = -3; i <= 3; i++) parts.push({ t: 'cone', p: [i * 9, 2, 44], s: [1.4, 0.5, 0], c: i % 2 ? '#f4a9c0' : '#ffffff' }, { t: 'cyl', p: [i * 9, 1, 44], s: [0.05, 2, 0.05], c: '#ddd' })
  }
  if (city.river) parts.push({ p: [-27, 0.04, 0], s: [5, 0.06, 70], c: '#6fb3d6', noShadow: true, opacity: 0.95 })
  const local = { id: 'local', pos: [5, 4] as [number, number], dialog: 'local_charla', label: city.local }
  return finish({
    id: `travel:${cityId}`, indoor: false, bounds: [-33, -33, 33, city.beach ? 48 : 33], floor: { c: city.ground, size: [140, 140], tex: 'tile' },
    parts, inters, npcs: [local, { id: 'recepcion', pos: [-12.5, 11], dialog: 'hotel_reserva', rot: Math.PI / 2 }], signs, spawn: [0, 26], extraColliders, extras: ['travel', city.landmark.kind],
  })
}

export function buildScene(id: SceneId): SceneDef {
  if (id === 'city') return cityScene()
  if (id === 'home') return homeScene()
  if (id === 'market') return marketScene()
  if (id === 'sport') return sportScene()
  if (id === 'mall') return mallScene()
  if (id === 'airport') return airportScene()
  if (id.startsWith('travel:')) return travelScene(id.slice(7))
  return homeScene()
}

// active registry, updated by Game3D
export const active: { def: SceneDef | null; spawnInters: Inter[] } = { def: null, spawnInters: [] }
