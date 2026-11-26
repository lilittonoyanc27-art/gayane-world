import { useMemo, useState } from 'react'
import { useGame } from '../store'
import { CITIES, cityById, PACK_ITEMS } from '../data/cities'
import { Es, EsHy, Panel, SpanishInput } from './common'
import { emit, reward } from '../events'
import { sfx } from '../lib/audio'
import { speak } from '../lib/speech'
import { matchAnswer, shuffle } from '../lib/text'

export function TravelMapView() {
  const s = useGame()
  const [sel, setSel] = useState<string | null>(null)
  const [step, setStep] = useState<'map' | 'buy' | 'done'>('map')
  const [asked, setAsked] = useState(false)
  const c = sel ? cityById(sel) : null
  if (step === 'done' && c)
    return (
      <Panel>
        <h2>🎫 ¡Billete comprado!</h2>
        <div className="card" style={{ textAlign: 'left', background: 'linear-gradient(135deg,#fde8ef,#efe8fb)' }}>
          <b>GAYANE · Villa Rosa → {c.name} {c.flag}</b>
          <div>Vuelo GW{100 + CITIES.indexOf(c)} · Puerta B12 · {c.hours}</div>
        </div>
        <EsHy es="Ahora haz la maleta según el tiempo y factura en el aeropuerto." hy="Հիմա հավաքիր ճամպրուկը՝ ըստ եղանակի, և գրանցվիր օդանավակայանում։" big />
        <button className="btn" onClick={() => s.open({ kind: 'pack', city: c.id })}>🧳 Hacer la maleta ahora</button>
      </Panel>
    )
  return (
    <Panel wide>
      <h2>✈️ Viajes por el mundo</h2>
      <div className="sub">Elige tu destino · <span className="hy">Ընտրիր ուղղությունը</span> · Tienes {s.euros.toFixed(2)} € · Pasaporte: {s.passport.length}/11</div>
      {step === 'map' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 1.4fr) 1fr', gap: 14 }}>
          <div className="minimap">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <path d="M15 8 Q30 2 48 6 L70 10 Q80 22 74 36 L68 48 Q60 58 46 58 L30 62 Q18 60 16 48 Q12 30 15 8 Z" fill="#f3e6d8" stroke="#e3cdb4" />
              <path d="M2 74 Q12 70 20 80 Q22 92 14 98 L2 98 Z" fill="#f3e6d8" stroke="#e3cdb4" />
              <path d="M60 30 Q66 34 70 46 Q68 52 64 44 Z" fill="#f3e6d8" stroke="#e3cdb4" />
              {CITIES.map((x) => (
                <line key={x.id} x1={47} y1={52} x2={x.map[0]} y2={x.map[1]} stroke={sel === x.id ? '#e07a9c' : 'transparent'} strokeDasharray="1.5 1.5" strokeWidth={0.5} />
              ))}
              <circle cx={47} cy={52} r={1.6} fill="#8f72c9" />
            </svg>
            <div className="pin" style={{ left: '47%', top: '55%', background: '#8f72c9', color: 'white' }}>🏠 Villa Rosa</div>
            {CITIES.map((x) => (
              <button key={x.id} className={'pin' + (sel === x.id ? ' sel' : '') + (s.passport.includes(x.id) ? ' visited' : '')} style={{ left: `${x.map[0]}%`, top: `${x.map[1]}%` }} onClick={() => { setSel(x.id); speak(x.name); setAsked(false) }}>
                {x.flag} {x.name}
              </button>
            ))}
          </div>
          <div>
            {c ? (
              <>
                <h3>{c.flag} {c.name} <span className="hy">({c.hy})</span></h3>
                <div className="list-item">🏛️ <Es t={c.landmark.desc} hy={c.landmark.hy} /></div>
                <div className="list-item">🌤️ <span>Previsión: <b>{c.forecast.es}</b><div className="hy">{c.forecast.hy}</div></span></div>
                <div className="list-item">💶 <span>Billete: <b>{c.price} €</b> · ⏱️ {asked ? c.hours : '¿?'}</span></div>
                <button className="btn" onClick={() => setStep('buy')}>Comprar billete ▶</button>
              </>
            ) : (
              <EsHy es="Toca una ciudad en el mapa." hy="Հպիր քաղաքին քարտեզի վրա։" big />
            )}
          </div>
        </div>
      )}
      {step === 'buy' && c && (
        <div>
          <div className="bubble"><div className="avatar-dot" style={{ background: '#3d5a80' }}>L</div><div className="txt"><Es t="Buenos días. ¿Adónde quiere viajar?" hy="Բարի լույս։ Ո՞ւր եք ուզում ճանապարհորդել։" /><div className="hy">Բարի լույս։ Ո՞ւր եք ուզում ճանապարհորդել։</div></div></div>
          <div className="opts">
            {!asked && (
              <button className="opt" onClick={() => { speak('¿Cuánto tarda el viaje?'); setAsked(true); setTimeout(() => speak(`Unas ${c.hours.replace('h', 'horas').replace('min', 'minutos')}.`), 1200) }}>
                ¿Cuánto tarda el viaje a {c.name}?<div className="hy">Որքա՞ն է տևում ճանապարհորդությունը դեպի {c.hy}։</div>
              </button>
            )}
            {asked && <div className="feedback info">⏱️ <Es t={`El vuelo dura ${c.hours}.`} hy={`Թռիչքը տևում է ${c.hours}։`} /></div>}
            <button className="opt" onClick={() => {
              if (s.euros < c.price) {
                sfx('bad')
                return s.toast('No tienes suficiente dinero. ¡Ahorra con misiones y tareas!', 'Բավարար գումար չունես։ Խնայիր առաքելությունների և գործերի միջոցով։', '💸')
              }
              speak(`Quisiera un billete de ida y vuelta a ${c.name}, por favor.`)
              s.addEuros(-c.price)
              s.set({ ticket: c.id, packedFor: null, checkedIn: false })
              s.learn('¿Cuánto tarda el viaje?', 'Որքա՞ն է տևում ճանապարհորդությունը։')
              sfx('coin')
              emit({ type: 'ticket', id: c.id })
              reward(15)
              setStep('done')
            }}>
              Quisiera un billete de ida y vuelta a {c.name}, por favor. ({c.price} €)
              <div className="hy">Կցանկանայի երկկողմանի տոմս դեպի {c.hy}, խնդրում եմ։</div>
            </button>
            <button className="opt" onClick={() => setStep('map')}>Prefiero otro destino.<div className="hy">Նախընտրում եմ այլ ուղղություն։</div></button>
          </div>
        </div>
      )}
    </Panel>
  )
}

