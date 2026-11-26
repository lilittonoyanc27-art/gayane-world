import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../store'
import { Es, EsHy, Panel } from './common'
import { music, STYLES, sfx, audio } from '../lib/audio'
import { emit, reward } from '../events'
import { speak } from '../lib/speech'
import { levelIdx } from '../data/phrases'
import { pick, shuffle } from '../lib/text'

const LANES = [
  { key: ['ArrowLeft', 'KeyA'], icon: '⬅️', color: '#f39a2b', move: 'left', cmds: [['Gira a la izquierda', 'Թեքվիր ձախ'], ['Paso a la izquierda', 'Քայլ դեպի ձախ'], ['Mueve la cadera a la izquierda', 'Կոնքը շարժիր ձախ']] },
  { key: ['ArrowUp', 'KeyW'], icon: '⬆️', color: '#e46b8f', move: 'up', cmds: [['Levanta los brazos', 'Բարձրացրու ձեռքերդ'], ['¡Brazos arriba!', 'Ձեռքերը վեր'], ['Salta', 'Ցատկիր']] },
  { key: ['ArrowDown', 'KeyS'], icon: '⬇️', color: '#7b61c9', move: 'back', cmds: [['Da un paso hacia atrás', 'Մի քայլ հետ գնա'], ['Agáchate', 'Կռացիր'], ['Paso atrás', 'Քայլ հետ']] },
  { key: ['ArrowRight', 'KeyD'], icon: '➡️', color: '#4aa3a2', move: 'right', cmds: [['Gira a la derecha', 'Թեքվիր աջ'], ['Paso a la derecha', 'Քայլ դեպի աջ'], ['Da una vuelta a la derecha', 'Պտույտ արա դեպի աջ']] },
]

interface Note {
  t: number
  lane: number
  es: string
  hy: string
  hit?: 'perfect' | 'good' | 'miss'
}

const TRAVEL = 2.2 // seconds from top to hit line

