import { useMemo, useState } from 'react'
import { useGame } from '../store'
import { CHORES, RECIPES, PRODUCTS, productById, UPGRADES, SHELVES, type CookStep } from '../data/catalog'
import { Es, EsHy, Panel } from './common'
import { emit, reward } from '../events'
import { sfx } from '../lib/audio'
import { speak } from '../lib/speech'
import { shuffle } from '../lib/text'

// ───────── Chores ─────────
export function ChoreView({ id }: { id: string }) {
  const c = CHORES.find((x) => x.id === id)!
  const s = useGame()
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState<'do' | 'say' | 'done'>('do')
  const options = useMemo(
    () => shuffle([c.done, 'Todavía no lo he hecho.', 'Se me ha olvidado hacerlo.']),
    [c.done],
  )
  const tap = () => {
    sfx(id === 'platos' || id === 'aspiradora' ? 'chop' : 'pop')
    const v = n + 1
    setN(v)
    if (v >= c.taps) {
      setPhase('say')
      sfx('ok')
      speak('¿Ya lo has hecho?')
    }
  }
  return (
    <Panel>
      <h2>{c.icon} <Es t={c.es} hy={c.hy} /></h2>
      <div className="sub">{c.hy}</div>
      {phase === 'do' && (
        <>
          <div style={{ textAlign: 'center', fontSize: 80, margin: '10px 0', transform: `rotate(${(n % 2) * 10 - 5}deg)` }}>{c.icon}</div>
          <div className="progress"><i style={{ width: `${(n / c.taps) * 100}%` }} /></div>
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <button className="btn" style={{ fontSize: 20, padding: '16px 30px' }} onClick={tap}>👆 {c.verb}</button>
            <div className="hy" style={{ marginTop: 6 }}>{c.verbHy} — սեղմիր {c.taps - n} անգամ</div>
          </div>
        </>
      )}
      {phase === 'say' && (
        <>
          <div className="bubble"><div className="avatar-dot" style={{ background: '#c9a0dc' }}>M</div><div className="txt"><Es t="Gayane, ¿ya lo has hecho?" hy="Գայանե, արդեն արե՞լ ես։" /><div className="hy">Գայանե, արդեն արե՞լ ես։</div></div></div>
          <div className="sub">Elige la respuesta correcta · <span className="hy">Ընտրիր ճիշտ պատասխանը (դու արդեն արել ես)</span></div>
          <div className="opts">
            {options.map((o) => (
              <button key={o} className="opt" onClick={() => {
                if (o === c.done) {
                  sfx('ok')
                  speak(o)
                  s.learn(c.es + '.', c.hy + '։')
                  s.learn(c.done, c.doneHy)
                  reward(c.xp, c.euros)
                  emit({ type: 'chore', id: c.id })
                  setPhase('done')
                } else {
                  sfx('bad')
                  s.mistake({ ctx: 'tareas', wrong: o, right: c.done, hy: 'Դու արդեն ավարտել ես գործը, ուստի պետք է ասել, որ արել ես (Pretérito Perfecto)։' })
                  s.toast('¡Pero si ya lo has hecho! 😄', 'Բայց դու արդեն արել ես։', '🤔')
                }
              }}>{o}</button>
            ))}
          </div>
        </>
      )}
      {phase === 'done' && (
        <>
          <div className="feedback ok">
            <EsHy es={c.done} hy={c.doneHy} big />
            <div>+{c.xp} XP {c.euros ? `· +${c.euros} € (paga de mamá)` : ''}</div>
          </div>
          <button className="btn" style={{ marginTop: 10 }} onClick={() => s.open(null)}>¡Ya he terminado! ✔</button>
        </>
      )}
    </Panel>
  )
}