export function PackView({ city }: { city: string }) {
  const c = cityById(city)
  const s = useGame()
  const [sel, setSel] = useState<string[]>([])
  const [res, setRes] = useState<{ ok: boolean; msgs: { es: string; hy: string }[] } | null>(null)
  const items = useMemo(() => shuffle(PACK_ITEMS), [])
  const check = () => {
    const kind = c.forecast.kind
    const msgs: { es: string; hy: string }[] = []
    const universal = PACK_ITEMS.filter((p) => p.for.length === 4)
    for (const u of universal) if (!sel.includes(u.id)) msgs.push({ es: `¡Te falta: ${u.es}!`, hy: `Պակասում է՝ ${u.hy}` })
    for (const id of sel) {
      const p = PACK_ITEMS.find((x) => x.id === id)!
      if (!p.for.includes(kind)) msgs.push({ es: `No necesitas ${p.es}: en ${c.name} ${kind === 'calor' ? 'hace calor' : kind === 'frio' ? 'hace frío' : kind === 'lluvia' ? 'llueve' : 'el tiempo es templado'}.`, hy: `${p.hy} պետք չէ․ ${c.hy}-ում ${c.forecast.hy}` })
    }
    const needed = PACK_ITEMS.filter((p) => p.for.includes(kind) && p.for.length < 4)
    const have = needed.filter((p) => sel.includes(p.id)).length
    if (have < Math.min(2, needed.length)) msgs.push({ es: `Piensa en el tiempo: ${c.forecast.es}. ¿Qué más necesitas?`, hy: `Մտածիր եղանակի մասին՝ ${c.forecast.hy}։ Էլ ի՞նչ է պետք։` })
    const ok = msgs.length === 0
    setRes({ ok, msgs })
    sfx(ok ? 'win' : 'bad')
    if (ok) {
      s.set({ packedFor: city })
      reward(20)
      emit({ type: 'pack', id: city })
    }
  }
  return (
    <Panel wide>
      <h2>🧳 Hacer la maleta para {c.name} {c.flag}</h2>
      <div className="feedback info">🌤️ <Es t={`Previsión del tiempo: ${c.forecast.es}`} hy={c.forecast.hy} /><div className="hy">Եղանակի կանխատեսում՝ {c.forecast.hy}</div></div>
      <div className="sub" style={{ marginTop: 8 }}>¿Qué metes en la maleta? · <span className="hy">Ի՞նչ ես դնում ճամպրուկի մեջ</span></div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
        {items.map((p) => (
          <button key={p.id} className={'card' + (sel.includes(p.id) ? ' sel' : '')} onClick={() => { setRes(null); sfx('pop'); setSel(sel.includes(p.id) ? sel.filter((x) => x !== p.id) : [...sel, p.id]) }}>
            <div className="em">{p.emoji}</div>
            <div>{p.es}</div>
            <div className="hy">{p.hy}</div>
          </button>
        ))}
      </div>
      {res && (
        <div className={'feedback ' + (res.ok ? 'ok' : 'bad')}>
          {res.ok ? <EsHy es="¡Maleta perfecta! Ya puedes facturar en el aeropuerto." hy="Կատարյալ ճամպրուկ։ Արդեն կարող ես գրանցվել օդանավակայանում։" /> : res.msgs.map((m, i) => <div key={i}>• {m.es}<div className="hy">{m.hy}</div></div>)}
        </div>
      )}
      <div className="row" style={{ marginTop: 10 }}>
        {!res?.ok && <button className="btn" onClick={check}>Cerrar la maleta ✔</button>}
        {res?.ok && <button className="btn" onClick={() => s.open(null)}>¡Listo! ▶</button>}
      </div>
    </Panel>
  )
}

