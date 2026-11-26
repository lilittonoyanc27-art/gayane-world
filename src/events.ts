import { useGame, type GameEvent, type GameState } from './store'
import { MISSIONS, missionById, DAILY_POOL, type MStep } from './data/missions'
import { sfx } from './lib/audio'

export interface Achievement {
  id: string
  es: string
  hy: string
  icon: string
  check: (s: GameState) => boolean
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primera_tarea', es: 'Primera tarea', hy: 'Առաջին գործը', icon: '🧹', check: (s) => (s.stats.chore || 0) >= 1 },
  { id: 'ama_casa', es: 'Reina del hogar (20 tareas)', hy: 'Տան թագուհի (20 գործ)', icon: '👑', check: (s) => (s.stats.chore || 0) >= 20 },
  { id: 'chef', es: 'Chef en prácticas (5 recetas)', hy: 'Սկսնակ խոհարար (5 բաղադրատոմս)', icon: '👩‍🍳', check: (s) => (s.stats.cook || 0) >= 5 },
  { id: 'bailarina', es: 'Bailarina (10 bailes)', hy: 'Պարուհի (10 պար)', icon: '💃', check: (s) => (s.stats.dance || 0) >= 10 },
  { id: 'campeona', es: 'Ganadora del concurso de baile', hy: 'Պարային մրցույթի հաղթող', icon: '🏆', check: (s) => s.missionsDone.includes('c3_concurso') },
  { id: 'viajera', es: 'Viajera (3 ciudades)', hy: 'Ճանապարհորդ (3 քաղաք)', icon: '🧳', check: (s) => s.passport.length >= 3 },
  { id: 'trotamundos', es: 'Trotamundos (todas las ciudades)', hy: 'Աշխարհագնաց (բոլոր քաղաքները)', icon: '🌍', check: (s) => s.passport.length >= 11 },
  { id: 'coleccionista', es: 'Coleccionista (5 recuerdos)', hy: 'Հավաքորդ (5 հուշանվեր)', icon: '🎁', check: (s) => s.souvenirs.length >= 5 },
  { id: 'palabras50', es: '50 expresiones en el diccionario', hy: '50 արտահայտություն բառարանում', icon: '📚', check: (s) => s.dictionary.length >= 50 },
  { id: 'palabras20', es: '20 expresiones aprendidas', hy: '20 սովորած արտահայտություն', icon: '📖', check: (s) => s.dictionary.length >= 20 },
  { id: 'escritora', es: 'Escritora (5 entradas del diario)', hy: 'Գրող (5 օրագրային գրառում)', icon: '✍️', check: (s) => s.diary.length >= 5 },
  { id: 'jugona', es: 'Jugona (10 minijuegos)', hy: 'Խաղասեր (10 մինի-խաղ)', icon: '🎮', check: (s) => (s.stats.minigame || 0) >= 10 },
  { id: 'misiones10', es: '10 misiones completadas', hy: '10 ավարտված առաքելություն', icon: '⭐', check: (s) => s.missionsDone.length >= 10 },
  { id: 'misiones30', es: '30 misiones completadas', hy: '30 ավարտված առաքելություն', icon: '🌟', check: (s) => s.missionsDone.length >= 30 },
  { id: 'misiones60', es: '¡Todas las misiones!', hy: 'Բոլոր առաքելությունները', icon: '💎', check: (s) => s.missionsDone.length >= 60 },
  { id: 'rica', es: 'Ahorradora (300 €)', hy: 'Խնայող (300 €)', icon: '💶', check: (s) => s.euros >= 300 },
  { id: 'fashion', es: 'Fashionista (10 prendas)', hy: 'Ֆեշնիստա (10 հագուստ)', icon: '👗', check: (s) => s.owned.length >= 16 },
  { id: 'decoradora', es: 'Decoradora (3 mejoras)', hy: 'Դիզայներ (3 բարելավում)', icon: '🛋️', check: (s) => s.upgrades.length >= 3 },
  { id: 'amiga', es: 'Buena amiga (10 conversaciones)', hy: 'Լավ ընկերուհի (10 զրույց)', icon: '💬', check: (s) => (s.stats.talk || 0) >= 10 },
  { id: 'detective', es: 'Detective (10 pistas)', hy: 'Խուզարկու (10 հուշում)', icon: '🔍', check: (s) => (s.stats.find || 0) >= 10 },
  { id: 'nivelB1', es: 'Nivel B1 alcanzado', hy: 'B1 մակարդակ', icon: '🎓', check: (s) => s.level === 'B1' || s.level === 'B2' },
  { id: 'deportista', es: 'Deportista (5 sesiones)', hy: 'Մարզիկ (5 մարզում)', icon: '🏅', check: (s) => (s.stats.sport || 0) >= 5 },
]