// ───────── Cooking simulator ─────────
export function CookView() {
  const s = useGame()
  const [rid, setRid] = useState<string | null>(null)
  const recipe = RECIPES.find((r) => r.id === rid)
  if (!recipe)
    return (
      <Panel wide>
        <h2>👩‍🍳 La cocina</h2>
        <div className="sub">Elige una receta · <span className="hy">Ընտրիր բաղադրատոմս</span></div>
        <div className="grid">
          {RECIPES.map((r) => {
            const missing = r.ingredients.filter((i) => (s.inventory[i.id] || 0) < i.qty)
            return (
              <div key={r.id} className="card">
                <div className="em">{r.emoji}</div>
                <b><Es t={r.es} hy={r.hy} speakBtn={false} /></b>
                <div className="hy">{r.hy}</div>
                <div style={{ fontSize: 12, margin: '6px 0' }}>
                  {r.ingredients.map((i) => {
                    const p = productById(i.id)!
                    const ok = (s.inventory[i.id] || 0) >= i.qty
                    return <span key={i.id} className="tag" style={{ background: ok ? '#eefaf3' : '#fdeef1' }} title={p.hy}>{p.emoji} {p.es}</span>
                  })}
                </div>
                {missing.length ? (
                  <div className="hy" style={{ color: '#e0566b' }}>Faltan ingredientes: compra en el súper · Բաղադրիչներ են պակասում</div>
                ) : (
                  <button className="btn small" onClick={() => setRid(r.id)}>Cocinar ▶</button>
                )}
              </div>
            )
          })}
        </div>
      </Panel>
    )
  return <CookRecipe key={recipe.id} rid={recipe.id} onExit={() => setRid(null)} />
}

function CookRecipe({ rid, onExit }: { rid: string; onExit: () => void }) {
  const r = RECIPES.find((x) => x.id === rid)!
  const s = useGame()
  const [i, setI] = useState(-1) // -1 = ingredients
  const [quality, setQuality] = useState(100)
  const step = r.steps[i]
  const next = (penalty = 0) => {
    setQuality((q) => Math.max(20, q - penalty))
    sfx('ok')
    setI(i + 1)
  }
  if (i === -1)
    return (
      <Panel>
        <h2>{r.emoji} <Es t={r.es} hy={r.hy} /></h2>
        <div className="sub">Ingredientes · <span className="hy">Բաղադրիչներ</span></div>
        {r.ingredients.map((g) => {
          const p = productById(g.id)!
          return <div key={g.id} className="list-item">{p.emoji} <Es t={p.es} hy={p.hy} /> <span className="hy">{p.hy}</span></div>
        })}
        <button className="btn" onClick={() => { r.ingredients.forEach((g) => s.useItem(g.id, g.qty)); speak(r.steps[0].es); setI(0) }}>Empezar a cocinar ▶</button>
        <button className="btn ghost" style={{ marginLeft: 8 }} onClick={onExit}>Volver</button>
      </Panel>
    )
  if (i >= r.steps.length)
    return (
      <Panel>
        <h2>¡{r.es} lista! {r.emoji}</h2>
        <div style={{ fontSize: 90, textAlign: 'center' }}>{r.emoji}</div>
        <div className="feedback ok">
          Calidad: {quality}% {quality > 85 ? '⭐⭐⭐ ¡Delicioso!' : quality > 60 ? '⭐⭐ ¡Muy rico!' : '⭐ Se puede mejorar'}
          <div className="hy">Որակ՝ {quality}%</div>
        </div>
        <EsHy es="¡Qué rico! ¿Quieres probarlo?" hy="Ինչ համեղ է։ Ուզո՞ւմ ես փորձել։" />
        <button className="btn" onClick={() => { reward(Math.round(r.xp * (quality / 100)) + 10, 0); s.stat('recipe_' + r.id); emit({ type: 'cook', id: r.id, value: quality }); s.open(null) }}>Servir el plato ✔</button>
      </Panel>
    )
  return (
    <Panel>
      <div className="between">
        <h2>{r.emoji} Paso {i + 1}/{r.steps.length}</h2>
        <span className="tag">Calidad {quality}%</span>
      </div>
      <div className="feedback info" style={{ fontSize: 18 }}>
        <Es t={step.es} hy={step.hy} />
        <div className="hy">{step.hy}</div>
      </div>
      <CookStepView key={i} step={step} onDone={next} />
    </Panel>
  )
}

