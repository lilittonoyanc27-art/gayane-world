import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useGame, type Outfit } from '../store'
import { CLOTHES, HAIR_COLORS, OCCASIONS, type Slot } from '../data/catalog'
import { Avatar, lookFromOutfit, type Anim } from '../world/Avatar'
import { Es, EsHy, Panel } from './common'
import { emit, reward } from '../events'
import { sfx } from '../lib/audio'
import { speak } from '../lib/speech'

function Spinner({ outfit }: { outfit: Outfit }) {
  const g = useRef<THREE.Group>(null!)
  const anim = useRef<Anim>({ speed: 0 })
  useFrame((_, dt) => (g.current.rotation.y += dt * 0.6))
  const look = useMemo(() => lookFromOutfit(outfit), [outfit])
  return (
    <group ref={g} position={[0, -0.95, 0]}>
      <Avatar look={look} animRef={anim} />
    </group>
  )
}

export function Preview({ outfit, h = 260 }: { outfit: Outfit; h?: number }) {
  return (
    <div style={{ height: h, borderRadius: 18, background: 'radial-gradient(circle at 50% 30%, #fff, #f3e6ec)', overflow: 'hidden' }}>
      <Canvas camera={{ fov: 30, position: [0, 0.1, 3.6] }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 3, 3]} intensity={1.4} />
        <Spinner outfit={outfit} />
      </Canvas>
    </div>
  )
}

const SLOTS: { id: Slot; es: string; hy: string }[] = [
  { id: 'top', es: 'Parte de arriba / vestido', hy: 'Վերնաշապիկ / զգեստ' },
  { id: 'bottom', es: 'Parte de abajo', hy: 'Ներքնամաս' },
  { id: 'shoes', es: 'Zapatos', hy: 'Կոշիկներ' },
  { id: 'acc', es: 'Accesorios', hy: 'Աքսեսուարներ' },
  { id: 'hair', es: 'Peinado', hy: 'Սանրվածք' },
]

export function WardrobeView() {
  const s = useGame()
  const [o, setO] = useState<Outfit>(s.outfit)
  const [slot, setSlot] = useState<Slot>('top')
  const [occ, setOcc] = useState<string | null>(null)
  const [verdict, setVerdict] = useState<{ ok: boolean; n: number } | null>(null)
  const owned = CLOTHES.filter((c) => c.slot === slot && s.owned.includes(c.id))
  const check = (occasion: string) => {
    setOcc(occasion)
    const items = [o.top, o.bottom, o.shoes, o.acc, o.hair].map((id) => CLOTHES.find((c) => c.id === id)).filter(Boolean)
    const n = items.filter((c) => c!.tags.includes(occasion as any)).length
    const ok = n >= 3
    setVerdict({ ok, n })
    sfx(ok ? 'win' : 'bad')
    if (ok) {
      s.set({ outfit: o })
      reward(20)
      emit({ type: 'outfit', id: occasion })
      speak('¡Me gusta cómo me queda!')
    }
  }
  return (
    <Panel wide>
      <h2>👗 Mi armario</h2>
      <div className="sub">Crea tu look · <span className="hy">Ստեղծիր քո կերպարը</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(160px, 260px) 1fr', gap: 14 }}>
        <div>
          <Preview outfit={o} />
          <button className="btn" style={{ width: '100%', marginTop: 8 }} onClick={() => { s.set({ outfit: o }); sfx('ok'); s.toast('¡Look guardado!', 'Կերպարը պահպանված է', '👗') }}>Ponérmelo ✔</button>
        </div>
        <div>
          <div className="tabs">
            {SLOTS.map((x) => (
              <button key={x.id} className={slot === x.id ? 'on' : ''} onClick={() => setSlot(x.id)} title={x.hy}>{x.es}</button>
            ))}
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
            {owned.map((c) => {
              const sel = (o as any)[slot] === c.id
              return (
                <button key={c.id} className={'card' + (sel ? ' sel' : '')} onClick={() => { setO({ ...o, [slot]: c.id }); setVerdict(null) }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: c.color || '#ddd', margin: '0 auto 4px', border: '1px solid #eee' }} />
                  <div>{c.es}</div>
                  <div className="hy">{c.hy}</div>
                </button>
              )
            })}
          </div>
          {slot === 'hair' && (
            <>
              <h3>Color de pelo</h3>
              <div className="row">
                {HAIR_COLORS.map((h) => (
                  <button key={h.c} title={`${h.es} · ${h.hy}`} onClick={() => setO({ ...o, hairColor: h.c })} style={{ width: 34, height: 34, borderRadius: '50%', background: h.c, border: o.hairColor === h.c ? '3px solid #e07a9c' : '2px solid white', boxShadow: '0 2px 6px rgba(0,0,0,.2)' }} />
                ))}
              </div>
            </>
          )}
          <h3>¿Para qué ocasión es este look?</h3>
          <div className="hy">Ո՞ր առիթի համար է այս կերպարը (առնվազն 3 համապատասխան իր)</div>
          <div className="row" style={{ marginTop: 6 }}>
            {OCCASIONS.map((x) => (
              <button key={x.id} className={'btn small' + (occ === x.id ? '' : ' ghost')} onClick={() => check(x.id)} title={x.hy}>Para {x.es}</button>
            ))}
          </div>
          {verdict && (
            <div className={'feedback ' + (verdict.ok ? 'ok' : 'bad')}>
              <b>Sofía:</b>{' '}
              {verdict.ok ? (
                <Es t="¡Te queda genial! Es perfecto para la ocasión." hy="Քեզ հիանալի է սազում։ Կատարյալ է այս առիթի համար։" />
              ) : (
                <Es t="Mmm… no sé. Creo que no es el look ideal para esta ocasión." hy="Հմմ… չգիտեմ։ Կարծում եմ՝ սա այս առիթի համար իդեալական կերպար չէ։" />
              )}
              <div className="hy">{verdict.n}/5 իրերը համապատասխանում են։ {verdict.ok ? '' : 'Գնիր նոր հագուստ առևտրի կենտրոնում։'}</div>
            </div>
          )}
        </div>
      </div>
    </Panel>
  )
}

