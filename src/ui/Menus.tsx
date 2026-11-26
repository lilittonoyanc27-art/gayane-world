import { useMemo, useState } from 'react'
import { useGame, playerLevel } from '../store'
import { Es, EsHy, Panel, SpanishInput } from './common'
import { checkSpanish, type TenseExpect } from '../lib/checker'
import { emit, reward, activateMission, ACHIEVEMENTS, nextStoryMission } from '../events'
import { MISSIONS, CHAPTERS, DAILY_POOL, missionById } from '../data/missions'
import { PHRASES, LEVELS, levelIdx, type Level } from '../data/phrases'
import { CITIES } from '../data/cities'
import { speak } from '../lib/speech'
import { matchAnswer, norm, shuffle } from '../lib/text'
import { sfx, setMuted, isMuted, audio } from '../lib/audio'

// ───────── Diary ─────────
const DIARY_Q: { q: string; hy: string; t: TenseExpect; level: Level }[] = [
  { q: '¿Qué te gusta hacer en tu tiempo libre?', hy: 'Ի՞նչ ես սիրում անել ազատ ժամանակ։', t: 'presente', level: 'A1' },
  { q: '¿Qué has hecho hoy?', hy: 'Ի՞նչ ես արել այսօր։', t: 'perfecto', level: 'A2' },
  { q: '¿Cómo te has sentido hoy?', hy: 'Ինչպե՞ս ես քեզ զգացել այսօր։', t: 'perfecto', level: 'A2' },
  { q: '¿Qué has aprendido?', hy: 'Ի՞նչ ես սովորել։', t: 'perfecto', level: 'A2' },
  { q: '¿Adónde fuiste ayer?', hy: 'Ո՞ւր գնացիր երեկ։', t: 'indefinido', level: 'A2' },
  { q: '¿Qué harás mañana?', hy: 'Ի՞նչ կանես վաղը։', t: 'futuro', level: 'A2' },
  { q: '¿Qué hacías cuando eras pequeña?', hy: 'Ի՞նչ էիր անում, երբ փոքր էիր։', t: 'imperfecto', level: 'B1' },
  { q: '¿Qué ciudad te gustaría visitar?', hy: 'Ո՞ր քաղաքը կցանկանայիր այցելել։', t: 'condicional', level: 'B1' },
  { q: '¿Qué habría pasado si hubieras tomado otra decisión?', hy: 'Ի՞նչ կլիներ, եթե այլ որոշում կայացնեիր։', t: 'condicionalCompuesto', level: 'B2' },
]

