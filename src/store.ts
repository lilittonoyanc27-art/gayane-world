import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Level } from './data/phrases'
import { todayKey } from './lib/text'

export type SceneId = 'city' | 'home' | 'market' | 'sport' | 'mall' | 'airport' | `travel:${string}`

export interface Outfit {
  hair: string
  hairColor: string
  top: string
  bottom: string
  shoes: string
  acc: string
}

export interface DictEntry {
  es: string
  hy: string
  added: number
  practiced: number
  correct: number
}

export interface Mistake {
  t: number
  ctx: string
  wrong: string
  right: string
  hy: string
}

export interface DiaryEntry {
  t: number
  q: string
  text: string
  corrected: string
  notes: string[]
}

export type GameEvent = {
  type:
    | 'talk'
    | 'chore'
    | 'cook'
    | 'dance'
    | 'sport'
    | 'buy'
    | 'pay'
    | 'travel'
    | 'visit'
    | 'find'
    | 'minigame'
    | 'diary'
    | 'outfit'
    | 'enter'
    | 'hotel'
    | 'metro'
    | 'museum'
    | 'photo'
    | 'souvenir'
    | 'ticket'
    | 'pack'
    | 'checkin'
    | 'write'
    | 'upgrade'
    | 'phone'
  id?: string
  value?: number
}

export type Overlay =
  | { kind: 'dialog'; id: string }
  | { kind: 'chore'; id: string }
  | { kind: 'cook' }
  | { kind: 'shelf'; id: string }
  | { kind: 'checkout' }
  | { kind: 'dance'; style: string; competition?: boolean }
  | { kind: 'coach'; id: string }
  | { kind: 'boutique'; shop: string }
  | { kind: 'wardrobe' }
  | { kind: 'travelmap' }
  | { kind: 'pack'; city: string }
  | { kind: 'hotel'; city: string }
  | { kind: 'metro'; city: string }
  | { kind: 'museum'; city: string }
  | { kind: 'souvenir'; city: string }
  | { kind: 'photo'; city: string }
  | { kind: 'diary' }
  | { kind: 'dictionary' }
  | { kind: 'missions' }
  | { kind: 'games'; game?: string }
  | { kind: 'profile' }
  | { kind: 'phone' }
  | { kind: 'upgrades' }
  | { kind: 'fridge' }
  | { kind: 'practice'; phrases: { es: string; hy: string }[]; after?: GameEvent }
  | { kind: 'find'; id: string }
  | { kind: 'help' }

export interface Toast {
  id: number
  es: string
  hy?: string
  icon?: string
}

interface Persisted {
  started: boolean
  level: Level
  mode: 'story' | 'free'
  euros: number
  xp: number
  outfit: Outfit
  owned: string[]
  upgrades: string[]
  inventory: Record<string, number>
  dictionary: DictEntry[]
  mistakes: Mistake[]
  diary: DiaryEntry[]
  activeMission: string | null
  missionStep: Record<string, number>
  missionsDone: string[]
  achievements: string[]
  daily: { date: string; ids: string[]; done: string[] }
  passport: string[]
  souvenirs: string[]
  stats: Record<string, number>
  gameBest: Record<string, number>
  ticket: string | null
  packedFor: string | null
  checkedIn: boolean
  hotelIn: string[]
  scene: SceneId
  pos: [number, number]
}

interface Runtime {
  overlay: Overlay | null
  toasts: Toast[]
  nearby: { id: string; es: string; hy: string } | null
  input: { x: number; y: number }
  run: boolean
  interactTick: number
  clock: number // minutes 0..1440
  weather: 'sol' | 'nubes' | 'lluvia'
  timeScale: number
  danceMove: string | null
  riding: boolean
  camYaw: number
  wordPopup: { word: string; sentence: string; hy?: string; x: number; y: number } | null
}

interface Actions {
  set: (p: Partial<Persisted & Runtime>) => void
  open: (o: Overlay | null) => void
  toast: (es: string, hy?: string, icon?: string) => void
  addXP: (n: number) => void
  addEuros: (n: number) => void
  stat: (k: string, n?: number) => void
  learn: (es: string, hy: string) => void
  practiced: (es: string, ok: boolean) => void
  mistake: (m: Omit<Mistake, 't'>) => void
  goto: (scene: SceneId, pos?: [number, number]) => void
  addItem: (id: string, n?: number) => void
  useItem: (id: string, n?: number) => boolean
  reset: () => void
}