export function MetroView({ city }: { city: string }) {
  const c = cityById(city)
  const s = useGame()
  const [phase, setPhase] = useState<'ask' | 'ride' | 'done' | 'fail'>('ask')
  const [cur, setCur] = useState(0)
  const target = c.metro.stops[c.metro.target]
  const next = () => {
    const n = cur + 1
    if (n >= c.metro.stops.length) {
      setPhase('fail')
      return
    }
    setCur(n)
    sfx('whoosh')
    speak(`Próxima estación: ${c.metro.stops[n]}.`)
  }
  return (
    <Panel>
      <h2>🚇 {c.metro.line} · {c.name}</h2>
      <div className="row" style={{ margin: '10px 0', gap: 0, flexWrap: 'nowrap', overflowX: 'auto' }}>
        {c.metro.stops.map((st, i) => (
          <div key={st} style={{ textAlign: 'center', minWidth: 80 }}>
            <div style={{ height: 6, background: '#b79ce6', margin: '0 -1px' }} />
            <div style={{ width: 18, height: 18, borderRadius: '50%', margin: '-12px auto 4px', background: i === cur && phase === 'ride' ? '#e07a9c' : 'white', border: '3px solid #b79ce6' }} />
            <div style={{ fontSize: 12 }}>{st}</div>
          </div>
        ))}
      </div>
      {phase === 'ask' && (
        <>
          <EsHy es={`Quieres ir a ${c.metro.place}. Pregunta a un pasajero.`} hy={`Ուզում ես գնալ ${c.metro.place}։ Հարցրու ուղևորին։`} big />
          <div className="opts">
            <button className="opt" onClick={() => {
              if (s.euros < 1.5) return s.toast('No tienes dinero para el billete (1,50 €).', 'Տոմսի համար գումար չունես։')
              s.addEuros(-1.5)
              speak(`Perdone, ¿dónde tengo que bajarme para ir a ${c.metro.place}?`)
              setTimeout(() => speak(`Tienes que bajarte en ${target}.`), 2600)
              s.learn('¿Dónde tengo que bajarme?', 'Որտե՞ղ պետք է իջնեմ։')
              setPhase('ride')
              setCur(0)
            }}>Perdone, ¿dónde tengo que bajarme para ir a {c.metro.place}?<div className="hy">Ներեցեք, որտե՞ղ պետք է իջնեմ՝ {c.metro.place} գնալու համար։</div></button>
          </div>
        </>
      )}
      {phase === 'ride' && (
        <>
          <div className="feedback info">🗣️ <Es t={`Tienes que bajarte en ${target}.`} hy={`Պետք է իջնես ${target} կայարանում։`} /></div>
          <div className="feedback" style={{ background: '#1e2a3a', color: '#ffd66b', fontWeight: 700, textAlign: 'center', fontSize: 18 }}>
            {cur === 0 ? `Estación: ${c.metro.stops[0]}` : `Próxima estación: ${c.metro.stops[cur]}`}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn" onClick={() => {
              if (cur === c.metro.target) {
                sfx('win')
                reward(20)
                emit({ type: 'metro', id: city })
                setPhase('done')
              } else {
                sfx('bad')
                s.mistake({ ctx: 'metro', wrong: c.metro.stops[cur], right: target, hy: `Պետք էր իջնել ${target} կայարանում։` })
                setPhase('fail')
              }
            }}>🚪 ¡Me bajo aquí!</button>
            <button className="btn ghost" onClick={next}>Seguir en el metro ▶</button>
          </div>
        </>
      )}
      {phase === 'done' && (
        <>
          <EsHy es={`¡Perfecto! Has llegado a ${c.metro.place}.`} hy={`Կատարյալ է։ Հասար ${c.metro.place}։`} big />
          <button className="btn" onClick={() => s.open(null)}>Salir ✔</button>
        </>
      )}
      {phase === 'fail' && (
        <>
          <EsHy es="¡Ay! Creo que me he perdido. Tenía que bajarme en otra estación." hy="Վա՜յ։ Կարծում եմ՝ մոլորվել եմ։ Պետք է իջնեի մեկ այլ կայարանում։" big />
          <button className="btn" onClick={() => { setPhase('ask') }}>Inténtalo otra vez ↺</button>
        </>
      )}
    </Panel>
  )
}