export function DanceView({ style, competition }: { style: string; competition?: boolean }) {
  const s = useGame()
  const st = STYLES[style] || STYLES.salsa
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro')
  const [diff, setDiff] = useState(Math.min(3, levelIdx(s.level) + (competition ? 1 : 0)))
  const notes = useRef<Note[]>([])
  const [, setTick] = useState(0)
  const [judge, setJudge] = useState<{ txt: string; k: number } | null>(null)
  const [combo, setCombo] = useState(0)
  const raf = useRef(0)
  const len = competition ? 44 : 34 // seconds

  const build = () => {
    const beat = 60 / st.bpm
    const every = diff >= 2 ? 1 : 2
    const out: Note[] = []
    let t = 2.4
    let k = 0
    while (t < len) {
      const lane = (k * 7 + Math.floor(Math.random() * 4)) % 4
      const [es, hy] = pick(LANES[lane].cmds.slice(0, diff >= 1 ? 3 : 1))
      out.push({ t, lane, es, hy })
      t += beat * every * (Math.random() < 0.2 && diff < 2 ? 2 : 1)
      if (style === 'flamenco' && k % 4 === 3) t += beat
      k++
    }
    notes.current = out
  }

  const start = () => {
    audio()
    build()
    music.play(style)
    setPhase('play')
    setCombo(0)
  }

  useEffect(() => {
    if (phase !== 'play') return
    const loop = () => {
      const now = music.time()
      let changed = false
      for (const n of notes.current) {
        if (!n.hit && now - n.t > 0.3) {
          n.hit = 'miss'
          changed = true
          setCombo(0)
          setJudge({ txt: '¡Fallo!', k: Math.random() })
        }
      }
      if (now > len + 1.2) {
        music.stop()
        setPhase('end')
        useGame.getState().set({ danceMove: null })
        return
      }
      setTick((x) => x + 1)
      void changed
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [phase])

  useEffect(() => () => { music.stop(); useGame.getState().set({ danceMove: null }) }, [])

  const hitLane = (lane: number) => {
    if (phase !== 'play') return
    const now = music.time()
    const cand = notes.current.filter((n) => !n.hit && n.lane === lane && Math.abs(n.t - now) < 0.32).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0]
    useGame.getState().set({ danceMove: LANES[lane].move })
    setTimeout(() => useGame.getState().set({ danceMove: 'groove' }), 280)
    if (!cand) {
      sfx('bad')
      setCombo(0)
      return
    }
    const d = Math.abs(cand.t - now)
    cand.hit = d < 0.12 ? 'perfect' : 'good'
    setCombo((c) => c + 1)
    setJudge({ txt: cand.hit === 'perfect' ? '¡Perfecto!' : '¡Bien!', k: Math.random() })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = LANES.findIndex((l) => l.key.includes(e.code))
      if (i >= 0) {
        e.preventDefault()
        hitLane(i)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const total = notes.current.length || 1
  const perfect = notes.current.filter((n) => n.hit === 'perfect').length
  const good = notes.current.filter((n) => n.hit === 'good').length
  const score = Math.round(((perfect + good * 0.6) / total) * 100)

  if (phase === 'intro')
    return (
      <Panel>
        <h2>{st.emoji} {competition ? 'Concurso de baile' : st.es}</h2>
        <div className="sub">{competition ? 'Պարային մրցույթ' : st.hy} · {st.bpm} BPM</div>
        <div className="feedback info">
          <Es t="Escucha a la profe y sigue el ritmo. Pulsa la flecha correcta cuando la instrucción llegue a la línea." hy="Լսիր ուսուցչուհուն և հետևիր ռիթմին։ Սեղմիր ճիշտ սլաքը, երբ հրահանգը հասնի գծին։" />
          <div className="hy">Լսիր ուսուցչուհուն և հետևիր ռիթմին։ Սեղմիր ճիշտ սլաքը, երբ հրահանգը հասնի գծին։</div>
        </div>
        <h3>Instrucciones</h3>
        {LANES.map((l, i) => (
          <div key={i} className="row" style={{ marginBottom: 4 }}>
            <span style={{ fontSize: 22 }}>{l.icon}</span>
            {l.cmds.map(([es, hy]) => <span key={es} className="tag" title={hy}>{es}</span>)}
          </div>
        ))}
        <h3>Dificultad</h3>
        <div className="tabs">
          {['Fácil (flechas)', 'Normal', 'Difícil (solo español)', 'Experta'].map((d, i) => (
            <button key={i} className={diff === i ? 'on' : ''} onClick={() => setDiff(i)}>{d}</button>
          ))}
        </div>
        <div className="hy">Դժվար մակարդակներում սլաքները չեն երևում՝ պետք է հասկանալ իսպաներեն հրահանգը։</div>
        <button className="btn" style={{ marginTop: 12, fontSize: 18 }} onClick={start}>💃 ¡A bailar!</button>
      </Panel>
    )

  if (phase === 'end') {
    const win = score >= (competition ? 70 : 50)
    return (
      <Panel>
        <h2>{win ? '🏆 ¡Bravo!' : '💪 ¡Inténtalo otra vez!'}</h2>
        <div style={{ fontSize: 48, textAlign: 'center', fontWeight: 800 }}>{score} pts</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <span className="tag">Perfecto: {perfect}</span><span className="tag">Bien: {good}</span><span className="tag">Fallos: {total - perfect - good}</span>
        </div>
        {competition && (
          <div className="row" style={{ justifyContent: 'center', margin: '10px 0' }}>
            {['Jurado 1', 'Jurado 2', 'Jurado 3'].map((j, i) => (
              <div key={j} className="card"><b>{j}</b><div style={{ fontSize: 26 }}>{Math.max(1, Math.min(10, Math.round(score / 10 + (i - 1) * 0.5)))}</div></div>
            ))}
          </div>
        )}
        <EsHy es={win ? 'Cada vez lo hago mejor.' : 'Me cuesta un poco, pero lo voy a conseguir.'} hy={win ? 'Ամեն անգամ ավելի լավ եմ անում։' : 'Մի քիչ դժվար է, բայց ես կհաջողեմ։'} big />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn" onClick={() => { reward(Math.round(score / 2), win && competition ? 30 : 0); emit({ type: 'dance', id: style, value: score }); s.learn('Sigue el ritmo.', 'Հետևիր ռիթմին։'); s.open(null) }}>Terminar ✔</button>
          <button className="btn ghost" onClick={() => { emit({ type: 'dance', id: style, value: score }); setPhase('intro') }}>Inténtalo otra vez ↺</button>
        </div>
      </Panel>
    )
  }

  const now = music.time()
  const showArrows = diff <= 1
  const upcoming = notes.current.find((n) => !n.hit && n.t > now - 0.1)
  return (
    <div className="overlay bottom">
      <div className="panel" style={{ width: 'min(560px, 100%)', padding: 12 }}>
        <div className="between" style={{ marginBottom: 6 }}>
          <b>{st.emoji} {st.es}</b>
          <span className="tag">Combo ×{combo}</span>
          <span className="tag">{score} pts</span>
          <button className="btn small ghost" onClick={() => { music.stop(); setPhase('end') }}>Parar</button>
        </div>
        <div className="feedback info" style={{ textAlign: 'center', fontSize: 20, fontWeight: 700, margin: '0 0 6px' }}>
          {upcoming ? upcoming.es : '…'}
          {diff === 0 && upcoming && <div className="hy">{upcoming.hy}</div>}
        </div>
        <div className="lanes" style={{ height: 260 }}>
          {LANES.map((l, li) => (
            <div className="lane" key={li}>
              {notes.current.filter((n) => n.lane === li && !n.hit && n.t - now < TRAVEL && n.t - now > -0.3).map((n, i) => {
                const y = (1 - (n.t - now) / TRAVEL) * (260 - 60)
                return (
                  <div key={i} className="note" style={{ top: y - 28, background: l.color, width: showArrows ? 56 : '90%', fontSize: showArrows ? 26 : 11, padding: 2, textAlign: 'center', lineHeight: 1.1 }}>
                    {showArrows ? l.icon : n.es}
                  </div>
                )
              })}
            </div>
          ))}
          <div className="hitline" />
          {judge && <div className="judge" key={judge.k}>{judge.txt}</div>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginTop: 8 }}>
          {LANES.map((l, i) => (
            <button key={i} className="lanebtn" style={{ background: l.color }} onPointerDown={(e) => { e.preventDefault(); hitLane(i) }}>
              {l.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const COACH: Record<string, { es: string; hy: string; icon: string; anim: string; cmds: [string, string, string][] }> = {
  yoga: { es: 'Clase de yoga', hy: 'Յոգայի դաս', icon: '🧘', anim: 'yoga', cmds: [['Levanta los brazos', 'Բարձրացրու ձեռքերդ', '🙆‍♀️'], ['Respira hondo', 'Խորը շունչ քաշիր', '🌬️'], ['Dobla la pierna derecha', 'Ծալիր աջ ոտքդ', '🦵'], ['Cierra los ojos', 'Փակիր աչքերդ', '😌'], ['Estira la espalda', 'Ձգիր մեջքդ', '🧘‍♀️'], ['Junta las manos', 'Միացրու ձեռքերդ', '🙏']] },
  fitness: { es: 'Entrenamiento de fitness', hy: 'Ֆիթնես մարզում', icon: '🏋️', anim: 'groove', cmds: [['Haz diez sentadillas', 'Արա տասը կքանիստ', '🏋️‍♀️'], ['Salta a la comba', 'Պարանով ցատկիր', '🪢'], ['Corre en la cinta', 'Վազիր վազքուղու վրա', '🏃‍♀️'], ['Bebe agua', 'Ջուր խմիր', '💧'], ['Descansa un minuto', 'Մեկ րոպե հանգստացիր', '⏸️'], ['Haz flexiones', 'Արա հրումներ', '💪']] },
  tenis: { es: 'Entrenamiento de tenis', hy: 'Թենիսի մարզում', icon: '🎾', anim: 'right', cmds: [['Golpea la pelota', 'Հարվածիր գնդակին', '🎾'], ['Corre a la red', 'Վազիր դեպի ցանցը', '🥅'], ['Saca', 'Սկսիր խաղը (սերվ)', '⬆️'], ['Espera la pelota', 'Սպասիր գնդակին', '⏳'], ['Coge la raqueta', 'Վերցրու ռակետը', '🏸'], ['Mira la pelota', 'Նայիր գնդակին', '👀']] },
  natacion: { es: 'Clase de natación', hy: 'Լողի դաս', icon: '🏊', anim: 'swim', cmds: [['Nada a crol', 'Լողա կրոլով', '🏊‍♀️'], ['Nada de espaldas', 'Լողա մեջքի վրա', '🔄'], ['Respira', 'Շնչիր', '🌬️'], ['Mueve las piernas', 'Շարժիր ոտքերդ', '🦵'], ['Bucea', 'Սուզվիր', '🤿'], ['Toca la pared', 'Դիպչիր պատին', '🧱']] },
}

export function CoachView({ id }: { id: string }) {
  const c = COACH[id]
  const s = useGame()
  const rounds = useMemo(() => shuffle([...c.cmds, ...c.cmds]).slice(0, 8), [c])
  const [i, setI] = useState(-1)
  const [ok, setOk] = useState(0)
  const [time, setTime] = useState(100)
  const [res, setRes] = useState<null | boolean>(null)
  const cur = rounds[i]
  const opts = useMemo(() => (cur ? shuffle([cur, ...shuffle(c.cmds.filter((x) => x !== cur)).slice(0, 3)]) : []), [cur, c])
  const limit = [7000, 5500, 4500, 3500][levelIdx(s.level)]

  useEffect(() => {
    if (i < 0 || i >= rounds.length) return
    speak(cur[0])
    setTime(100)
    setRes(null)
    const t0 = performance.now()
    const t = setInterval(() => {
      const p = 100 - ((performance.now() - t0) / limit) * 100
      setTime(p)
      if (p <= 0) {
        clearInterval(t)
        setRes(false)
        sfx('bad')
      }
    }, 50)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  useEffect(() => () => s.set({ danceMove: null }), []) // eslint-disable-line

  if (i === -1)
    return (
      <Panel>
        <h2>{c.icon} <Es t={c.es} hy={c.hy} /></h2>
        <div className="sub">{c.hy}</div>
        <EsHy es="Escucha al entrenador y haz el movimiento correcto lo más rápido posible." hy="Լսիր մարզչին և հնարավորինս արագ կատարիր ճիշտ շարժումը։" big />
        <div className="hy">8 հրահանգ, ամեն մեկի համար {limit / 1000} վայրկյան</div>
        <button className="btn" style={{ marginTop: 10 }} onClick={() => { audio(); setI(0) }}>¡Empezar! ▶</button>
      </Panel>
    )
  if (i >= rounds.length) {
    const score = Math.round((ok / rounds.length) * 100)
    return (
      <Panel>
        <h2>{c.icon} ¡Entrenamiento terminado!</h2>
        <div style={{ fontSize: 40, textAlign: 'center', fontWeight: 800 }}>{ok}/{rounds.length}</div>
        <EsHy es={score > 70 ? 'Estoy acostumbrada a entrenar.' : 'Me cuesta un poco. Inténtalo otra vez.'} hy={score > 70 ? 'Ես սովոր եմ մարզվել։' : 'Մի քիչ դժվար է։ Նորից փորձիր։'} big />
        <div className="row">
          <button className="btn" onClick={() => { reward(15 + ok * 3, 0); emit({ type: 'sport', id, value: score }); s.open(null) }}>Terminar ✔</button>
          <button className="btn ghost" onClick={() => { setOk(0); setI(0) }}>Otra vez ↺</button>
        </div>
      </Panel>
    )
  }
  return (
    <div className="overlay bottom">
      <div className="panel" style={{ width: 'min(560px,100%)' }}>
        <div className="between"><b>{c.icon} {i + 1}/{rounds.length}</b><span className="tag">✔ {ok}</span></div>
        <div className="progress" style={{ margin: '8px 0' }}><i style={{ width: `${Math.max(0, time)}%` }} /></div>
        <div className="feedback info" style={{ fontSize: 22, textAlign: 'center', fontWeight: 700 }}>
          <Es t={cur[0]} hy={cur[1]} />
          {res !== null && <div className="hy">{cur[1]}</div>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
          {opts.map((o) => (
            <button key={o[0]} className={'opt' + (res !== null && o === cur ? ' right' : '')} style={{ justifyContent: 'center', fontSize: 40 }} disabled={res !== null} onClick={() => {
              const good = o === cur
              setRes(good)
              if (good) {
                setOk(ok + 1)
                sfx('ok')
                s.set({ danceMove: c.anim })
                setTimeout(() => s.set({ danceMove: null }), 900)
              } else {
                sfx('bad')
                s.mistake({ ctx: c.es, wrong: o[0], right: cur[0], hy: `«${cur[0]}» նշանակում է՝ ${cur[1]}` })
              }
            }}>
              {o[2]}
            </button>
          ))}
        </div>
        {res !== null && (
          <button className="btn" style={{ marginTop: 10, width: '100%' }} onClick={() => setI(i + 1)}>
            {res ? '¡Muy bien!' : 'Era: ' + cur[0]} — Siguiente ▶
          </button>
        )}
      </div>
    </div>
  )
}
