import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../store'
import { SENTENCES, TRUE_FALSE, WORDS, MCQS } from '../data/bank'
import { RECIPES } from '../data/catalog'
import { CITIES } from '../data/cities'
import { levelIdx, type Level } from '../data/phrases'
import { Es, SpanishInput } from '../ui/common'
import { BuildSentence } from '../ui/Dialog'
import { Choice, Hint, upTo, byLevel, type GameProps } from './shared'
import { matchAnswer, norm, shuffle, sample, pick } from '../lib/text'
import { similarity } from '../lib/checker'
import { conjugate, VERBS, PERSONS, TENSE_LABEL, type Tense } from '../lib/conj'
import { sfx } from '../lib/audio'
import { speak } from '../lib/speech'

// 11 ───────── Construye la frase ─────────
function BuildGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(byLevel(SENTENCES, level, 1), 5), [level])
  const [i, setI] = useState(0)
  const [ok, setOk] = useState(0)
  const s = rounds[i]
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/{rounds.length} · {s.grammar}</span><span className="tag">✔ {ok}</span></div>
      <BuildSentence key={i} es={s.es} hy={s.hy} onDone={(good) => {
        const n = ok + (good ? 1 : 0)
        setOk(n)
        if (i + 1 >= rounds.length) onFinish((n / rounds.length) * 100)
        else setI(i + 1)
      }} />
    </div>
  )
}