export function MuseumView({ city }: { city: string }) {
  const c = cityById(city)
  const s = useGame()
  const [phase, setPhase] = useState<'ticket' | 'visit' | 'quiz' | 'done'>('ticket')
  const [ans, setAns] = useState<number | null>(null)
  return (
    <Panel wide>
      <h2>🏛️ {c.museum.es}</h2>
      {phase === 'ticket' && (
        <>
          <EsHy es="Buenos días. ¿Cuántas entradas quiere?" hy="Բարի լույս։ Քանի՞ տոմս եք ուզում։" big />
          <div className="opts">
            <button className="opt" onClick={() => { if (s.euros < 4) return s.toast('No tienes dinero.', 'Գումար չունես։'); speak('Una entrada, por favor. ¿Hay descuento para estudiantes?'); s.addEuros(-4); setPhase('visit') }}>
              Una entrada, por favor. ¿Hay descuento para estudiantes? (4 €)<div className="hy">Մեկ տոմս, խնդրում եմ։ Ուսանողների համար զեղչ կա՞։</div>
            </button>
            <button className="opt" onClick={() => { if (s.euros < 8) return s.toast('No tienes dinero.', 'Գումար չունես։'); s.addEuros(-8); setPhase('visit') }}>
              Una entrada normal. (8 €)<div className="hy">Մեկ սովորական տոմս։</div>
            </button>
          </div>
        </>
      )}
      {phase === 'visit' && (
        <>
          <div className="sub">Mira las obras y escucha las descripciones · <span className="hy">Դիտիր ստեղծագործությունները և լսիր նկարագրությունները</span></div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {c.museum.items.map((it, i) => (
              <div key={i} className="card">
                <div style={{ height: 110, borderRadius: 10, border: '8px solid #c9a46a', background: `linear-gradient(135deg, ${it.color}, #f3e6d8)` }} />
                <div style={{ marginTop: 6 }}><Es t={it.es} hy={it.hy} /></div>
                <div className="hy">{it.hy}</div>
              </div>
            ))}
          </div>
          <button className="btn" style={{ marginTop: 10 }} onClick={() => setPhase('quiz')}>Pregunta del guía ▶</button>
        </>
      )}
      {phase === 'quiz' && (
        <>
          <EsHy es={c.museum.q.q} hy={c.museum.q.hy} big />
          <div className="opts">
            {c.museum.q.options.map((o, i) => (
              <button key={o} className={'opt' + (ans !== null ? (i === c.museum.q.answer ? ' right' : i === ans ? ' wrong' : '') : '')} disabled={ans !== null} onClick={() => {
                setAns(i)
                const ok = i === c.museum.q.answer
                sfx(ok ? 'ok' : 'bad')
                if (!ok) s.mistake({ ctx: 'museo', wrong: o, right: c.museum.q.options[c.museum.q.answer], hy: c.museum.q.hy })
              }}>{o}</button>
            ))}
          </div>
          {ans !== null && <button className="btn" style={{ marginTop: 10 }} onClick={() => { reward(ans === c.museum.q.answer ? 30 : 10); emit({ type: 'museum', id: city }); setPhase('done') }}>Continuar ▶</button>}
        </>
      )}
      {phase === 'done' && (
        <>
          <EsHy es="¡Qué museo tan interesante! He aprendido muchas cosas." hy="Ինչ հետաքրքիր թանգարան է։ Շատ բան եմ սովորել։" big />
          <button className="btn" onClick={() => s.open(null)}>Salir ✔</button>
        </>
      )}
    </Panel>
  )
}