function stepMatches(step: MStep, e: GameEvent) {
  const m = step.match
  if (m.type !== e.type) return false
  if (m.id && m.id !== e.id) return false
  if (m.min !== undefined && (e.value ?? 0) < m.min) return false
  if (m.max !== undefined && (e.value ?? Infinity) > m.max) return false
  return true
}

export function nextStoryMission(s = useGame.getState()) {
  return MISSIONS.find((m) => !s.missionsDone.includes(m.id))
}

export function activateMission(id: string) {
  const s = useGame.getState()
  s.set({ activeMission: id, missionStep: { ...s.missionStep, [id]: s.missionStep[id] || 0 } })
  const m = missionById(id)
  if (m) s.toast(`Misión: ${m.es}`, m.hy, '🎯')
}

export function currentStep() {
  const s = useGame.getState()
  if (!s.activeMission) return null
  const m = missionById(s.activeMission)
  if (!m) return null
  return { mission: m, idx: s.missionStep[m.id] || 0, step: m.steps[s.missionStep[m.id] || 0] }
}

export function emit(e: GameEvent) {
  const s = useGame.getState()
  s.stat(e.type)
  if (e.type === 'checkin') s.set({ checkedIn: true })
  if (e.type === 'dance' || e.type === 'minigame') {
    const key = `${e.type}:${e.id}`
    if ((e.value ?? 0) > (s.gameBest[key] || 0)) s.set({ gameBest: { ...s.gameBest, [key]: e.value ?? 0 } })
  }

  // Daily tasks
  const daily = useGame.getState().daily
  for (const id of daily.ids) {
    if (daily.done.includes(id)) continue
    const d = DAILY_POOL.find((x) => x.id === id)
    if (d && d.match.type === e.type) {
      useGame.getState().set({ daily: { ...daily, done: [...daily.done, id] } })
      useGame.getState().addXP(15)
      useGame.getState().addEuros(5)
      useGame.getState().toast(`Tarea diaria: ${d.es} ✔`, d.hy, '📅')
      break
    }
  }

  // Missions
  const st = useGame.getState()
  if (st.activeMission) {
    const m = missionById(st.activeMission)
    if (m) {
      const idx = st.missionStep[m.id] || 0
      const step = m.steps[idx]
      if (step && stepMatches(step, e)) {
        const nidx = idx + 1
        st.set({ missionStep: { ...st.missionStep, [m.id]: nidx } })
        sfx('step')
        if (nidx >= m.steps.length) {
          st.set({ missionsDone: [...st.missionsDone.filter((x) => x !== m.id), m.id], activeMission: null })
          st.addXP(m.reward.xp)
          st.addEuros(m.reward.euros)
          st.toast(`¡Misión completada! +${m.reward.xp} XP, +${m.reward.euros} €`, `Առաքելությունն ավարտված է՝ ${m.hy}`, '🏅')
          sfx('win')
          if (st.mode === 'story') {
            const next = nextStoryMission()
            if (next) setTimeout(() => activateMission(next.id), 2500)
          }
        } else {
          const ns = m.steps[nidx]
          st.toast(`✔ ${step.es}`, `Հաջորդը՝ ${ns.hy}`, '✅')
        }
      }
    }
  }
  checkAchievements()
}

export function checkAchievements() {
  const s = useGame.getState()
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements.includes(a.id) && a.check(s)) {
      s.set({ achievements: [...useGame.getState().achievements, a.id] })
      s.addXP(25)
      s.toast(`¡Logro: ${a.es}!`, a.hy, a.icon)
      sfx('win')
    }
  }
}

export function reward(xp: number, euros = 0) {
  const s = useGame.getState()
  if (xp) s.addXP(xp)
  if (euros) s.addEuros(euros)
}