export type GameState = Persisted & Runtime & Actions

const initial: Persisted = {
  started: false,
  level: 'A1',
  mode: 'story',
  euros: 120,
  xp: 0,
  outfit: { hair: 'long', hairColor: '#3b2219', top: 'top_pink', bottom: 'jeans', shoes: 'sneakers_white', acc: 'none' },
  owned: ['top_pink', 'jeans', 'sneakers_white', 'long', 'ponytail', 'none', 'tshirt_white', 'skirt_beige'],
  upgrades: [],
  inventory: { huevos: 6, patatas: 4, leche: 1, harina: 1, aceite: 1, sal: 1, azucar: 1 },
  dictionary: [],
  mistakes: [],
  diary: [],
  activeMission: null,
  missionStep: {},
  missionsDone: [],
  achievements: [],
  daily: { date: '', ids: [], done: [] },
  passport: [],
  souvenirs: [],
  stats: {},
  gameBest: {},
  ticket: null,
  packedFor: null,
  checkedIn: false,
  hotelIn: [],
  scene: 'home',
  pos: [0, 2],
}

let toastId = 1

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...initial,
      overlay: null,
      toasts: [],
      nearby: null,
      input: { x: 0, y: 0 },
      run: false,
      interactTick: 0,
      clock: 8 * 60,
      weather: 'sol',
      timeScale: 1,
      danceMove: null,
      riding: false,
      camYaw: 0,
      wordPopup: null,
      set: (p) => set(p as any),
      open: (o) => set({ overlay: o, wordPopup: null }),
      toast: (es, hy, icon) => {
        const id = toastId++
        set({ toasts: [...get().toasts, { id, es, hy, icon }].slice(-4) })
        setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 3800)
      },
      addXP: (n) => set({ xp: get().xp + n }),
      addEuros: (n) => set({ euros: Math.max(0, Math.round((get().euros + n) * 100) / 100) }),
      stat: (k, n = 1) => set({ stats: { ...get().stats, [k]: (get().stats[k] || 0) + n } }),
      learn: (es, hy) => {
        const d = get().dictionary
        if (d.some((e) => e.es === es)) return
        set({ dictionary: [{ es, hy, added: Date.now(), practiced: 0, correct: 0 }, ...d] })
      },
      practiced: (es, ok) =>
        set({
          dictionary: get().dictionary.map((e) =>
            e.es === es ? { ...e, practiced: e.practiced + 1, correct: e.correct + (ok ? 1 : 0) } : e,
          ),
        }),
      mistake: (m) => set({ mistakes: [{ ...m, t: Date.now() }, ...get().mistakes].slice(0, 200) }),
      goto: (scene, pos) => set({ scene, pos: pos || [0, 0], overlay: null, nearby: null, riding: scene === 'city' ? get().riding : false }),
      addItem: (id, n = 1) => set({ inventory: { ...get().inventory, [id]: (get().inventory[id] || 0) + n } }),
      useItem: (id, n = 1) => {
        const have = get().inventory[id] || 0
        if (have < n) return false
        set({ inventory: { ...get().inventory, [id]: have - n } })
        return true
      },
      reset: () => set({ ...initial, overlay: null }),
    }),
    {
      name: 'gayane-world-save-v1',
      partialize: (s) => {
        const out: any = {}
        for (const k of Object.keys(initial)) out[k] = (s as any)[k]
        return out
      },
    },
  ),
)

export const playerLevel = (xp: number) => Math.floor(Math.sqrt(xp / 60)) + 1
export const xpForLevel = (lvl: number) => (lvl - 1) * (lvl - 1) * 60

// Shared mutable runtime (not reactive) for per-frame data
export const runtime = {
  playerPos: { x: 0, z: 0 },
  playerRot: 0,
  speed: 0,
}

export function ensureDaily(allIds: string[]) {
  const s = useGame.getState()
  if (s.daily.date === todayKey()) return
  const ids = [...allIds].sort(() => Math.random() - 0.5).slice(0, 3)
  s.set({ daily: { date: todayKey(), ids, done: [] } })
}