function CookStepView({ step, onDone }: { step: CookStep; onDone: (penalty?: number) => void }) {
  const [n, setN] = useState(0)
  const [heat, setHeat] = useState(0)
  const [time, setTime] = useState(0)
  const [order, setOrder] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const shuffled = useMemo(() => ('items' in step ? shuffle([...step.items, ...(step.type === 'order' ? ['🧂'].filter((x) => !step.items.includes(x)) : [])]) : []), [step])

  if (step.type === 'cut')
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 70, letterSpacing: n * 2 }}>{step.item.repeat(1 + Math.floor(n / 2))}</div>
        <div className="progress"><i style={{ width: `${(n / step.taps) * 100}%` }} /></div>
        <button className="btn" style={{ marginTop: 12, fontSize: 20 }} onClick={() => { sfx('chop'); if (n + 1 >= step.taps) onDone(); else setN(n + 1) }}>🔪 Cortar</button>
        <div className="hy">Կտրատիր՝ սեղմիր {step.taps - n} անգամ</div>
      </div>
    )
  if (step.type === 'mix')
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 70, transform: `rotate(${n * 90}deg)`, transition: 'transform .2s' }}>🥣</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          {['⬆️', '➡️', '⬇️', '⬅️'].map((a, k) => (
            <button key={k} className="btn" disabled={n % 4 !== k} onClick={() => { sfx('pop'); const v = n + 1; if (v >= step.turns * 4) onDone(); else setN(v) }}>{a}</button>
          ))}
        </div>
        <div className="hy" style={{ marginTop: 6 }}>Խառնիր շրջանաձև՝ սեղմիր սլաքները հերթով ({step.turns - Math.floor(n / 4)} պտույտ)</div>
      </div>
    )
  if (step.type === 'heat') {
    const [a, b] = step.target
    const inZone = heat >= a && heat <= b
    return (
      <div>
        <div className="between"><span>🔥 Fuego: <b>{heat < 35 ? 'bajo' : heat < 65 ? 'medio' : 'fuerte'}</b></span><span className="hy">{heat < 35 ? 'թույլ' : heat < 65 ? 'միջին' : 'ուժեղ'}</span></div>
        <input type="range" min={0} max={100} value={heat} onChange={(e) => setHeat(+e.target.value)} style={{ width: '100%', accentColor: '#e07a9c' }} />
        <div style={{ position: 'relative', height: 12, background: '#f3e6ec', borderRadius: 99 }}>
          <div style={{ position: 'absolute', left: `${a}%`, width: `${b - a}%`, top: 0, bottom: 0, background: '#a8e0bf', borderRadius: 99 }} />
        </div>
        <div style={{ textAlign: 'center', fontSize: 60 }}>{inZone ? '🍳' : heat > b ? '💨' : '🧊'}</div>
        <div className="progress"><i style={{ width: `${(time / step.seconds) * 100}%` }} /></div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
          <button className="btn" onClick={() => {
            if (!inZone) {
              setMistakes(mistakes + 1)
              sfx('bad')
              return
            }
            sfx('pop')
            const t = time + 1
            if (t >= step.seconds) onDone(mistakes * 8)
            else setTime(t)
          }}>⏱️ Cocinar un minuto</button>
        </div>
        <div className="hy" style={{ textAlign: 'center' }}>Կարգավորիր կրակը կանաչ գոտում և սեղմիր «Cocinar»։ Սխալներ՝ {mistakes}</div>
      </div>
    )
  }
  // add / order
  const items = step.items
  return (
    <div>
      <div className="row" style={{ justifyContent: 'center', fontSize: 40, minHeight: 60 }}>{order.join(' ')}</div>
      <div className="row" style={{ justifyContent: 'center' }}>
        {shuffled.map((it, k) => (
          <button key={k} className="tile" style={{ fontSize: 34 }} disabled={order.includes(it)} onClick={() => {
            const expected = items[order.length]
            const ok = step.type === 'add' ? items.includes(it) : it === expected
            if (!ok) {
              setMistakes(mistakes + 1)
              sfx('bad')
              return
            }
            sfx('pop')
            const no = [...order, it]
            setOrder(no)
            if (no.length === items.length) setTimeout(() => onDone(mistakes * 10), 300)
          }}>{it}</button>
        ))}
      </div>
      <div className="hy" style={{ textAlign: 'center', marginTop: 6 }}>{step.type === 'order' ? 'Ավելացրու ճիշտ հերթականությամբ, ինչպես գրված է բաղադրատոմսում' : 'Ավելացրու բոլոր անհրաժեշտ բաղադրիչները'} · Սխալներ՝ {mistakes}</div>
    </div>
  )
}

