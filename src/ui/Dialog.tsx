import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../store'
import { dialogById, NPCS, type DNode } from '../data/dialogs'
import { Es, Panel, SpanishInput, Dot } from './common'
import { speak } from '../lib/speech'
import { emit, reward } from '../events'
import { checkSpanish } from '../lib/checker'
import { norm, matchAnswer, shuffle, tokenize } from '../lib/text'
import { sfx } from '../lib/audio'
import { cityById } from '../data/cities'

interface Line {
  who: string
  es: string
  hy: string
}

function useCitySubst() {
  const scene = useGame((s) => s.scene)
  return (s: string) => {
    if (!scene.startsWith('travel:')) return s
    const c = cityById(scene.slice(7))
    return s.replace('{greeting}', c.greeting).replace('{greetingHy}', c.greetingHy).replace(/\{landmark\}/g, c.landmark.es)
  }
}

export function DialogView({ id }: { id: string }) {
  const d = dialogById(id)!
  const s = useGame()
  const sub = useCitySubst()
  const [nodeId, setNodeId] = useState<string | null>(d.start)
  const [log, setLog] = useState<Line[]>([])
  const [text, setText] = useState('')
  const [fb, setFb] = useState<{ notes: { wrong: string; right: string; hy: string }[]; corrected: string; praise: string; next: string } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const node: DNode | null = nodeId ? d.nodes[nodeId] : null
  const scene = s.scene
  const npcName = d.npc === 'local' && scene.startsWith('travel:') ? cityById(scene.slice(7)).local : NPCS[d.npc]?.name || d.npc

  useEffect(() => {
    if (!node) return
    const es = sub(node.es)
    setLog((l) => [...l, { who: node.speaker, es, hy: sub(node.hy) }])
    if (node.speaker !== 'gayane') speak(es)
    if (node.event) {
      emit(node.event)
      if (node.event.id === 'responsable') s.addEuros(5)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 99999, behavior: 'smooth' })
  }, [log, fb])

  const finish = () => {
    reward(10)
    for (const p of d.practice) s.learn(p.es, p.hy)
    if (d.id === 'hotel_reserva' && scene.startsWith('travel:')) {
      const c = cityById(scene.slice(7))
      if (!s.hotelIn.includes(c.id)) {
        s.addEuros(-Math.min(s.euros, c.hotel.price))
        s.set({ hotelIn: [...s.hotelIn, c.id] })
        s.toast(`${c.hotel.es}: −${c.hotel.price} €`, 'Հյուրանոցը ամրագրված է', '🏨')
      }
      emit({ type: 'hotel', id: c.id })
    }
    emit({ type: 'talk', id: d.id })
    s.open({ kind: 'practice', phrases: d.practice })
  }

  const choose = (es: string, hy: string, next: string | null, effect?: any) => {
    sfx('click')
    setLog((l) => [...l, { who: 'gayane', es, hy }])
    speak(es)
    if (effect?.xp) reward(effect.xp)
    if (effect?.euros) s.addEuros(effect.euros)
    if (effect?.event) emit(effect.event)
    setTimeout(() => (next ? setNodeId(next) : setNodeId(null)), 350)
  }

  const submit = () => {
    if (!node?.input || !text.trim()) return
    const r = checkSpanish(text)
    const n = norm(text)
    let next = node.input.fallback
    let praise = r.praise
    for (const route of node.input.routes) {
      if (route.any.some((k) => n.includes(norm(k)))) {
        next = route.next
        if (route.praise && r.notes.length === 0) praise = route.praise
        break
      }
    }
    setLog((l) => [...l, { who: 'gayane', es: r.corrected, hy: '' }])
    r.notes.filter((x) => x.wrong && x.wrong !== '—').forEach((x) => s.mistake({ ctx: 'diálogo', wrong: x.wrong, right: x.right, hy: x.hy }))
    reward(r.notes.length === 0 ? 12 : 6)
    emit({ type: 'write' })
    setFb({ notes: r.notes, corrected: r.corrected, praise, next })
    setText('')
  }

  const color = NPCS[d.npc]?.color || '#b79ce6'
  return (
    <Panel>
      <div className="dialog-box">
        <div className="row" style={{ marginBottom: 8 }}>
          <Dot color={color} label={npcName} />
          <div>
            <h2 style={{ margin: 0 }}>{npcName}</h2>
            <div className="sub" style={{ margin: 0 }}>{d.title} · <span className="hy">{NPCS[d.npc]?.roleHy}</span></div>
          </div>
        </div>
        <div ref={scroller} style={{ maxHeight: '45vh', overflow: 'auto', padding: '4px 2px' }}>
          {log.map((l, i) => (
            <div key={i} className={'bubble' + (l.who === 'gayane' ? ' me' : '')}>
              {l.who === 'gayane' ? <Dot color="#f4a9c0" label="G" /> : <Dot color={color} label={npcName} />}
              <div className="txt">
                <Es t={l.es} hy={l.hy} />
                {l.hy && <div className="hy">{l.hy}</div>}
              </div>
            </div>
          ))}
          {fb && (
            <div className={'feedback ' + (fb.notes.length ? 'bad' : 'ok')}>
              <b>{fb.praise}</b>
              {fb.notes.map((n, i) => (
                <div key={i} style={{ marginTop: 4 }}>
                  {n.wrong && n.wrong !== '—' && (
                    <>
                      <s>{n.wrong}</s> → <b>{n.right}</b>{' '}
                    </>
                  )}
                  <div className="hy">🇦🇲 {n.hy}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        {node && !fb && node.options && (
          <div className="opts">
            {node.options.map((o, i) => (
              <button key={i} className="opt" onClick={() => choose(o.es, o.hy, o.next, o.effect)}>
                <span>
                  {o.es}
                  <div className="hy">{o.hy}</div>
                </span>
                <span className="spk" onClick={(e) => { e.stopPropagation(); speak(o.es) }}>🔊</span>
              </button>
            ))}
          </div>
        )}
        {node && !fb && node.input && (
          <div style={{ marginTop: 10 }}>
            <div className="feedback info">✍️ <b>Responde con tus propias palabras.</b> <div className="hy">🇦🇲 {node.input.hint}</div></div>
            <SpanishInput value={text} onChange={setText} onSubmit={submit} autoFocus />
            <button className="btn small ghost" style={{ marginTop: 6 }} onClick={() => setText(sub(node.input!.model))}>💡 Ver un ejemplo</button>
          </div>
        )}
        {fb && (
          <button className="btn" style={{ marginTop: 10 }} onClick={() => { const n = fb.next; setFb(null); setNodeId(n) }}>
            Continuar ▶
          </button>
        )}
        {node && !fb && !node.options && !node.input && (
          <button className="btn" style={{ marginTop: 10 }} onClick={() => setNodeId(node.next ?? null)}>
            {node.next ? 'Continuar ▶' : 'Terminar ✔'}
          </button>
        )}
        {!node && (
          <div style={{ marginTop: 10 }}>
            <div className="feedback ok">💬 Conversación terminada. ¡Ahora una práctica rápida! <div className="hy">Զրույցն ավարտված է։ Հիմա արագ վարժություն։</div></div>
            <button className="btn" style={{ marginTop: 8 }} onClick={finish}>Practicar ▶</button>
          </div>
        )}
      </div>
    </Panel>
  )
}

/** Mini-practice after every dialog: build the sentence + write it from Armenian */
export function PracticeView({ phrases, after }: { phrases: { es: string; hy: string }[]; after?: any }) {
  const s = useGame()
  const items = useMemo(() => {
    const ps = phrases.slice(0, 2)
    const out: { kind: 'build' | 'write'; es: string; hy: string }[] = []
    ps.forEach((p, i) => out.push({ kind: i % 2 === 0 ? 'build' : 'write', es: p.es, hy: p.hy }))
    if (ps.length === 1) out.push({ kind: 'write', es: ps[0].es, hy: ps[0].hy })
    return out
  }, [phrases])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const done = i >= items.length
  const it = items[i]

  if (done)
    return (
      <Panel>
        <h2>¡Práctica completada!</h2>
        <div className="sub">Վարժությունն ավարտված է</div>
        <div className="feedback ok">
          Has acertado {score} de {items.length}. +{score * 10} XP
        </div>
        <button className="btn" style={{ marginTop: 10 }} onClick={() => { reward(score * 10); if (after) emit(after); s.open(null) }}>Seguir jugando ▶</button>
      </Panel>
    )
  return (
    <Panel>
      <h2>Práctica rápida {i + 1}/{items.length}</h2>
      {it.kind === 'build' ? (
        <BuildSentence key={i} es={it.es} hy={it.hy} onDone={(ok) => { if (ok) setScore((x) => x + 1); s.practiced(it.es, ok); setI(i + 1) }} />
      ) : (
        <WriteFromHy key={i} es={it.es} hy={it.hy} onDone={(ok) => { if (ok) setScore((x) => x + 1); s.practiced(it.es, ok); setI(i + 1) }} />
      )}
    </Panel>
  )
}

export function BuildSentence({ es, hy, onDone }: { es: string; hy: string; onDone: (ok: boolean) => void }) {
  const tokens = useMemo(() => tokenize(es), [es])
  const [pool] = useState(() => {
    let sh = shuffle(tokens.map((t, i) => ({ t, i })))
    if (sh.every((x, k) => x.i === k) && tokens.length > 1) sh = sh.reverse()
    return sh
  })
  const [chosen, setChosen] = useState<number[]>([])
  const [res, setRes] = useState<null | boolean>(null)
  const s = useGame()
  const built = chosen.map((k) => pool[k].t).join(' ')
  const check = () => {
    const ok = norm(built) === norm(es)
    setRes(ok)
    sfx(ok ? 'ok' : 'bad')
    if (ok) speak(es)
    else s.mistake({ ctx: 'ordenar frase', wrong: built, right: es, hy: 'Ուշադրություն դարձրու բառերի հերթականությանը։' })
  }
  return (
    <div>
      <div className="sub">🧩 Ordena las palabras · <span className="hy">Դասավորիր բառերը ճիշտ հերթականությամբ</span></div>
      <div className="feedback info">🇦🇲 {hy}</div>
      <div className="tiles" style={{ marginTop: 10 }}>
        {chosen.map((k, j) => (
          <button key={j} className="tile" onClick={() => res === null && setChosen(chosen.filter((_, x) => x !== j))}>{pool[k].t}</button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        {pool.map((p, k) => (
          <button key={k} className={'tile' + (chosen.includes(k) ? ' used' : '')} disabled={chosen.includes(k) || res !== null} onClick={() => setChosen([...chosen, k])}>{p.t}</button>
        ))}
      </div>
      {res === null ? (
        <button className="btn" style={{ marginTop: 12 }} disabled={chosen.length !== pool.length} onClick={check}>Comprobar</button>
      ) : (
        <>
          <div className={'feedback ' + (res ? 'ok' : 'bad')}>{res ? '¡Correcto! ✔' : <>La respuesta correcta: <b><Es t={es} hy={hy} /></b></>}</div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => onDone(!!res)}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

export function WriteFromHy({ es, hy, onDone, accepted }: { es: string; hy: string; onDone: (ok: boolean) => void; accepted?: string[] }) {
  const [v, setV] = useState('')
  const [res, setRes] = useState<null | ReturnType<typeof matchAnswer>>(null)
  const s = useGame()
  const check = () => {
    if (!v.trim()) return
    const r = matchAnswer(v, accepted || [es])
    setRes(r)
    const ok = r.result !== 'wrong'
    sfx(ok ? 'ok' : 'bad')
    if (!ok) s.mistake({ ctx: 'traducción', wrong: v, right: es, hy: `Ճիշտ պատասխանը՝ «${es}»։` })
    if (ok) speak(es)
  }
  return (
    <div>
      <div className="sub">✍️ Escríbelo en español · <span className="hy">Գրիր իսպաներեն</span></div>
      <div className="feedback info" style={{ fontSize: 17 }}>🇦🇲 {hy}</div>
      {!res && <SpanishInput value={v} onChange={setV} onSubmit={check} autoFocus />}
      {res && (
        <>
          <div className={'feedback ' + (res.result === 'wrong' ? 'bad' : 'ok')}>
            {res.result === 'exact' && '¡Perfecto! ✔'}
            {res.result === 'accents' && <>¡Bien! Pero cuidado con los acentos: <b>{res.best}</b><div className="hy">Ուշադրություն դարձրու շեշտերին (á, é, í, ó, ú, ñ)։</div></>}
            {res.result === 'close' && <>¡Casi! Respuesta correcta: <b>{res.best}</b><div className="hy">Գրեթե ճիշտ է, կա փոքր սխալ։</div></>}
            {res.result === 'wrong' && <>Tu respuesta: <s>{v}</s><br />Correcto: <b><Es t={es} hy={hy} /></b></>}
          </div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => onDone(res.result !== 'wrong')}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}