// 12 ───────── Continúa el diálogo ─────────
const CONT: { ctx: string; hy: string; options: string[]; answer: number; level: Level; why: string }[] = [
  { ctx: '—¡Hola, Gayane! ¿Qué tal te va?', hy: 'Բարև, Գայանե։ Ինչպե՞ս են գործերդ։', options: ['¡Muy bien! ¿Y a ti?', 'Me llamo Gayane.', 'Son las tres.', 'Tengo quince años.'], answer: 0, level: 'A1', why: 'Հարցին պատասխանում ենք մեր վիճակով և հարցնում ենք նույնը։' },
  { ctx: '—¿Te viene bien quedar mañana a las cinco?', hy: 'Վաղը ժամը հինգին հանդիպելը քեզ հարմա՞ր է։', options: ['Sí, perfecto. ¿Dónde quedamos?', 'Me gusta el chocolate.', 'Ayer fui al cine.', 'No sé nadar.'], answer: 0, level: 'A2', why: 'Համաձայնում ենք և ճշտում տեղը։' },
  { ctx: '—¿Qué te apetece hacer esta tarde?', hy: 'Ի՞նչ կցանկանայիր անել այս երեկո։', options: ['Me apetece ir al parque.', 'Es la una.', 'Mi madre es profesora.', 'Hace un año.'], answer: 0, level: 'A2', why: '«Apetecer»-ին պատասխանում ենք նույն բայով։' },
  { ctx: '—Perdona, ¿sabes dónde está la estación?', hy: 'Ներողություն, գիտե՞ս, թե որտեղ է կայարանը։', options: ['Sí, sigue todo recto y gira a la izquierda.', 'Sí, tengo dos hermanos.', 'No, no me gusta el tren.', 'Mañana iré.'], answer: 0, level: 'A2', why: 'Ճանապարհը բացատրում ենք հրամայականով։' },
  { ctx: '—¿Me lo puedo probar?', hy: 'Կարո՞ղ եմ սա փորձել։', options: ['Claro, los probadores están al fondo.', 'Son veinte euros.', 'No, gracias.', 'Hace frío.'], answer: 0, level: 'A2', why: 'Վաճառողը ցույց է տալիս հանդերձարանը։' },
  { ctx: '—¡Me ha tocado la lotería!', hy: 'Ես վիճակախաղ եմ շահել։', options: ['¡No me lo puedo creer!', 'Ya he terminado.', 'Me da igual el tiempo.', '¿Dónde tengo que bajarme?'], answer: 0, level: 'A2', why: 'Զարմանք արտահայտելու համար՝ «¡No me lo puedo creer!»։' },
  { ctx: '—¿Puedes ayudarme con la mudanza el sábado?', hy: 'Կարո՞ղ ես օգնել ինձ տեղափոխության հարցում շաբաթ օրը։', options: ['¡Claro! Cuenta conmigo.', 'Me cuesta un poco.', 'Nunca había estado aquí.', 'Me queda grande.'], answer: 0, level: 'A2', why: '«Cuenta conmigo»՝ կարող ես ինձ վրա հույս դնել։' },
  { ctx: '—¿Vamos al cine o a la playa?', hy: 'Գնա՞նք կինո, թե՞ լողափ։', options: ['Me da igual, elige tú.', 'Sí, por favor.', 'Estoy en la cocina.', 'Tengo frío en los pies.'], answer: 0, level: 'A1', why: '«Me da igual»՝ ինձ համար միևնույն է։' },
  { ctx: '—Me voy de viaje a Roma mañana.', hy: 'Վաղը մեկնում եմ Հռոմ։', options: ['¡Que te lo pases bien!', '¡Que aproveche!', '¡Felicidades por tu cumpleaños!', '¡Lo siento mucho!'], answer: 0, level: 'A2', why: 'Մեկին լավ ժամանց ենք մաղթում՝ «¡Que te lo pases bien!»։' },
  { ctx: '—¿Vendrás a mi fiesta el viernes?', hy: 'Ուրբաթ օրը կգա՞ս իմ երեկույթին։', options: ['No lo sé todavía. Ya veremos.', 'Fui ayer.', 'He venido ya.', 'Vengo de Armenia.'], answer: 0, level: 'B1', why: 'Անորոշ պատասխան՝ «Ya veremos»։' },
  { ctx: '—Si pudieras viajar a cualquier sitio, ¿adónde irías?', hy: 'Եթե կարողանայիր ցանկացած տեղ ճանապարհորդել, ո՞ւր կգնայիր։', options: ['Iría a Buenos Aires para aprender tango.', 'Voy a Buenos Aires ayer.', 'Fui a Buenos Aires mañana.', 'Iré a Buenos Aires ayer.'], answer: 0, level: 'B1', why: 'Si + Imperfecto de Subjuntivo → Condicional (iría)։' },
  { ctx: '—Espero que te guste el regalo.', hy: 'Հուսով եմ՝ նվերը քեզ դուր կգա։', options: ['¡Me encanta! Muchas gracias.', 'Espero que sí.', 'Me gustaría un regalo.', 'No me lo he probado.'], answer: 0, level: 'B1', why: 'Շնորհակալություն ենք հայտնում նվերի համար։' },
  { ctx: '—Si hubieras estudiado más, habrías aprobado.', hy: 'Եթե ավելի շատ սովորեիր, կհանձնեիր։', options: ['Tienes razón, la próxima vez estudiaré más.', 'Sí, aprobé ayer.', 'Estudio mañana.', 'Hubiera estudiado.'], answer: 0, level: 'B2', why: 'Համաձայնում ենք և խոստանում ապագայում (Futuro)։' },
  { ctx: '—Llevo toda la mañana buscando mis llaves.', hy: 'Ամբողջ առավոտ բանալիներս եմ փնտրում։', options: ['¿Has mirado en el bolso?', '¿Has bailado en el bolso?', 'Las llaves son rosas.', 'Busco mañana.'], answer: 0, level: 'B2', why: 'Օգնում ենք հարցով Pretérito Perfecto-ում։' },
]
function ContinueGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(upTo(CONT, level).length >= 5 ? upTo(CONT, level) : upTo(CONT, 'A2'), 6).map((c) => { const o = shuffle(c.options.map((t, k) => ({ t, k }))); return { ...c, opts: o.map((x) => x.t), ans: o.findIndex((x) => x.k === c.answer) } }), [level])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [ok, setOk] = useState(0)
  const c = rounds[i]
  useEffect(() => { speak(c.ctx.replace('—', '')) }, [c])
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/{rounds.length}</span><span className="tag">✔ {ok}</span></div>
      <div className="bubble"><div className="avatar-dot" style={{ background: '#b79ce6' }}>💬</div><div className="txt"><Es t={c.ctx} hy={c.hy} /><div className="hy">{c.hy}</div></div></div>
      <Choice options={c.opts} answer={c.ans} picked={picked} onPick={(k) => { setPicked(k); if (k === c.ans) { setOk(ok + 1); speak(c.opts[k]) } }} />
      {picked !== null && (
        <>
          <div className="feedback info">🇦🇲 {c.why}</div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish(((ok) / rounds.length) * 100); else { setI(i + 1); setPicked(null) } }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// 13 ───────── Verdadero o falso ─────────
function TrueFalseGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(upTo(TRUE_FALSE, level), 8), [level])
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<boolean | null>(null)
  const [ok, setOk] = useState(0)
  const t = rounds[i]
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/{rounds.length}</span><span className="tag">✔ {ok}</span></div>
      <div className="feedback info" style={{ fontSize: 19 }}><Es t={t.es} /></div>
      {ans === null ? (
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn ok" style={{ flex: 1 }} onClick={() => { setAns(true); if (t.ok) { setOk(ok + 1); sfx('ok') } else sfx('bad') }}>✔ Verdadero</button>
          <button className="btn bad" style={{ flex: 1 }} onClick={() => { setAns(false); if (!t.ok) { setOk(ok + 1); sfx('ok') } else sfx('bad') }}>✗ Falso</button>
        </div>
      ) : (
        <>
          <div className={'feedback ' + (ans === t.ok ? 'ok' : 'bad')}>{ans === t.ok ? '¡Correcto!' : '¡Incorrecto!'} Es <b>{t.ok ? 'verdadero' : 'falso'}</b>.<div className="hy exp">🇦🇲 {t.hy}</div></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish((ok / rounds.length) * 100); else { setI(i + 1); setAns(null) } }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// 14 ───────── Traduce ─────────
function TranslateGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(byLevel(SENTENCES, level, 1), 5), [level])
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [res, setRes] = useState<null | { ok: boolean; sim: number }>(null)
  const [pts, setPts] = useState(0)
  const s = useGame()
  const t = rounds[i]
  const check = () => {
    if (!v.trim()) return
    const m = matchAnswer(v, [t.es])
    const sim = similarity(v, t.es)
    const ok = m.result !== 'wrong' || sim >= 0.8
    setRes({ ok, sim })
    setPts(pts + (m.result === 'exact' ? 20 : ok ? 15 : Math.round(sim * 10)))
    sfx(ok ? 'ok' : 'bad')
    if (!ok) s.mistake({ ctx: 'Traduce', wrong: v, right: t.es, hy: t.hy })
    speak(t.es)
  }
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/{rounds.length} · {t.grammar}</span><span className="tag">{pts} pts</span></div>
      <div className="feedback info" style={{ fontSize: 18 }}>🇦🇲 {t.hy}</div>
      {!res ? (
        <>
          <SpanishInput value={v} onChange={setV} onSubmit={check} autoFocus />
          <Hint text={`Tiempo verbal: ${t.grammar}. Empieza: «${t.es.split(' ').slice(0, 2).join(' ')}…»`} key={i} />
        </>
      ) : (
        <>
          <div className={'feedback ' + (res.ok ? 'ok' : 'bad')}>{res.ok ? '¡Bien traducido!' : `Coincidencia: ${Math.round(res.sim * 100)}%`}<div>✅ <Es t={t.es} hy={t.hy} /></div></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish(pts); else { setI(i + 1); setV(''); setRes(null) } }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// 15 ───────── Ritmo de baile (memoria de secuencias) ─────────
const MOVES = [
  { es: 'Levanta los brazos', hy: 'Բարձրացրու ձեռքերդ', icon: '🙆‍♀️', color: '#e46b8f' },
  { es: 'Da un paso hacia atrás', hy: 'Մի քայլ հետ գնա', icon: '🔙', color: '#7b61c9' },
  { es: 'Gira a la derecha', hy: 'Պտտվիր աջ', icon: '↪️', color: '#4aa3a2' },
  { es: 'Da palmas', hy: 'Ծափ տուր', icon: '👏', color: '#f39a2b' },
]
function RhythmGame({ level, onFinish }: GameProps) {
  const [seq, setSeq] = useState<number[]>(() => [Math.floor(Math.random() * 4)])
  const [pos, setPos] = useState(0)
  const [showing, setShowing] = useState(true)
  const [lit, setLit] = useState<number | null>(null)
  const [over, setOver] = useState(false)
  const target = [6, 7, 8, 9][levelIdx(level)]
  useEffect(() => {
    setShowing(true)
    let k = 0
    const gap = Math.max(700, 1300 - seq.length * 60)
    const t = setInterval(() => {
      if (k >= seq.length) { clearInterval(t); setLit(null); setShowing(false); return }
      setLit(seq[k]); speak(MOVES[seq[k]].es, 1.1); sfx('pop')
      setTimeout(() => setLit(null), gap * 0.7)
      k++
    }, gap)
    return () => clearInterval(t)
  }, [seq])
  const press = (m: number) => {
    if (showing || over) return
    setLit(m); setTimeout(() => setLit(null), 200)
    if (seq[pos] !== m) { sfx('bad'); setOver(true); return }
    sfx('click')
    if (pos + 1 === seq.length) {
      if (seq.length >= target) { onFinish(100); return }
      setPos(0)
      setTimeout(() => setSeq([...seq, Math.floor(Math.random() * 4)]), 600)
    } else setPos(pos + 1)
  }
  return (
    <div>
      <div className="between"><span className="tag">Secuencia: {seq.length}/{target}</span><span className="tag">{showing ? '👀 Escucha y mira…' : '💃 ¡Tu turno!'}</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
        {MOVES.map((m, k) => (
          <button key={k} onClick={() => press(k)} style={{ border: 'none', borderRadius: 18, padding: 14, background: lit === k ? m.color : '#fcfaff', color: lit === k ? 'white' : '#4a3550', boxShadow: '0 2px 8px rgba(0,0,0,.1)', transition: 'background .1s', fontSize: 15 }}>
            <div style={{ fontSize: 34 }}>{levelIdx(level) <= 1 ? m.icon : '💃'}</div>
            {m.es}
            {level === 'A1' && <div className="hy" style={{ color: 'inherit' }}>{m.hy}</div>}
          </button>
        ))}
      </div>
      {over && (
        <>
          <div className="feedback bad">¡Uy! Te has equivocado. Inténtalo otra vez.<div className="hy">Սխալվեցիր։ Նորից փորձիր։</div></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => onFinish(((seq.length - 1) / target) * 100)}>Ver resultado</button>
        </>
      )}
    </div>
  )
}