// ───────── Supermarket ─────────
let cart: Record<string, number> = {}
export const getCart = () => cart

export function ShelfView({ id }: { id: string }) {
  const sh = SHELVES.find((x) => x.id === id)!
  const s = useGame()
  const [, force] = useState(0)
  const [label, setLabel] = useState<string | null>(null)
  const items = PRODUCTS.filter((p) => p.shelf === id)
  const total = Object.entries(cart).reduce((a, [k, q]) => a + (productById(k)?.price || 0) * q, 0)
  return (
    <Panel wide>
      <h2>🛒 <Es t={sh.es} hy={sh.hy} /></h2>
      <div className="sub">{sh.hy} · En la cesta: <b>{total.toFixed(2)} €</b> · Tienes {s.euros.toFixed(2)} €</div>
      <div className="grid">
        {items.map((p) => (
          <div key={p.id} className={'card' + (cart[p.id] ? ' sel' : '')}>
            <div className="em">{p.emoji}</div>
            <Es t={p.es} hy={p.hy} speakBtn={false} />
            <div className="hy">{p.hy}</div>
            <div className="price">{p.price.toFixed(2)} €</div>
            <div className="row" style={{ justifyContent: 'center', marginTop: 6 }}>
              <button className="btn small ghost" onClick={() => setLabel(label === p.id ? null : p.id)}>🏷️ Etiqueta</button>
              <button className="btn small" onClick={() => { cart[p.id] = (cart[p.id] || 0) + 1; sfx('pop'); speak(p.es.replace(/\(.*\)/, '')); force((x) => x + 1) }}>+ Cesta</button>
              {cart[p.id] ? <button className="btn small ghost" onClick={() => { cart[p.id]--; if (!cart[p.id]) delete cart[p.id]; force((x) => x + 1) }}>− ({cart[p.id]})</button> : null}
            </div>
            {label === p.id && <div className="feedback info" style={{ fontSize: 12 }}><Es t={p.label} speakBtn={false} /></div>}
          </div>
        ))}
      </div>
      <div className="feedback info" style={{ marginTop: 10 }}>
        💡 <Es t="Compara los precios y lee las etiquetas antes de comprar." hy="Համեմատիր գները և կարդա պիտակները գնելուց առաջ։" />
      </div>
    </Panel>
  )
}