export function SouvenirView({ city }: { city: string }) {
  const c = cityById(city)
  const s = useGame()
  return (
    <Panel>
      <h2>🎁 Tienda de recuerdos · {c.name}</h2>
      <EsHy es="¡Hola! ¿Buscas un recuerdo para tu familia?" hy="Բարև։ Հուշանվեր ես փնտրում ընտանիքիդ համար։" />
      <div className="grid">
        {c.souvenirs.map((x) => {
          const has = s.souvenirs.includes(x.id)
          return (
            <div key={x.id} className={'card' + (has ? ' sel' : '')}>
              <div className="em">{x.emoji}</div>
              <Es t={x.es} hy={x.hy} speakBtn={false} />
              <div className="hy">{x.hy}</div>
              <div className="price">{x.price} €</div>
              {has ? <span className="tag">✔ En tu colección</span> : (
                <button className="btn small" onClick={() => {
                  if (s.euros < x.price) return s.toast('No tienes suficiente dinero.', 'Բավարար գումար չունես։')
                  speak('¿Me lo puede envolver para regalo?')
                  s.addEuros(-x.price)
                  s.set({ souvenirs: [...s.souvenirs, x.id] })
                  sfx('coin')
                  reward(10)
                  emit({ type: 'souvenir', id: city })
                }}>Comprar</button>
              )}
            </div>
          )
        })}
      </div>
      <div className="feedback info"><Es t="¿Me lo puede envolver para regalo?" hy="Կարո՞ղ եք նվերի համար փաթաթել։" /></div>
    </Panel>
  )
}

export function PhotoView({ city }: { city: string }) {
  const c = cityById(city)
  const s = useGame()
  const [v, setV] = useState('')
  const [phase, setPhase] = useState<'ask' | 'photo'>('ask')
  const [fb, setFb] = useState<string | null>(null)
  const submit = () => {
    const r = matchAnswer(v, ['¿Podría hacerme una foto?', '¿Puede hacerme una foto?', '¿Me puede hacer una foto?', '¿Podrías hacerme una foto?', '¿Me podría hacer una foto?', 'Perdone, ¿podría hacerme una foto?'])
    if (r.result === 'wrong') {
      sfx('bad')
      setFb('Pídelo con educación: «¿Podría hacerme una foto?»')
      s.mistake({ ctx: 'foto', wrong: v, right: '¿Podría hacerme una foto?', hy: 'Քաղաքավարի խնդրանք՝ Condicional (podría)։' })
      return
    }
    speak(r.best)
    setTimeout(() => speak('¡Claro! Sonríe… ¡Patata!'), 1600)
    sfx('pop')
    s.learn('¿Podría hacerme una foto?', 'Կարո՞ղ եք ինձ լուսանկարել։')
    setPhase('photo')
  }
  return (
    <Panel>
      <h2>📸 {c.landmark.es}</h2>
      {phase === 'ask' && (
        <>
          <EsHy es="Hay una señora con una cámara. Pídele que te haga una foto." hy="Ֆոտոխցիկով մի կին կա։ Խնդրիր նրան լուսանկարել քեզ։" big />
          <div className="hy">✍️ Գրիր քաղաքավարի խնդրանքը իսպաներեն</div>
          <SpanishInput value={v} onChange={setV} onSubmit={submit} autoFocus />
          {fb && <div className="feedback bad">{fb}<div className="hy">Խնդրիր քաղաքավարի՝ «¿Podría hacerme una foto?» (Կարո՞ղ եք ինձ լուսանկարել)։</div></div>}
        </>
      )}
      {phase === 'photo' && (
        <>
          <div style={{ background: 'white', padding: 12, paddingBottom: 40, boxShadow: '0 8px 30px rgba(0,0,0,.2)', transform: 'rotate(-2deg)', maxWidth: 360, margin: '10px auto', borderRadius: 4 }}>
            <div style={{ height: 220, background: `linear-gradient(180deg, ${c.sky}, ${c.ground})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', fontSize: 90, position: 'relative' }}>
              <span>🏛️</span>
              <span style={{ fontSize: 70 }}>💃</span>
              <div style={{ position: 'absolute', top: 8, left: 10, fontWeight: 800, color: 'white', textShadow: '0 2px 6px rgba(0,0,0,.4)' }}>{c.flag} {c.name}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: 10, fontFamily: 'cursive', fontSize: 18 }}>Gayane en {c.landmark.es} ❤️</div>
          </div>
          <EsHy es="¡Muchas gracias! ¡Ha quedado preciosa!" hy="Շատ շնորհակալ եմ։ Հրաշալի է ստացվել։" big />
          <button className="btn" onClick={() => { reward(20); s.stat('photo_' + city); emit({ type: 'photo', id: city }); s.open(null) }}>Guardar la foto ✔</button>
        </>
      )}
    </Panel>
  )
}