const SHOP_NAMES: Record<string, [string, string]> = {
  ropa: ['Moda Bella', 'Հագուստ'],
  zapatos: ['Paso a Paso', 'Կոշիկներ'],
  accesorios: ['Brillo', 'Աքսեսուարներ'],
  belleza: ['Peluquería Glam', 'Վարսավիրանոց'],
}

export function BoutiqueView({ shop }: { shop: string }) {
  const s = useGame()
  const items = CLOTHES.filter((c) => c.shop === shop && c.id !== 'none')
  const [trying, setTrying] = useState<string | null>(null)
  const [talk, setTalk] = useState<'ask' | 'size' | 'fit' | null>(null)
  const item = CLOTHES.find((c) => c.id === trying)
  const preview: Outfit = item ? { ...s.outfit, [item.slot]: item.id } : s.outfit
  const buy = () => {
    if (!item) return
    if (s.euros < item.price) {
      sfx('bad')
      return s.toast('No tienes suficiente dinero.', 'Բավարար գումար չունես։', '💸')
    }
    s.addEuros(-item.price)
    s.set({ owned: [...s.owned, item.id] })
    sfx('coin')
    reward(10)
    s.learn('¿Me lo puedo probar?', 'Կարո՞ղ եմ սա փորձել։')
    emit({ type: 'buy', id: item.id })
    emit({ type: 'buy', id: 'ropa' })
    s.toast(`¡Has comprado: ${item.es}!`, item.hy, '🛍️')
    setTrying(null)
    setTalk(null)
  }
  return (
    <Panel wide>
      <h2>🛍️ {SHOP_NAMES[shop][0]}</h2>
      <div className="sub">{SHOP_NAMES[shop][1]} · Tienes {s.euros.toFixed(2)} €</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 240px) 1fr', gap: 14 }}>
        <div>
          <Preview outfit={preview} h={240} />
          {item && talk && (
            <div style={{ marginTop: 8 }}>
              {talk === 'ask' && (
                <div className="opts">
                  <button className="opt" onClick={() => { speak('¿Me lo puedo probar?'); setTalk(item.slot === 'hair' || item.slot === 'acc' ? 'fit' : 'size') }}>¿Me lo puedo probar?<div className="hy">Կարո՞ղ եմ սա փորձել։</div></button>
                </div>
              )}
              {talk === 'size' && (
                <>
                  <EsHy es="Claro. ¿Qué tal te queda?" hy="Իհարկե։ Ինչպե՞ս է նստում։" />
                  <div className="opts">
                    <button className="opt" onClick={() => { speak('Me queda un poco grande. ¿Tiene otra talla?'); setTalk('fit') }}>Me queda un poco grande. ¿Tiene otra talla?<div className="hy">Մի քիչ մեծ է։ Ուրիշ չափս ունե՞ք։</div></button>
                  </div>
                </>
              )}
              {talk === 'fit' && (
                <>
                  <EsHy es="¡Ahora sí! Te queda perfecto." hy="Հիմա արդեն այո։ Քեզ կատարյալ է սազում։" />
                  <div className="opts">
                    <button className="opt" onClick={() => { speak('Me gusta cómo me queda. Me lo llevo.'); buy() }}>Me gusta cómo me queda. Me lo llevo. ({item.price} €)<div className="hy">Ինձ դուր է գալիս, թե ինչպես է նստում։ Վերցնում եմ։</div></button>
                    <button className="opt" onClick={() => { setTrying(null); setTalk(null) }}>Lo voy a pensar, gracias.<div className="hy">Կմտածեմ, շնորհակալություն։</div></button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', alignContent: 'start' }}>
          {items.map((c) => {
            const has = s.owned.includes(c.id)
            return (
              <div key={c.id} className={'card' + (trying === c.id ? ' sel' : '')}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: c.color || 'linear-gradient(135deg,#f4a9c0,#b79ce6)', margin: '0 auto 4px' }} />
                <Es t={c.es} hy={c.hy} speakBtn={false} />
                <div className="hy">{c.hy}</div>
                <div>{c.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
                <div className="price">{c.price} €</div>
                {has ? <span className="tag">✔ En tu armario</span> : <button className="btn small" onClick={() => { setTrying(c.id); setTalk('ask') }}>Probar</button>}
              </div>
            )
          })}
        </div>
      </div>
    </Panel>
  )
}