// 16 ───────── Concurso de cocina ─────────
function CookingContest({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(RECIPES.filter((r) => r.steps.length >= 3), 3), [])
  const [i, setI] = useState(0)
  const [order, setOrder] = useState<number[]>([])
  const [checked, setChecked] = useState<null | number>(null)
  const [pts, setPts] = useState(0)
  const [time, setTime] = useState([90, 75, 60, 45][levelIdx(level)])
  const r = rounds[i]
  const shuffled = useMemo(() => shuffle(r.steps.map((_, k) => k)), [r])
  useEffect(() => {
    const t = setInterval(() => setTime((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [i])
  useEffect(() => { if (time === 0 && checked === null) check() }) // eslint-disable-line
  const check = () => {
    const correct = order.filter((k, j) => k === j).length
    setChecked(correct)
    const p = Math.round((correct / r.steps.length) * 33)
    setPts(pts + p)
    sfx(correct === r.steps.length ? 'win' : 'bad')
  }
  return (
    <div>
      <div className="between"><span className="tag">{r.emoji} {r.es} ({i + 1}/3)</span><span className="tag">⏱️ {time}s</span><span className="tag">{pts} pts</span></div>
      <div className="hy">Դասավորիր բաղադրատոմսի քայլերը ճիշտ հերթականությամբ</div>
      <ol style={{ paddingLeft: 20 }}>
        {order.map((k, j) => <li key={j} style={{ color: checked !== null ? (k === j ? '#4caf7a' : '#e0566b') : undefined }}><Es t={r.steps[k].es} speakBtn={false} /></li>)}
      </ol>
      {checked === null && (
        <div className="opts">
          {shuffled.filter((k) => !order.includes(k)).map((k) => (
            <button key={k} className="opt" onClick={() => { sfx('click'); setOrder([...order, k]) }}>{r.steps[k].es}<div className="hy">{r.steps[k].hy}</div></button>
          ))}
        </div>
      )}
      {checked === null && order.length === r.steps.length && <button className="btn" onClick={check}>Presentar al jurado 👩‍🍳</button>}
      {checked === null && order.length > 0 && <button className="btn small ghost" style={{ marginLeft: 6 }} onClick={() => setOrder([])}>Deshacer</button>}
      {checked !== null && (
        <>
          <div className={'feedback ' + (checked === r.steps.length ? 'ok' : 'bad')}>Jurado: {checked}/{r.steps.length} pasos correctos.</div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= 3) onFinish(pts + 1); else { setI(i + 1); setOrder([]); setChecked(null); setTime([90, 75, 60, 45][levelIdx(level)]) } }}>Siguiente plato ▶</button>
        </>
      )}
    </div>
  )
}

// 17 ───────── Escape Room ─────────
const NUMS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']
function EscapeGame({ level, onFinish }: GameProps) {
  const code = useMemo(() => [1 + Math.floor(Math.random() * 9), Math.floor(Math.random() * 10), Math.floor(Math.random() * 10)], [])
  const verb = useMemo(() => pick(VERBS.slice(0, 12)), [])
  const tense: Tense = (['presente', 'perfecto', 'indefinido', 'subjuntivo'] as Tense[])[levelIdx(level)]
  const sentence = useMemo(() => pick(byLevel(SENTENCES, level, 1)), [level])
  const [stage, setStage] = useState(0)
  const [v, setV] = useState('')
  const [err, setErr] = useState(0)
  const [fb, setFb] = useState<string | null>(null)
  const locks = [
    { title: '🔒 Candado 1: el acertijo', es: 'Tengo agujas pero no sé coser, tengo números pero no sé leer. ¿Qué soy?', hy: 'Ասեղներ ունեմ, բայց կարել չգիտեմ, թվեր ունեմ, բայց կարդալ չգիտեմ։ Ի՞նչ եմ ես։', answers: ['reloj', 'el reloj', 'un reloj'], hint: 'Mira la pared: hace tic-tac.' },
    { title: '🔢 Candado 2: el código', es: `La nota dice: «${NUMS[code[0]]} – ${NUMS[code[1]]} – ${NUMS[code[2]]}». Escribe el código con números.`, hy: 'Գրությունում թվերը գրված են բառերով։ Գրիր կոդը թվանշաններով։', answers: [code.join(''), code.join(' '), code.join('-')], hint: `${NUMS[code[0]]} = ?` },
    { title: '📜 Candado 3: el verbo mágico', es: `Conjuga el verbo «${verb.inf}» (yo) en ${TENSE_LABEL[tense].es}.`, hy: `Խոնարհիր «${verb.inf}» (${verb.hy}) բայը առաջին դեմքով՝ ${TENSE_LABEL[tense].hy}։`, answers: [conjugate(verb.inf, tense, 0), (tense === 'subjuntivo' ? 'que ' : '') + conjugate(verb.inf, tense, 0)], hint: `Empieza por «${conjugate(verb.inf, tense, 0).slice(0, 2)}…»` },
    { title: '🚪 Puerta final: la frase secreta', es: `Traduce la frase secreta: «${sentence.hy}»`, hy: 'Թարգմանիր գաղտնի նախադասությունը իսպաներեն։', answers: [sentence.es], hint: sentence.es.split(' ').slice(0, 3).join(' ') + '…' },
  ]
  const lock = locks[stage]
  const tryIt = () => {
    const m = matchAnswer(v, lock.answers)
    const ok = m.result !== 'wrong' || (stage === 3 && similarity(v, sentence.es) >= 0.75)
    if (ok) {
      sfx('win')
      setFb(null)
      setV('')
      if (stage + 1 >= locks.length) onFinish(100 - err * 10)
      else setStage(stage + 1)
    } else {
      sfx('bad')
      setErr(err + 1)
      setFb('¡No se abre! Inténtalo otra vez.')
    }
  }
  return (
    <div>
      <div className="feedback info">🗝️ <Es t="Estás encerrada en una habitación antigua de Toledo. Abre los cuatro candados para salir." hy="Դու փակված ես Տոլեդոյի հին սենյակում։ Բացիր չորս կողպեքը՝ դուրս գալու համար։" /></div>
      <div className="row" style={{ margin: '8px 0' }}>{locks.map((l, k) => <span key={k} className="tag" style={{ background: k < stage ? '#eefaf3' : k === stage ? '#f4a9c0' : undefined }}>{k < stage ? '🔓' : '🔒'} {k + 1}</span>)}<span className="tag">Errores: {err}</span></div>
      <h3>{lock.title}</h3>
      <div className="feedback info" style={{ fontSize: 17 }}><Es t={lock.es} /><div className="hy">{lock.hy}</div></div>
      <SpanishInput value={v} onChange={setV} onSubmit={tryIt} autoFocus />
      <Hint text={lock.hint} key={stage} />
      {fb && <div className="feedback bad">{fb}<div className="hy">Չի բացվում։ Նորից փորձիր։</div></div>}
    </div>
  )
}

// 18 ───────── Maratón de gramática ─────────
const TENSES_BY_LEVEL: Record<Level, Tense[]> = {
  A1: ['presente', 'imperativo'],
  A2: ['presente', 'perfecto', 'indefinido', 'futuro'],
  B1: ['perfecto', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'pluscuamperfecto'],
  B2: ['indefinido', 'imperfecto', 'condicional', 'subjuntivo', 'futuroPerfecto', 'pluscuamperfecto'],
}
function MarathonGame({ level, onFinish }: GameProps) {
  const make = () => {
    const tense = pick(TENSES_BY_LEVEL[level])
    const verb = pick(VERBS)
    const p = tense === 'imperativo' ? 1 : Math.floor(Math.random() * 6)
    return { tense, verb, p, answer: conjugate(verb.inf, tense, p) }
  }
  const [q, setQ] = useState(make)
  const [v, setV] = useState('')
  const [time, setTime] = useState(90)
  const [ok, setOk] = useState(0)
  const [total, setTotal] = useState(0)
  const [last, setLast] = useState<{ ok: boolean; txt: string } | null>(null)
  const done = useRef(false)
  const s = useGame()
  useEffect(() => {
    const t = setInterval(() => setTime((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (time === 0 && !done.current) {
      done.current = true
      onFinish(Math.min(100, ok * 8 + (total ? (ok / total) * 20 : 0)))
    }
  })
  const submit = () => {
    if (!v.trim() || time === 0) return
    const m = matchAnswer(v.replace(/^que /, ''), [q.answer])
    const good = m.result === 'exact' || m.result === 'accents'
    setTotal(total + 1)
    if (good) { setOk(ok + 1); sfx('ok') } else { sfx('bad'); s.mistake({ ctx: 'Maratón', wrong: v, right: q.answer, hy: `${q.verb.inf} → ${TENSE_LABEL[q.tense].hy}` }) }
    setLast({ ok: good, txt: `${PERSONS[q.p]} ${q.answer}` })
    setV('')
    setQ(make())
  }
  return (
    <div>
      <div className="between"><span className="tag">⏱️ {time}s</span><span className="tag">✔ {ok}/{total}</span></div>
      <div className="progress" style={{ margin: '6px 0' }}><i style={{ width: `${(time / 90) * 100}%` }} /></div>
      <div className="feedback info" style={{ fontSize: 20, textAlign: 'center' }}>
        <b>{q.tense === 'imperativo' ? '(tú)' : `(${PERSONS[q.p]})`} {q.verb.inf}</b> <span className="hy">({q.verb.hy})</span>
        <div style={{ fontSize: 14 }}>{TENSE_LABEL[q.tense].es} · <span className="hy">{TENSE_LABEL[q.tense].hy} · «{TENSE_LABEL[q.tense].marker}»</span></div>
      </div>
      <SpanishInput value={v} onChange={setV} onSubmit={submit} autoFocus placeholder="Conjuga el verbo…" />
      {last && <div className={'feedback ' + (last.ok ? 'ok' : 'bad')}>{last.ok ? '✔' : '✗'} {last.txt}</div>}
    </div>
  )
}

// 19 ───────── Juego de mesa viajero ─────────
function BoardGame({ level, onFinish }: GameProps) {
  const squares = useMemo(() => {
    const cs = shuffle(CITIES)
    return Array.from({ length: 20 }, (_, k) => (k === 0 ? { name: 'Salida', flag: '🏠' } : k === 19 ? { name: 'Meta', flag: '🏆' } : { name: cs[k % cs.length].name, flag: cs[k % cs.length].flag }))
  }, [])
  const [pos, setPos] = useState(0)
  const [turns, setTurns] = useState(0)
  const [dice, setDice] = useState<number | null>(null)
  const [q, setQ] = useState<null | { q: string; hy: string; options: string[]; answer: number; explain: string }>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const roll = () => {
    const d = 1 + Math.floor(Math.random() * 6)
    setDice(d)
    sfx('pop')
    setTurns(turns + 1)
    const np = Math.min(19, pos + d)
    setPos(np)
    if (np === 19) return setTimeout(() => onFinish(Math.max(30, 100 - Math.max(0, turns + 1 - 5) * 8)), 600)
    const pool = upTo(MCQS, level)
    if (Math.random() < 0.5) {
      const w = pick(upTo(WORDS, level))
      const opts = shuffle([w, ...sample(WORDS.filter((x) => x !== w), 3)])
      setQ({ q: `${squares[np].flag} ${squares[np].name}: ¿Cómo se dice «${w.hy}» en español?`, hy: '', options: opts.map((o) => o.es), answer: opts.indexOf(w), explain: `${w.hy} = ${w.es}` })
    } else {
      const m = pick(pool)
      setQ({ q: `${squares[np].flag} ${squares[np].name}: ${m.q}`, hy: m.hy, options: m.options, answer: m.answer, explain: m.explain })
    }
    setPicked(null)
  }
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4 }}>
        {squares.map((sq, k) => (
          <div key={k} style={{ aspectRatio: '1', borderRadius: 8, background: k === pos ? '#f4a9c0' : k < pos ? '#efe8fb' : '#fcfaff', border: '1.5px solid #efe8fb', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
            {k === pos ? '💃' : sq.flag}
            <span style={{ fontSize: 7 }}>{sq.name}</span>
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <span className="tag">Turnos: {turns}</span>
        {dice && <span className="tag" style={{ fontSize: 18 }}>🎲 {dice}</span>}
        {!q && <button className="btn" onClick={roll}>🎲 Tirar el dado</button>}
      </div>
      {q && (
        <div style={{ marginTop: 8 }}>
          <div className="feedback info"><Es t={q.q} />{q.hy && <div className="hy">{q.hy}</div>}</div>
          <Choice options={q.options} answer={q.answer} picked={picked} onPick={setPicked} />
          {picked !== null && (
            <>
              <div className={'feedback ' + (picked === q.answer ? 'ok' : 'bad')}>{picked === q.answer ? '¡Correcto! Avanzas 1 casilla extra.' : 'Incorrecto: retrocedes 2 casillas.'}<div className="hy">{q.explain}</div></div>
              <button className="btn" style={{ marginTop: 6 }} onClick={() => {
                const np = picked === q.answer ? Math.min(19, pos + 1) : Math.max(0, pos - 2)
                setPos(np)
                setQ(null)
                if (np === 19) onFinish(Math.max(30, 100 - Math.max(0, turns - 5) * 8))
              }}>Continuar ▶</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

// 20 ───────── Quest contrarreloj ─────────
function TimedQuest({ level, onFinish }: GameProps) {
  const make = () => {
    const r = Math.random()
    if (r < 0.35) {
      const t = pick(upTo(TRUE_FALSE, level))
      return { q: `¿Verdadero o falso? ${t.es}`, options: ['Verdadero', 'Falso'], answer: t.ok ? 0 : 1 }
    }
    if (r < 0.7) {
      const w = pick(upTo(WORDS, level))
      const opts = shuffle([w, ...sample(WORDS.filter((x) => x !== w), 3)])
      return { q: `${w.emoji} ¿Qué es?`, options: opts.map((o) => o.es), answer: opts.indexOf(w) }
    }
    const m = pick(upTo(MCQS, level))
    return { q: m.q, options: m.options, answer: m.answer }
  }
  const [q, setQ] = useState(make)
  const [time, setTime] = useState(60)
  const [ok, setOk] = useState(0)
  const [bad, setBad] = useState(0)
  const done = useRef(false)
  useEffect(() => {
    const t = setInterval(() => setTime((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (time === 0 && !done.current) { done.current = true; onFinish(Math.min(100, ok * 7 - bad * 2)) }
  })
  return (
    <div>
      <div className="between"><span className="tag">⏱️ {time}s</span><span className="tag">✔ {ok} · ✗ {bad}</span></div>
      <div className="progress" style={{ margin: '6px 0' }}><i style={{ width: `${(time / 60) * 100}%` }} /></div>
      <div className="feedback info" style={{ fontSize: 18 }}><Es t={q.q} speakBtn={false} /></div>
      <div className="opts">
        {q.options.map((o, k) => (
          <button key={k + o} className="opt" onClick={() => { if (time === 0) return; if (k === q.answer) { setOk(ok + 1); sfx('ok') } else { setBad(bad + 1); sfx('bad') } setQ(make()) }}>{o}</button>
        ))}
      </div>
    </div>
  )
}

export const GAMES_B = {
  frase: { title: '🧱 Construye la frase', hy: 'Կազմիր նախադասություն', rules: 'Ordena las palabras para formar frases correctas.', rulesHy: 'Դասավորիր բառերը՝ ճիշտ նախադասություններ կազմելու համար։', C: BuildGame },
  continuar: { title: '💬 Continúa el diálogo', hy: 'Շարունակիր երկխոսությունը', rules: 'Elige la respuesta más natural, como una nativa.', rulesHy: 'Ընտրիր ամենաբնական պատասխանը, ինչպես կասեր իսպանախոսը։', C: ContinueGame },
  verdadero: { title: '✅ Verdadero o falso', hy: 'Ճիշտ է, թե սխալ', rules: 'Lee la frase y decide si es verdadera o falsa.', rulesHy: 'Կարդա նախադասությունը և որոշիր՝ ճիշտ է, թե սխալ։', C: TrueFalseGame },
  traduce: { title: '🌐 Traduce la frase', hy: 'Թարգմանիր նախադասությունը', rules: 'Traduce del armenio al español.', rulesHy: 'Թարգմանիր հայերենից իսպաներեն։', C: TranslateGame },
  ritmo: { title: '🥁 Ritmo de baile', hy: 'Պարի ռիթմ', rules: 'Escucha la secuencia de movimientos y repítela en el mismo orden.', rulesHy: 'Լսիր շարժումների հաջորդականությունը և կրկնիր նույն հերթականությամբ։', C: RhythmGame },
  cocina: { title: '👩‍🍳 Concurso de cocina', hy: 'Խոհարարական մրցույթ', rules: 'Ordena los pasos de cada receta antes de que acabe el tiempo.', rulesHy: 'Դասավորիր յուրաքանչյուր բաղադրատոմսի քայլերը, մինչև ժամանակը սպառվի։', C: CookingContest },
  escape: { title: '🗝️ Escape Room español', hy: 'Իսպանական Escape Room', rules: 'Resuelve cuatro candados en español para escapar.', rulesHy: 'Լուծիր չորս կողպեք իսպաներենով՝ դուրս գալու համար։', C: EscapeGame },
  maraton: { title: '🏃‍♀️ Maratón de gramática', hy: 'Քերականական մարաթոն', rules: 'Conjuga todos los verbos que puedas en 90 segundos.', rulesHy: 'Խոնարհիր որքան հնարավոր է շատ բայ 90 վայրկյանում։', C: MarathonGame },
  mesa: { title: '🎲 Juego de mesa viajero', hy: 'Ճանապարհորդական սեղանի խաղ', rules: 'Tira el dado, viaja por el mundo y responde preguntas. ¡Llega a la meta!', rulesHy: 'Գցիր զառը, ճանապարհորդիր և պատասխանիր հարցերին։ Հասիր վերջնագծին։', C: BoardGame },
  quest: { title: '⏱️ Quest contrarreloj', hy: 'Արագ քվեստ', rules: 'Responde todas las preguntas que puedas en 60 segundos.', rulesHy: 'Պատասխանիր որքան հնարավոր է շատ հարցի 60 վայրկյանում։', C: TimedQuest },
}

void norm
