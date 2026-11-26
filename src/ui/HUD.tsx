import { useEffect, useRef, useState } from 'react'
import { useGame, playerLevel, xpForLevel } from '../store'
import { interact } from '../world/Game3D'
import { currentStep, nextStoryMission, activateMission } from '../events'
import { Es } from './common'
import { cityById } from '../data/cities'
import { isMobile } from '../world/util'
import { audio } from '../lib/audio'

const PLACE: Record<string, [string, string]> = {
  city: ['Villa Rosa', 'Վիլյա Ռոզա'],
  home: ['Mi casa', 'Իմ տունը'],
  market: ['Supermercado Fresco', 'Սուպերմարկետ'],
  sport: ['Centro Deportivo', 'Մարզական կենտրոն'],
  mall: ['Centro Comercial Lila', 'Առևտրի կենտրոն'],
  airport: ['Aeropuerto', 'Օդանավակայան'],
}

const WEATHER: Record<string, [string, string, string]> = {
  sol: ['☀️', 'Hace sol', 'Արևոտ է'],
  nubes: ['☁️', 'Está nublado', 'Ամպամած է'],
  lluvia: ['🌧️', 'Llueve', 'Անձրև է գալիս'],
}

function Joystick() {
  const set = useGame((s) => s.set)
  const ref = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const pid = useRef<number | null>(null)
  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    let dx = e.clientX - cx
    let dy = e.clientY - cy
    const max = r.width / 2 - 10
    const d = Math.hypot(dx, dy)
    if (d > max) {
      dx = (dx / d) * max
      dy = (dy / d) * max
    }
    knob.current!.style.transform = `translate(${dx}px, ${dy}px)`
    set({ input: { x: dx / max, y: -dy / max } })
  }
  const end = () => {
    pid.current = null
    knob.current!.style.transform = ''
    set({ input: { x: 0, y: 0 } })
  }
  return (
    <div
      ref={ref}
      className="joy"
      onPointerDown={(e) => {
        e.stopPropagation()
        audio()
        pid.current = e.pointerId
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={(e) => pid.current === e.pointerId && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="knob" ref={knob} />
    </div>
  )
}

export default function HUD() {
  const s = useGame()
  const [showJoy] = useState(isMobile || 'ontouchstart' in window)
  const lvl = playerLevel(s.xp)
  const pct = ((s.xp - xpForLevel(lvl)) / (xpForLevel(lvl + 1) - xpForLevel(lvl))) * 100
  const h = Math.floor(s.clock / 60)
  const m = Math.floor(s.clock % 60)
  const place = s.scene.startsWith('travel:') ? (() => { const c = cityById(s.scene.slice(7)); return [`${c.flag} ${c.name}`, c.hy] })() : PLACE[s.scene] || ['', '']
  const cs = currentStep()
  const w = WEATHER[s.weather]

  useEffect(() => {
    if (s.mode === 'story' && !s.activeMission) {
      const n = nextStoryMission()
      if (n) activateMission(n.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.mode, s.activeMission])

  return (
    <>
      <div className="hud-top">
        <div className="chip" title={place[1]}>📍 {place[0]}</div>
        <div className="chip" title="Եվրո">💶 {s.euros.toFixed(2)} €</div>
        <div className="chip hide-sm" title="Փորձ / մակարդակ">
          ⭐ Nv. {lvl}
          <div className="xpbar"><i style={{ width: `${Math.max(3, Math.min(100, pct))}%` }} /></div>
        </div>
        <div className="chip" title="Իսպաներենի մակարդակ" onClick={() => s.open({ kind: 'profile' })}>🇪🇸 {s.level}</div>
        <div className="chip hide-sm" title={w[2]}>
          {h < 7 || h >= 20 ? '🌙' : w[0]} {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}
        </div>
      </div>

      {cs && !s.overlay && (
        <div className="mission-card" onClick={() => s.open({ kind: 'missions' })}>
          <h4>🎯 {cs.mission.es}</h4>
          <div onClick={(e) => e.stopPropagation()}>
            <Es t={cs.step.es} hy={cs.step.hy} />
          </div>
          <div className="hy">{cs.step.hy}</div>
          <div className="prog">Paso {cs.idx + 1} de {cs.mission.steps.length}</div>
        </div>
      )}

      {!s.overlay && (
        <div className="side-menu">
          <button onClick={() => s.open({ kind: 'missions' })}>🎯<span>Misiones · Առաքելություններ</span></button>
          <button onClick={() => s.open({ kind: 'games' })}>🎮<span>Minijuegos · Խաղեր</span></button>
          <button onClick={() => s.open({ kind: 'dictionary' })}>📚<span>Mi diccionario · Բառարան</span></button>
          <button onClick={() => s.open({ kind: 'diary' })}>📔<span>Mi diario · Օրագիր</span></button>
          <button onClick={() => s.open({ kind: 'phone' })}>📱<span>Móvil · Հեռախոս</span></button>
          <button onClick={() => s.open({ kind: 'wardrobe' })}>👗<span>Armario · Պահարան</span></button>
          <button onClick={() => s.open({ kind: 'profile' })}>👤<span>Perfil · Պրոֆիլ</span></button>
          <button onClick={() => s.open({ kind: 'help' })}>❓<span>Ayuda · Օգնություն</span></button>
        </div>
      )}

      {!s.overlay && (
        <div className="interact">
          {s.nearby && (
            <div className="prompt">
              <b>{s.nearby.es}</b>
              {s.nearby.hy && <div className="hy">{s.nearby.hy}</div>}
              {!showJoy && <div className="hy">Pulsa E · Սեղմիր E</div>}
            </div>
          )}
          <div className="row">
            {showJoy && (
              <button className={'runbtn' + (s.run ? ' on' : '')} onClick={() => s.set({ run: !s.run })} title="Correr">🏃‍♀️</button>
            )}
            {s.nearby && (
              <button className="big" onClick={() => interact()}>
                ✋
              </button>
            )}
          </div>
        </div>
      )}

      {showJoy && !s.overlay && <Joystick />}

      <div className="toasts">
        {s.toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.icon} {t.es}
            {t.hy && <small>{t.hy}</small>}
          </div>
        ))}
      </div>
    </>
  )
}