export function CheckoutView() {
  const s = useGame()
  const [step, setStep] = useState<'talk' | 'pay' | 'done'>('talk')
  const [, force] = useState(0)
  const lines = Object.entries(cart).filter(([, q]) => q > 0)
  const total = Math.round(lines.reduce((a, [k, q]) => a + (productById(k)?.price || 0) * q, 0) * 100) / 100
  if (!lines.length)
    return (
      <Panel>
        <h2>💳 La caja</h2>
        <EsHy es="Tu cesta está vacía. Busca los productos en las estanterías." hy="Զամբյուղդ դատարկ է։ Գտիր ապրանքները դարակներում։" big />
        <button className="btn" onClick={() => s.open(null)}>Vale</button>
      </Panel>
    )
  return (
    <Panel>
      <h2>💳 La caja</h2>
      {lines.map(([k, q]) => {
        const p = productById(k)!
        return (
          <div key={k} className="list-item between">
            <span>{p.emoji} {q} × {p.es}</span>
            <span><b>{(p.price * q).toFixed(2)} €</b> <button className="btn small ghost" onClick={() => { delete cart[k]; force((x) => x + 1) }}>✕</button></span>
          </div>
        )
      })}
      <div className="between" style={{ fontSize: 18, margin: '8px 0' }}><b>Total</b><b>{total.toFixed(2)} €</b></div>
      {step === 'talk' && (
        <>
          <div className="bubble"><div className="avatar-dot" style={{ background: '#4caf7a' }}>C</div><div className="txt"><Es t={`Son ${total.toFixed(2).replace('.', ',')} euros. ¿Cómo quieres pagar?`} hy={`${total.toFixed(2)} եվրո է։ Ինչպե՞ս ես ուզում վճարել։`} /><div className="hy">{total.toFixed(2)} եվրո է։ Ինչպե՞ս ես ուզում վճարել։</div></div></div>
          <div className="opts">
            {['Con tarjeta, por favor.', 'En efectivo.', '¿Puedo pagar con tarjeta?'].map((o) => (
              <button key={o} className="opt" onClick={() => {
                if (total > s.euros) {
                  sfx('bad')
                  s.toast('No tienes suficiente dinero. Quita algo de la cesta.', 'Բավարար գումար չունես։ Հանիր ինչ-որ բան զամբյուղից։', '💸')
                  return
                }
                speak(o)
                s.addEuros(-total)
                lines.forEach(([k, q]) => {
                  s.addItem(k, q)
                  emit({ type: 'buy', id: k })
                })
                cart = {}
                sfx('coin')
                emit({ type: 'pay', value: total })
                reward(10)
                setStep('done')
              }}>{o}</button>
            ))}
          </div>
        </>
      )}
      {step === 'done' && (
        <>
          <div className="feedback ok"><EsHy es="¡Gracias! Aquí tienes el tique. ¡Hasta luego!" hy="Շնորհակալություն։ Ահա կտրոնը։ Ցտեսություն։" /></div>
          <button className="btn" onClick={() => s.open(null)}>¡Hasta luego! ✔</button>
        </>
      )}
    </Panel>
  )
}

export function FridgeView() {
  const s = useGame()
  const items = Object.entries(s.inventory).filter(([, q]) => q > 0)
  return (
    <Panel>
      <h2>🧊 La nevera y la despensa</h2>
      <div className="sub">Lo que tienes en casa · <span className="hy">Այն, ինչ ունես տանը</span></div>
      <div className="grid">
        {items.map(([k, q]) => {
          const p = productById(k)
          if (!p) return null
          return (
            <div key={k} className="card">
              <div className="em">{p.emoji}</div>
              <Es t={p.es} hy={p.hy} speakBtn={false} />
              <div className="hy">{p.hy}</div>
              <b>× {q}</b>
            </div>
          )
        })}
      </div>
      {!items.length && <EsHy es="¡La nevera está vacía! Hay que ir al súper." hy="Սառնարանը դատարկ է։ Պետք է գնալ սուպերմարկետ։" />}
    </Panel>
  )
}

export function UpgradesView() {
  const s = useGame()
  return (
    <Panel wide>
      <h2>🛋️ Mejorar mi casa</h2>
      <div className="sub">Decora tu piso con tus ahorros · <span className="hy">Զարդարիր բնակարանդ քո խնայողություններով</span> · {s.euros.toFixed(2)} €</div>
      <div className="grid">
        {UPGRADES.map((u) => {
          const has = s.upgrades.includes(u.id)
          return (
            <div key={u.id} className={'card' + (has ? ' sel' : '')}>
              <div className="em">{u.icon}</div>
              <Es t={u.es} hy={u.hy} speakBtn={false} />
              <div className="hy">{u.hy}</div>
              <div className="price">{u.price} €</div>
              {has ? (
                <span className="tag">✔ Comprado</span>
              ) : (
                <button className="btn small" disabled={s.euros < u.price} onClick={() => {
                  s.addEuros(-u.price)
                  s.set({ upgrades: [...s.upgrades, u.id] })
                  sfx('coin')
                  s.toast(`¡Has comprado ${u.es}!`, `Գնեցիր՝ ${u.hy}`, u.icon)
                  emit({ type: 'upgrade', id: u.id })
                }}>Comprar</button>
              )}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