export function DiaryView() {
  const s = useGame()
  const [qi, setQi] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [res, setRes] = useState<ReturnType<typeof checkSpanish> | null>(null)
  const [tab, setTab] = useState<'write' | 'history'>('write')
  const q = qi !== null ? DIARY_Q[qi] : null
  const submit = () => {
    if (!q || text.trim().length < 3) return
    const r = checkSpanish(text, q.t)
    setRes(r)
    sfx(r.notes.length ? 'pop' : 'win')
    r.notes.filter((n) => n.wrong && n.wrong !== '—').forEach((n) => s.mistake({ ctx: 'diario', wrong: n.wrong, right: n.right, hy: n.hy }))
    s.set({ diary: [{ t: Date.now(), q: q.q, text, corrected: r.corrected, notes: r.notes.map((n) => n.hy) }, ...s.diary] })
    reward(15 + Math.round(r.score / 5))
    emit({ type: 'diary' })
    emit({ type: 'write' })
  }
  return (
    <Panel wide>
      <h2>📔 Mi diario</h2>
      <div className="tabs">
        <button className={tab === 'write' ? 'on' : ''} onClick={() => setTab('write')}>✍️ Escribir</button>
        <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>📖 Mis páginas ({s.diary.length})</button>
      </div>
      {tab === 'write' && !q && (
        <>
          <div className="sub">Elige una pregunta y responde con tus palabras · <span className="hy">Ընտրիր հարց և պատասխանիր քո բառերով</span></div>
          {DIARY_Q.map((d, i) => (
            <button key={i} className="opt" style={{ width: '100%', marginBottom: 6 }} onClick={() => { setQi(i); setText(''); setRes(null); speak(d.q) }}>
              <span>{d.q}<div className="hy">{d.hy}</div></span>
              <span className="tag">{d.level}</span>
            </button>
          ))}
        </>
      )}
      {tab === 'write' && q && (
        <>
          <div className="feedback info" style={{ fontSize: 18 }}><Es t={q.q} hy={q.hy} /><div className="hy">{q.hy}</div></div>
          {!res && (
            <>
              <textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder="Querido diario: hoy…" style={{ marginTop: 8 }} autoFocus />
              <div className="accents">
                {['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'].map((c) => <button key={c} onClick={() => setText(text + c)}>{c}</button>)}
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <button className="btn" onClick={submit}>Revisar mi texto ✔</button>
                <button className="btn ghost" onClick={() => setQi(null)}>Otra pregunta</button>
              </div>
            </>
          )}
          {res && (
            <>
              <div className={'feedback ' + (res.notes.length ? 'bad' : 'ok')}>
                <b>{res.praise}</b> <span className="tag">{res.score}/100</span>
                <div style={{ marginTop: 6 }}>✅ <b>Versión corregida:</b> <Es t={res.corrected} /></div>
                {res.notes.map((n, i) => (
                  <div key={i} style={{ marginTop: 6 }}>
                    {n.wrong && n.wrong !== '—' && <><s>{n.wrong}</s> → <b>{n.right}</b></>}
                    <div className="hy">🇦🇲 {n.hy}</div>
                  </div>
                ))}
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <button className="btn" onClick={() => { setRes(null); setQi(null) }}>Escribir otra página</button>
                <button className="btn ghost" onClick={() => setRes(null)}>Corregir y reenviar</button>
              </div>
            </>
          )}
        </>
      )}
      {tab === 'history' && (
        <div>
          {s.diary.length === 0 && <EsHy es="Tu diario está vacío. ¡Escribe tu primera página!" hy="Օրագիրդ դատարկ է։ Գրիր առաջին էջը։" />}
          {s.diary.map((d) => (
            <div key={d.t} className="list-item" style={{ display: 'block' }}>
              <div className="hy">{new Date(d.t).toLocaleString()}</div>
              <b>{d.q}</b>
              <div><Es t={d.corrected} /></div>
              {d.notes.length > 0 && <div className="hy">{d.notes.join(' · ')}</div>}
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

// ───────── Dictionary ─────────
export function DictionaryView() {
  const s = useGame()
  const [tab, setTab] = useState<'mine' | 'key' | 'practice'>('mine')
  const [q, setQ] = useState('')
  const list = s.dictionary.filter((e) => !q || norm(e.es).includes(norm(q)) || e.hy.includes(q))
  const learned = s.dictionary.filter((e) => e.correct >= 2).length
  return (
    <Panel wide>
      <h2>📚 Mi diccionario</h2>
      <div className="row">
        <span className="tag">Expresiones: {s.dictionary.length}</span>
        <span className="tag">Dominadas: {learned}</span>
        <span className="tag">Errores registrados: {s.mistakes.length}</span>
      </div>
      <div className="tabs">
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>Mis expresiones</button>
        <button className={tab === 'key' ? 'on' : ''} onClick={() => setTab('key')}>Frases clave</button>
        <button className={tab === 'practice' ? 'on' : ''} onClick={() => setTab('practice')}>🏋️ Practicar</button>
      </div>
      {tab === 'mine' && (
        <>
          <input className="txtin" placeholder="Buscar… / Որոնել…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} style={{ width: '100%', marginBottom: 8 }} />
          {list.length === 0 && <EsHy es="Toca cualquier palabra en español y pulsa «➕» para guardarla aquí." hy="Հպիր ցանկացած իսպաներեն բառի և սեղմիր «➕»՝ այստեղ պահպանելու համար։" />}
          {list.map((e) => (
            <div key={e.es} className="list-item between">
              <span><Es t={e.es} hy={e.hy} /><div className="hy">{e.hy}</div></span>
              <span className="row">
                <span className="tag">{e.correct}/{e.practiced} ✔</span>
                <button className="btn small ghost" onClick={() => s.set({ dictionary: s.dictionary.filter((x) => x.es !== e.es) })}>🗑</button>
              </span>
            </div>
          ))}
        </>
      )}
      {tab === 'key' && (
        <>
          {(['casa', 'deporte', 'viajes', 'moda', 'amigos', 'super', 'cocina'] as const).map((t) => (
            <div key={t}>
              <h3>{{ casa: '🏠 Casa', deporte: '💃 Deporte y baile', viajes: '✈️ Viajes', moda: '👗 Moda', amigos: '💬 Amigos', super: '🛒 Supermercado', cocina: '🍳 Cocina' }[t]}</h3>
              {PHRASES.filter((p) => p.topic === t).map((p) => (
                <div key={p.es} className="list-item between">
                  <span><Es t={p.es} hy={p.hy} /><div className="hy">{p.hy}</div></span>
                  <span className="row"><span className="tag">{p.level}</span>
                    {s.dictionary.some((d) => d.es === p.es) ? <span className="tag">✔</span> : <button className="btn small ghost" onClick={() => s.learn(p.es, p.hy)}>➕</button>}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </>
      )}
      {tab === 'practice' && <Flashcards />}
    </Panel>
  )
}

function Flashcards() {
  const s = useGame()
  const pool = useMemo(() => {
    const base = s.dictionary.length >= 4 ? s.dictionary : PHRASES.map((p) => ({ es: p.es, hy: p.hy, added: 0, practiced: 0, correct: 0 }))
    return shuffle([...base].sort((a, b) => a.correct - b.correct).slice(0, 15)).slice(0, 8)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [r, setR] = useState<null | ReturnType<typeof matchAnswer>>(null)
  const [ok, setOk] = useState(0)
  if (i >= pool.length)
    return (
      <div>
        <div className="feedback ok">¡Práctica terminada! {ok}/{pool.length} ✔ (+{ok * 5} XP)</div>
        <button className="btn" style={{ marginTop: 8 }} onClick={() => { reward(ok * 5); emit({ type: 'write' }); setI(0); setOk(0) }}>Otra vez ↺</button>
      </div>
    )
  const e = pool[i]
  return (
    <div>
      <div className="sub">{i + 1}/{pool.length} · Escribe en español · <span className="hy">Գրիր իսպաներեն</span></div>
      <div className="feedback info" style={{ fontSize: 20 }}>🇦🇲 {e.hy}</div>
      {!r ? (
        <SpanishInput value={v} onChange={setV} autoFocus onSubmit={() => { if (!v.trim()) return; const m = matchAnswer(v, [e.es]); setR(m); const good = m.result !== 'wrong'; s.practiced(e.es, good); if (good) setOk(ok + 1); sfx(good ? 'ok' : 'bad'); speak(e.es) }} />
      ) : (
        <>
          <div className={'feedback ' + (r.result === 'wrong' ? 'bad' : 'ok')}>{r.result === 'wrong' ? <>✗ <Es t={e.es} hy={e.hy} /></> : <>✔ {e.es} {r.result === 'accents' && '(¡ojo con los acentos!)'}</>}</div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { setI(i + 1); setV(''); setR(null) }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// ───────── Missions ─────────
export function MissionsView() {
  const s = useGame()
  const [ch, setCh] = useState(() => (s.activeMission ? missionById(s.activeMission)?.chapter || 1 : nextStoryMission()?.chapter || 1))
  const next = nextStoryMission()
  return (
    <Panel wide>
      <h2>🎯 Misiones · {s.missionsDone.length}/{MISSIONS.length}</h2>
      <div className="sub">Modo: <b>{s.mode === 'story' ? 'Historia' : 'Libre'}</b> · <span className="hy">{s.mode === 'story' ? 'Պատմողական ռեժիմ․ առաքելությունները բացվում են հերթով' : 'Ազատ ռեժիմ․ ընտրիր ցանկացած առաքելություն'}</span></div>
      <h3>📅 Tareas diarias</h3>
      {s.daily.ids.map((id) => {
        const d = DAILY_POOL.find((x) => x.id === id)!
        const done = s.daily.done.includes(id)
        return <div key={id} className="list-item">{done ? '✅' : '⬜'} <span>{d.es}<div className="hy">{d.hy}</div></span><span className="tag" style={{ marginLeft: 'auto' }}>+15 XP +5 €</span></div>
      })}
      <div className="tabs" style={{ marginTop: 12 }}>
        {CHAPTERS.map((c) => {
          const total = MISSIONS.filter((m) => m.chapter === c.n).length
          const done = MISSIONS.filter((m) => m.chapter === c.n && s.missionsDone.includes(m.id)).length
          return <button key={c.n} className={ch === c.n ? 'on' : ''} onClick={() => setCh(c.n)} title={c.hy}>{c.icon} {c.es} {done}/{total}</button>
        })}
      </div>
      {MISSIONS.filter((m) => m.chapter === ch).map((m) => {
        const done = s.missionsDone.includes(m.id)
        const active = s.activeMission === m.id
        const locked = s.mode === 'story' && !done && !active && next?.id !== m.id
        const step = s.missionStep[m.id] || 0
        return (
          <div key={m.id} className="list-item" style={{ display: 'block', opacity: locked ? 0.55 : 1, borderColor: active ? '#f4a9c0' : undefined }}>
            <div className="between">
              <b>{done ? '✅' : active ? '▶️' : locked ? '🔒' : '⭐'} <Es t={m.es} hy={m.hy} speakBtn={false} /></b>
              <span className="row"><span className="tag">{m.level}</span><span className="tag">+{m.reward.xp} XP · +{m.reward.euros} €</span></span>
            </div>
            <div className="hy">{m.hy}</div>
            <div style={{ fontSize: 14, margin: '4px 0' }}><Es t={m.desc} hy={m.descHy} speakBtn={false} /></div>
            {(active || (!locked && !done)) && (
              <ol style={{ margin: '4px 0', paddingLeft: 20, fontSize: 13 }}>
                {m.steps.map((st, i) => (
                  <li key={i} style={{ textDecoration: i < step ? 'line-through' : undefined, opacity: i < step ? 0.6 : 1 }}>{st.es} <span className="hy">· {st.hy}</span></li>
                ))}
              </ol>
            )}
            {!done && !active && !locked && <button className="btn small" onClick={() => { activateMission(m.id); s.open(null) }}>Empezar ▶</button>}
            {active && <span className="tag">En curso · paso {step + 1}/{m.steps.length}</span>}
          </div>
        )
      })}
    </Panel>
  )
}

// ───────── Profile ─────────
export function ProfileView() {
  const s = useGame()
  const [tab, setTab] = useState<'stats' | 'logros' | 'pasaporte' | 'errores' | 'ajustes'>('stats')
  const [muted, setM] = useState(isMuted())
  return (
    <Panel wide>
      <h2>👤 Gayane · Nivel {playerLevel(s.xp)}</h2>
      <div className="sub">{s.xp} XP · {s.euros.toFixed(2)} € · Español {s.level}</div>
      <div className="tabs">
        {(['stats', 'logros', 'pasaporte', 'errores', 'ajustes'] as const).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{{ stats: '📊 Estadísticas', logros: '🏆 Logros', pasaporte: '🛂 Pasaporte', errores: '📝 Mis errores', ajustes: '⚙️ Ajustes' }[t]}</button>
        ))}
      </div>
      {tab === 'stats' && (
        <div className="grid">
          {[
            ['📚', 'Expresiones', s.dictionary.length], ['🎯', 'Misiones', s.missionsDone.length], ['🧹', 'Tareas de casa', s.stats.chore || 0], ['🍳', 'Platos cocinados', s.stats.cook || 0],
            ['💃', 'Bailes', s.stats.dance || 0], ['🏅', 'Deporte', s.stats.sport || 0], ['🎮', 'Minijuegos', s.stats.minigame || 0], ['💬', 'Conversaciones', s.stats.talk || 0],
            ['✍️', 'Frases escritas', s.stats.write || 0], ['✈️', 'Ciudades', s.passport.length], ['🎁', 'Recuerdos', s.souvenirs.length], ['❌', 'Errores', s.mistakes.length],
          ].map(([i, l, v]) => (
            <div key={l as string} className="card"><div className="em">{i}</div><div style={{ fontSize: 24, fontWeight: 800 }}>{v as number}</div><div>{l}</div></div>
          ))}
        </div>
      )}
      {tab === 'logros' && (
        <div className="grid">
          {ACHIEVEMENTS.map((a) => {
            const has = s.achievements.includes(a.id)
            return <div key={a.id} className={'card' + (has ? ' sel' : '')} style={{ opacity: has ? 1 : 0.45 }}><div className="em">{has ? a.icon : '🔒'}</div><b>{a.es}</b><div className="hy">{a.hy}</div></div>
          })}
        </div>
      )}
      {tab === 'pasaporte' && (
        <>
          <div className="grid">
            {CITIES.map((c) => {
              const has = s.passport.includes(c.id)
              return <div key={c.id} className={'card' + (has ? ' sel' : '')} style={{ opacity: has ? 1 : 0.4, transform: has ? `rotate(${(c.id.length % 5) - 2}deg)` : undefined }}><div className="em">{c.flag}</div><b>{c.name}</b><div className="hy">{has ? '✔ Visitada' : 'Sin visitar'}</div></div>
            })}
          </div>
          <h3>🎁 Mi colección de recuerdos</h3>
          <div className="row">{CITIES.flatMap((c) => c.souvenirs).filter((x) => s.souvenirs.includes(x.id)).map((x) => <span key={x.id} className="tag" style={{ fontSize: 14 }}>{x.emoji} {x.es}</span>)}{s.souvenirs.length === 0 && <span className="hy">Դեռ հուշանվերներ չկան</span>}</div>
        </>
      )}
      {tab === 'errores' && (
        <div>
          {s.mistakes.length === 0 && <EsHy es="¡Todavía no hay errores! Los errores nos ayudan a aprender." hy="Դեռ սխալներ չկան։ Սխալները օգնում են սովորել։" />}
          {s.mistakes.slice(0, 60).map((m) => (
            <div key={m.t} className="list-item" style={{ display: 'block' }}>
              <span className="tag">{m.ctx}</span> <s>{m.wrong}</s> → <b>{m.right}</b>
              <div className="hy">🇦🇲 {m.hy}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'ajustes' && (
        <div>
          <h3>Nivel de español</h3>
          <div className="tabs">{LEVELS.map((l) => <button key={l} className={s.level === l ? 'on' : ''} onClick={() => s.set({ level: l })}>{l}</button>)}</div>
          <div className="hy">Մակարդակը որոշում է մինի-խաղերի և պարերի դժվարությունը։</div>
          <h3>Modo de juego</h3>
          <div className="tabs">
            <button className={s.mode === 'story' ? 'on' : ''} onClick={() => s.set({ mode: 'story' })}>📖 Historia</button>
            <button className={s.mode === 'free' ? 'on' : ''} onClick={() => s.set({ mode: 'free' })}>🌈 Libre</button>
          </div>
          <h3>Velocidad del tiempo</h3>
          <div className="tabs">{[0, 1, 3, 10].map((v) => <button key={v} className={s.timeScale === v ? 'on' : ''} onClick={() => s.set({ timeScale: v })}>{v === 0 ? '⏸ Parado' : `×${v}`}</button>)}</div>
          <h3>Sonido</h3>
          <button className="btn ghost" onClick={() => { setMuted(!muted); setM(!muted) }}>{muted ? '🔇 Activar sonido' : '🔊 Silenciar'}</button>
          <h3>Progreso</h3>
          <div className="hy">Առաջընթացը ավտոմատ պահպանվում է այս սարքում (localStorage)։</div>
          <button className="btn bad" style={{ marginTop: 8 }} onClick={() => { if (confirm('¿Seguro que quieres borrar todo tu progreso? / Ջնջե՞լ ամբողջ առաջընթացը։')) { s.reset(); location.reload() } }}>🗑 Empezar de cero</button>
        </div>
      )}
    </Panel>
  )
}

// ───────── Phone ─────────
const FRIENDS = [
  { id: 'lucia', name: 'Lucía', emoji: '💃' },
  { id: 'sofia', name: 'Sofía', emoji: '👗' },
  { id: 'valentina', name: 'Valentina', emoji: '📚' },
  { id: 'diego', name: 'Diego', emoji: '🎾' },
  { id: 'mama', name: 'Mamá', emoji: '❤️' },
]

function friendReply(msg: string, who: string): { es: string; hy: string } {
  const n = norm(msg)
  const voseo = who === 'valentina'
  if (/(vienes|quedamos|te viene bien|quieres venir|te apetece|vamos|invito|fiesta|cine|casa)/.test(n))
    return pickOne([
      { es: voseo ? '¡Dale! ¿A qué hora querés quedar?' : '¡Qué buena idea! Cuenta conmigo. ¿A qué hora?', hy: 'Ինչ լավ գաղափար է։ Կարող ես ինձ վրա հույս դնել։ Ժամը քանիսի՞ն։' },
      { es: '¡Genial! Mañana me viene bien. ¿Llevo algo?', hy: 'Հիանալի է։ Վաղը ինձ հարմար է։ Ինչ-որ բան բերե՞մ։' },
    ])
  if (/(a las|hora|manana|sabado|domingo|viernes|tarde)/.test(n)) return { es: '¡Perfecto! Allí estaré. ¡Hasta luego! 😘', hy: 'Կատարյալ է։ Այնտեղ կլինեմ։ Մինչ հանդիպում։' }
  if (/(que tal|como estas|como andas|hola)/.test(n)) return { es: voseo ? '¡Hola, che! Todo bien, ¿y vos?' : '¡Hola! Muy bien, ¿y tú? ¿Qué tal te va?', hy: 'Բարև։ Շատ լավ, իսկ դո՞ւ։' }
  if (/(gracias)/.test(n)) return { es: '¡De nada! Para eso están las amigas. 💕', hy: 'Չարժե։ Ընկերուհիները դրա համար են։' }
  if (/(ayuda|problema|triste|cansada)/.test(n)) return { es: 'Ay, ¿qué te pasa? Cuéntamelo todo.', hy: 'Ա՜խ, ի՞նչ է պատահել։ Ամեն ինչ պատմիր ինձ։' }
  return pickOne([
    { es: '¡No me lo puedo creer! Cuéntame más. 😮', hy: 'Չեմ կարող հավատալ։ Ավելին պատմիր։' },
    { es: 'Jaja, ¡qué divertido! 😂', hy: 'Հա-հա, ինչ զվարճալի է։' },
    { es: 'Ya veremos… ¡Hablamos luego!', hy: 'Կտեսնենք… Հետո կխոսենք։' },
  ])
}
const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

export function PhoneView() {
  const s = useGame()
  const [who, setWho] = useState<string | null>(null)
  const [log, setLog] = useState<{ me: boolean; es: string; hy?: string; notes?: string[] }[]>([])
  const [v, setV] = useState('')
  const send = () => {
    if (!v.trim() || !who) return
    const r = checkSpanish(v)
    const notes = r.notes.filter((n) => n.wrong).map((n) => `${n.wrong} → ${n.right}: ${n.hy}`)
    setLog((l) => [...l, { me: true, es: r.corrected, notes }])
    setV('')
    reward(8)
    emit({ type: 'phone', id: who })
    emit({ type: 'write' })
    setTimeout(() => {
      const rep = friendReply(v, who)
      sfx('pop')
      setLog((l) => [...l, { me: false, ...rep }])
    }, 900)
  }
  return (
    <Panel>
      <h2>📱 Mi móvil</h2>
      {!who && (
        <>
          <div className="sub">Escribe a tus amigos · <span className="hy">Գրիր ընկերներիդ</span></div>
          {FRIENDS.map((f) => (
            <button key={f.id} className="opt" style={{ width: '100%', marginBottom: 6 }} onClick={() => { setWho(f.id); setLog([{ me: false, es: '¡Hola, Gayane! ¿Qué tal te va?', hy: 'Բարև, Գայանե։ Ինչպե՞ս են գործերդ։' }]) }}>
              <span>{f.emoji} {f.name}</span><span>💬</span>
            </button>
          ))}
        </>
      )}
      {who && (
        <>
          <div className="between"><b>💬 {FRIENDS.find((f) => f.id === who)?.name}</b><button className="btn small ghost" onClick={() => setWho(null)}>← Chats</button></div>
          <div style={{ maxHeight: '40vh', overflow: 'auto', margin: '8px 0', padding: 6, background: '#fbf7fd', borderRadius: 14 }}>
            {log.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.me ? 'flex-end' : 'flex-start', marginBottom: 6 }}>
                <div style={{ maxWidth: '80%', background: m.me ? '#f4a9c0' : 'white', color: m.me ? 'white' : undefined, padding: '8px 12px', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,.08)' }}>
                  {m.me ? m.es : <Es t={m.es} hy={m.hy} />}
                  {m.hy && !m.me && <div className="hy">{m.hy}</div>}
                  {m.notes && m.notes.length > 0 && <div style={{ fontSize: 11, marginTop: 4, background: 'rgba(255,255,255,.85)', color: '#7a6580', borderRadius: 8, padding: 4 }}>✏️ {m.notes.join(' · ')}</div>}
                </div>
              </div>
            ))}
          </div>
          <div className="hy">💡 Ideas: «¿Te viene bien mañana?», «¿Quedamos a las cinco?», «¿Qué te apetece hacer?»</div>
          <SpanishInput value={v} onChange={setV} onSubmit={send} placeholder="Escribe un mensaje…" autoFocus />
        </>
      )}
    </Panel>
  )
}

// ───────── Find (mission spawns) ─────────
export function FindView({ id }: { id: string }) {
  const s = useGame()
  const m = s.activeMission ? missionById(s.activeMission) : null
  const spawn = m?.steps.find((st) => st.spawn?.id === id)?.spawn
  const [v, setV] = useState('')
  const [fb, setFb] = useState<string | null>(null)
  if (!spawn) return null
  const done = () => {
    sfx('win')
    reward(20)
    emit({ type: 'find', id })
    s.open(null)
  }
  const check = () => {
    const r = matchAnswer(v, spawn.riddle!.answers)
    const n = norm(v)
    if (r.result !== 'wrong' || spawn.riddle!.answers.some((a) => n.includes(norm(a)))) done()
    else {
      sfx('bad')
      setFb('Mmm… no es eso. Lee la pista otra vez.')
    }
  }
  return (
    <Panel>
      <h2>🔍 {spawn.es}</h2>
      <div className="sub">{spawn.hy}</div>
      <div className="feedback info" style={{ fontSize: 17 }}><Es t={spawn.clue.es} hy={spawn.clue.hy} /></div>
      <details style={{ margin: '6px 0' }}><summary className="hy">🇦🇲 Թարգմանություն</summary><div className="hy">{spawn.clue.hy}</div></details>
      {spawn.riddle ? (
        <>
          <EsHy es={spawn.riddle.q} hy={spawn.riddle.hy} big />
          <SpanishInput value={v} onChange={setV} onSubmit={check} autoFocus />
          {fb && <div className="feedback bad">{fb}<div className="hy">Ոչ, դա չէ։ Կրկին կարդա հուշումը։</div></div>}
        </>
      ) : (
        <button className="btn" onClick={done}>¡Lo tengo! ✔</button>
      )}
    </Panel>
  )
}

// ───────── Help ─────────
export function HelpView() {
  return (
    <Panel>
      <h2>❓ Cómo jugar</h2>
      <div className="list-item">⌨️ <span><b>WASD / flechas</b> — moverse · <b>Shift</b> — correr · <b>E / Espacio</b> — interactuar · <b>Ratón</b> — girar la cámara · <b>Rueda</b> — zoom<div className="hy">Շարժվել, վազել, գործողություն, տեսախցիկի պտույտ, մեծացում</div></span></div>
      <div className="list-item">📱 <span><b>Joystick</b> a la izquierda, botón ✋ para interactuar, desliza el dedo para girar la cámara, pellizca para zoom.<div className="hy">Ձախ կողմում ջոյսթիք է, ✋ կոճակը՝ գործողության համար, մատը սահեցրու՝ տեսախցիկը պտտելու համար։</div></span></div>
      <div className="list-item">🇦🇲 <span><b>Toca cualquier palabra en español</b> para ver la traducción al armenio, escucharla y guardarla en tu diccionario.<div className="hy">Հպիր ցանկացած իսպաներեն բառի՝ հայերեն թարգմանությունը տեսնելու, լսելու և բառարանում պահպանելու համար։</div></span></div>
      <div className="list-item">🎯 <span><b>Misiones</b>: sigue las instrucciones arriba a la izquierda. Los ◆ rosas marcan los lugares importantes.<div className="hy">Առաքելություններ․ հետևիր վերևի ձախ անկյան հրահանգներին։ Վարդագույն ◆ նշանները ցույց են տալիս կարևոր վայրերը։</div></span></div>
      <div className="list-item">🏙️ <span><b>Villa Rosa</b>: tu casa, el súper, el centro deportivo, el centro comercial, el café, el cine, el parque y el aeropuerto.<div className="hy">Քո տունը, սուպերմարկետը, մարզական կենտրոնը, առևտրի կենտրոնը, սրճարանը, կինոթատրոնը, այգին և օդանավակայանը։</div></span></div>
      <div className="list-item">💾 <span>El progreso se guarda automáticamente.<div className="hy">Առաջընթացը պահպանվում է ավտոմատ։</div></span></div>
    </Panel>
  )
}

// ───────── Start screen ─────────
export function StartScreen() {
  const s = useGame()
  const [level, setLevel] = useState<Level>(s.level)
  const [mode, setMode] = useState(s.mode)
  return (
    <div className="start">
      <div className="panel" style={{ width: 'min(620px, 100%)', textAlign: 'center' }}>
        <div style={{ fontSize: 56 }}>💃🌍📚</div>
        <h1 className="logo">GAYANE WORLD</h1>
        <div style={{ fontSize: 22, fontWeight: 600, color: '#8f72c9' }}>Mi vida, mis aventuras</div>
        <p className="tag-line"><Es t="Vive, viaja, baila, aprende y descubre." hy="Ապրիր, ճանապարհորդիր, պարիր, սովորիր և բացահայտիր։" /></p>
        <p className="hy" style={{ fontSize: 15 }}>Ապրիր, ճանապարհորդիր, պարիր, սովորիր և բացահայտիր։</p>
        {!s.started && (
          <>
            <h3>¿Cuál es tu nivel de español?</h3>
            <div className="hy">Ո՞րն է քո իսպաներենի մակարդակը</div>
            <div className="tabs" style={{ justifyContent: 'center' }}>
              {LEVELS.map((l, i) => <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l} · {['Principiante', 'Básico', 'Intermedio', 'Avanzado'][i]}</button>)}
            </div>
            <h3>Modo de juego</h3>
            <div className="tabs" style={{ justifyContent: 'center' }}>
              <button className={mode === 'story' ? 'on' : ''} onClick={() => setMode('story')}>📖 Historia · Պատմություն</button>
              <button className={mode === 'free' ? 'on' : ''} onClick={() => setMode('free')}>🌈 Libre · Ազատ</button>
            </div>
          </>
        )}
        <button className="btn" style={{ fontSize: 20, padding: '14px 34px', marginTop: 16 }} onClick={() => {
          audio()
          speak(s.started ? '¡Hola de nuevo, Gayane!' : '¡Bienvenida a Gayane World!')
          s.set({ started: true, level: s.started ? s.level : level, mode: s.started ? s.mode : mode, overlay: null })
          ;(window as any).__playing = true
          s.set({ wordPopup: null })
          document.dispatchEvent(new Event('gw-start'))
        }}>
          {s.started ? '▶ Continuar' : '✨ Empezar mi aventura'}
        </button>
        {s.started && <div className="hy" style={{ marginTop: 8 }}>Nivel {playerLevel(s.xp)} · {s.missionsDone.length}/60 misiones · {s.euros.toFixed(2)} €</div>}
        <div className="hy" style={{ marginTop: 14 }}>💡 Toca cualquier palabra en español para ver la traducción · Հպիր ցանկացած իսպաներեն բառի՝ թարգմանությունը տեսնելու համար</div>
        <div className="hy">{levelIdx(level) >= 0 ? '' : ''}</div>
      </div>
    </div>
  )
}
