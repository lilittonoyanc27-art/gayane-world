import { useEffect, useMemo, useState } from 'react'
import { useGame } from '../store'
import { WORDS, MCQS, PASAPALABRA, CITY_CLUES, GRAMMAR_ERRORS, type Word } from '../data/bank'
import { CITIES } from '../data/cities'
import { levelIdx } from '../data/phrases'
import { Es, SpanishInput } from '../ui/common'
import { GameShell, Choice, Hint, upTo, byLevel, type GameProps } from './shared'
import { matchAnswer, norm, shuffle, sample, pick } from '../lib/text'
import { sfx } from '../lib/audio'
import { speak } from '../lib/speech'

const bare = (es: string) => es.replace(/^(el|la|los|las) /, '')

// 1 ───────── Memory ─────────
function MemoryGame({ level, onFinish }: GameProps) {
  const n = [6, 8, 10, 12][levelIdx(level)]
  const cards = useMemo(() => {
    const ws = sample(upTo(WORDS.filter((w) => w.cat !== 'expresiones'), level), n)
    return shuffle(ws.flatMap((w, i) => [{ k: i, face: w.es, w }, { k: i, face: w.emoji, w }]))
  }, [level, n])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [peek, setPeek] = useState(false)
  const s = useGame()
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || matched.includes(cards[i].k)) return
    sfx('click')
    const no = [...open, i]
    setOpen(no)
    if (/[a-z]/i.test(cards[i].face)) speak(cards[i].face)
    if (no.length === 2) {
      setMoves(moves + 1)
      const [a, b] = no
      if (cards[a].k === cards[b].k) {
        sfx('ok')
        const m = [...matched, cards[a].k]
        setMatched(m)
        s.learn(cards[a].w.es, cards[a].w.hy)
        setOpen([])
        if (m.length === n) setTimeout(() => onFinish(100 - Math.max(0, moves + 1 - n) * 5), 600)
      } else setTimeout(() => setOpen([]), 900)
    }
  }
  return (
    <div>
      <div className="row"><span className="tag">Intentos: {moves}</span><span className="tag">Parejas: {matched.length}/{n}</span><button className="btn small ghost" disabled={peek} onClick={() => { setPeek(true); setTimeout(() => setPeek(false), 1200) }}>💡 Mirar 1 s</button></div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n > 8 ? 6 : 4}, 1fr)`, gap: 6, marginTop: 8 }}>
        {cards.map((c, i) => {
          const shown = peek || open.includes(i) || matched.includes(c.k)
          return (
            <button key={i} onClick={() => flip(i)} style={{ aspectRatio: '1', border: 'none', borderRadius: 12, background: matched.includes(c.k) ? '#eefaf3' : shown ? 'white' : 'linear-gradient(135deg,#f4a9c0,#b79ce6)', boxShadow: '0 2px 6px rgba(0,0,0,.1)', fontSize: /[a-z]/i.test(c.face) ? 13 : 30, fontWeight: 600, color: '#4a3550', padding: 4 }}>
              {shown ? c.face : '?'}
              {matched.includes(c.k) && /[a-z]/i.test(c.face) && <div className="hy" style={{ fontSize: 10 }}>{c.w.hy}</div>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// 2 ───────── Pasapalabra ─────────
function PasapalabraGame({ level, onFinish }: GameProps) {
  const set = PASAPALABRA[levelIdx(level) <= 1 ? 'easy' : 'hard']
  const [st, setSt] = useState<('ok' | 'bad' | null)[]>(() => set.map(() => null))
  const [cur, setCur] = useState(0)
  const [v, setV] = useState('')
  const [time, setTime] = useState([240, 200, 170, 150][levelIdx(level)])
  const [last, setLast] = useState<string | null>(null)
  const s = useGame()
  const finish = (arr = st) => onFinish((arr.filter((x) => x === 'ok').length / set.length) * 100)
  useEffect(() => {
    const t = setInterval(() => setTime((x) => (x <= 1 ? 0 : x - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (time === 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time])
  const nextIdx = (from: number, arr: typeof st) => {
    for (let k = 1; k <= set.length; k++) {
      const j = (from + k) % set.length
      if (arr[j] === null) return j
    }
    return -1
  }
  const answer = (skip = false) => {
    const p = set[cur]
    const arr = [...st]
    if (!skip) {
      const ok = norm(v) === norm(p.answer)
      arr[cur] = ok ? 'ok' : 'bad'
      sfx(ok ? 'ok' : 'bad')
      setLast(ok ? `✔ ${p.answer}` : `✗ Era «${p.answer}» (${p.hy})`)
      if (!ok) s.mistake({ ctx: 'Pasapalabra', wrong: v || '—', right: p.answer, hy: p.hy })
      setSt(arr)
    } else setLast('Pasapalabra ⏭')
    setV('')
    const n = nextIdx(cur, arr)
    if (n < 0) finish(arr)
    else setCur(n)
  }
  const p = set[cur]
  return (
    <div>
      <div className="between"><span className="tag">⏱️ {time}s</span><span className="tag">✔ {st.filter((x) => x === 'ok').length}</span></div>
      <div className="rosco">
        {set.map((x, i) => {
          const a = (i / set.length) * Math.PI * 2 - Math.PI / 2
          return <div key={i} className={'l' + (st[i] === 'ok' ? ' ok' : st[i] === 'bad' ? ' bad' : '') + (i === cur ? ' cur' : '')} style={{ left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%` }}>{x.letter}</div>
        })}
        <div style={{ position: 'absolute', inset: '22%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 14 }}>
          <b style={{ fontSize: 22 }}>{p.mode === 'empieza' ? 'Empieza por' : 'Contiene la'} {p.letter}</b>
          <Es t={p.def} />
        </div>
      </div>
      <SpanishInput value={v} onChange={setV} onSubmit={() => answer()} autoFocus />
      <div className="row" style={{ marginTop: 6 }}>
        <button className="btn ghost small" onClick={() => answer(true)}>Pasapalabra ⏭</button>
        <Hint text={`Primeras letras: ${p.answer.slice(0, 2)}…`} hy={`Հայերեն՝ ${p.hy}`} key={cur} />
      </div>
      {last && <div className="feedback info">{last}</div>}
    </div>
  )
}

// 3 ───────── ¿Quién quiere ser millonaria? ─────────
const PRIZES = [100, 200, 500, 1000, 2000, 5000, 10000, 50000, 250000, 1000000]
function MillonarioGame({ level, onFinish }: GameProps) {
  const qs = useMemo(() => {
    const pool = shuffle(upTo(MCQS, level))
    const vocab = sample(upTo(WORDS, level), 6).map((w) => {
      const opts = shuffle([w, ...sample(WORDS.filter((x) => x !== w), 3)])
      return { q: `¿Qué significa «${w.es}»?`, hy: '', options: opts.map((o) => o.hy), answer: opts.indexOf(w), level: w.level, explain: `${w.es} = ${w.hy}` }
    })
    return shuffle([...pool.slice(0, 7), ...vocab]).slice(0, 10).sort((a, b) => levelIdx(a.level) - levelIdx(b.level))
  }, [level])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [hidden, setHidden] = useState<number[]>([])
  const [used, setUsed] = useState({ fifty: false, hint: false })
  const [showHint, setShowHint] = useState(false)
  const q = qs[i]
  const s = useGame()
  return (
    <div>
      <div className="row" style={{ marginBottom: 6 }}>
        {PRIZES.map((p, k) => <span key={k} className="tag" style={{ background: k === i ? '#f4a9c0' : k < i ? '#eefaf3' : undefined, color: k === i ? 'white' : undefined }}>{p.toLocaleString('es')} €</span>)}
      </div>
      <div className="feedback info" style={{ fontSize: 18 }}><Es t={q.q} hy={q.hy || undefined} />{q.hy && <div className="hy">{q.hy}</div>}</div>
      <div className="opts">
        {q.options.map((o, k) => (
          <button key={k} className={'opt' + (picked !== null ? (k === q.answer ? ' right' : k === picked ? ' wrong' : '') : '')} style={{ visibility: hidden.includes(k) ? 'hidden' : 'visible' }} disabled={picked !== null} onClick={() => {
            setPicked(k)
            const ok = k === q.answer
            sfx(ok ? 'ok' : 'bad')
            if (!ok) s.mistake({ ctx: 'Millonaria', wrong: o, right: q.options[q.answer], hy: q.explain })
          }}>{['A', 'B', 'C', 'D'][k]}: {o}</button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn small ghost" disabled={used.fifty || picked !== null} onClick={() => { setUsed({ ...used, fifty: true }); setHidden(shuffle(q.options.map((_, k) => k).filter((k) => k !== q.answer)).slice(0, 2)) }}>50:50</button>
        <button className="btn small ghost" disabled={used.hint || picked !== null} onClick={() => { setUsed({ ...used, hint: true }); setShowHint(true) }}>📞 Llamar a mamá</button>
      </div>
      {showHint && picked === null && <div className="feedback info">📞 Mamá: «Creo que es la {['A', 'B', 'C', 'D'][q.answer]}…»<div className="hy">{q.explain}</div></div>}
      {picked !== null && (
        <>
          <div className={'feedback ' + (picked === q.answer ? 'ok' : 'bad')}>{picked === q.answer ? '¡Respuesta correcta!' : '¡Oh, no!'}<div className="hy exp">🇦🇲 {q.explain}</div></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => {
            if (picked !== q.answer) return onFinish((i / qs.length) * 100)
            if (i + 1 >= qs.length) return onFinish(100)
            setI(i + 1); setPicked(null); setHidden([]); setShowHint(false)
          }}>{picked === q.answer ? 'Siguiente pregunta ▶' : 'Terminar'}</button>
        </>
      )}
    </div>
  )
}

// 4 ───────── Crucigrama ─────────
interface Placed { word: string; clue: string; hy: string; x: number; y: number; dir: 'h' | 'v'; n: number }
function buildCrossword(words: Word[]) {
  const list = words.map((w) => ({ word: norm(bare(w.es)).replace(/ /g, '').toUpperCase(), clue: w.def, hy: w.hy })).filter((w) => w.word.length >= 3 && w.word.length <= 10).sort((a, b) => b.word.length - a.word.length)
  const grid = new Map<string, string>()
  const placed: Placed[] = []
  const key = (x: number, y: number) => `${x},${y}`
  const canPlace = (w: string, x: number, y: number, dir: 'h' | 'v') => {
    const dx = dir === 'h' ? 1 : 0, dy = dir === 'v' ? 1 : 0
    if (grid.has(key(x - dx, y - dy)) || grid.has(key(x + dx * w.length, y + dy * w.length))) return false
    let cross = 0
    for (let i = 0; i < w.length; i++) {
      const cx = x + dx * i, cy = y + dy * i
      const g = grid.get(key(cx, cy))
      if (g) {
        if (g !== w[i]) return false
        cross++
      } else {
        if (grid.has(key(cx + dy, cy + dx)) || grid.has(key(cx - dy, cy - dx))) return false
      }
    }
    return cross > 0
  }
  const put = (w: (typeof list)[0], x: number, y: number, dir: 'h' | 'v') => {
    for (let i = 0; i < w.word.length; i++) grid.set(key(x + (dir === 'h' ? i : 0), y + (dir === 'v' ? i : 0)), w.word[i])
    placed.push({ ...w, x, y, dir, n: 0 })
  }
  if (!list.length) return { placed, w: 0, h: 0 }
  put(list[0], 0, 0, 'h')
  for (const w of list.slice(1)) {
    let done = false
    for (const p of shuffle(placed)) {
      for (let i = 0; i < p.word.length && !done; i++) {
        for (let j = 0; j < w.word.length && !done; j++) {
          if (p.word[i] !== w.word[j]) continue
          const dir = p.dir === 'h' ? 'v' : 'h'
          const x = p.dir === 'h' ? p.x + i : p.x - j
          const y = p.dir === 'h' ? p.y - j : p.y + i
          if (canPlace(w.word, x, y, dir)) {
            put(w, x, y, dir)
            done = true
          }
        }
      }
      if (done) break
    }
  }
  const xs = placed.flatMap((p) => [p.x, p.x + (p.dir === 'h' ? p.word.length - 1 : 0)])
  const ys = placed.flatMap((p) => [p.y, p.y + (p.dir === 'v' ? p.word.length - 1 : 0)])
  const mx = Math.min(...xs), my = Math.min(...ys)
  placed.forEach((p, i) => { p.x -= mx; p.y -= my; p.n = i + 1 })
  return { placed, w: Math.max(...xs) - mx + 1, h: Math.max(...ys) - my + 1 }
}

function CrosswordGame({ level, onFinish }: GameProps) {
  const cw = useMemo(() => {
    let best = buildCrossword(sample(upTo(WORDS, level), 10))
    for (let k = 0; k < 6; k++) {
      const c = buildCrossword(sample(upTo(WORDS, level), 10))
      if (c.placed.length > best.placed.length && c.w <= 13) best = c
    }
    return best
  }, [level])
  const [vals, setVals] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const cells = new Map<string, { ch: string; n?: number }>()
  cw.placed.forEach((p) => {
    for (let i = 0; i < p.word.length; i++) {
      const k = `${p.x + (p.dir === 'h' ? i : 0)},${p.y + (p.dir === 'v' ? i : 0)}`
      const prev = cells.get(k)
      cells.set(k, { ch: p.word[i], n: i === 0 ? p.n : prev?.n })
    }
  })
  const solve = () => {
    setChecked(true)
    let ok = 0
    cells.forEach((c, k) => { if ((vals[k] || '').toUpperCase() === c.ch) ok++ })
    const pct = (ok / cells.size) * 100
    if (pct === 100) setTimeout(() => onFinish(100), 800)
    return pct
  }
  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <div className="cross" style={{ gridTemplateColumns: `repeat(${cw.w}, 34px)` }}>
          {Array.from({ length: cw.h }).flatMap((_, y) =>
            Array.from({ length: cw.w }).map((__, x) => {
              const k = `${x},${y}`
              const c = cells.get(k)
              if (!c) return <div key={k} className="blk" />
              const v = vals[k] || ''
              return (
                <div key={k} style={{ position: 'relative' }}>
                  {c.n && <span style={{ position: 'absolute', fontSize: 9, left: 2, top: 0 }}>{c.n}</span>}
                  <input maxLength={1} value={v} className={checked ? (v.toUpperCase() === c.ch ? 'ok' : 'bad') : ''} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => { setChecked(false); setVals({ ...vals, [k]: e.target.value.toUpperCase() }) }} />
                </div>
              )
            }),
          )}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10, fontSize: 13 }}>
        {(['h', 'v'] as const).map((d) => (
          <div key={d}>
            <b>{d === 'h' ? '➡️ Horizontales' : '⬇️ Verticales'}</b>
            {cw.placed.filter((p) => p.dir === d).map((p) => (
              <div key={p.n} style={{ margin: '4px 0' }}><b>{p.n}.</b> <Es t={p.clue} speakBtn={false} /> <span className="hy">({p.word.length})</span></div>
            ))}
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => { const p = solve(); if (p < 100) sfx('bad') }}>Comprobar</button>
        <Hint text={cw.placed.map((p) => `${p.n}: ${p.hy}`).join(' · ')} hy="Հայերեն թարգմանություններ" />
        <button className="btn ghost small" onClick={() => onFinish(solve())}>Terminar</button>
      </div>
    </div>
  )
}

// 5 ───────── Detective de palabras ─────────
function DetectiveGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(byLevel(WORDS, level, 2), 5), [level])
  const [i, setI] = useState(0)
  const [clues, setClues] = useState(1)
  const [v, setV] = useState('')
  const [pts, setPts] = useState(0)
  const [res, setRes] = useState<null | boolean>(null)
  const w = rounds[i]
  const target = bare(w.es)
  const allClues = [
    `Definición: ${w.def}`,
    `Tiene ${target.length} letras.`,
    `Empieza por «${target[0].toUpperCase()}».`,
    `Emoji: ${w.emoji}`,
    `En armenio: ${w.hy}`,
  ]
  const check = () => {
    const ok = matchAnswer(v, [target, w.es]).result !== 'wrong'
    setRes(ok)
    sfx(ok ? 'ok' : 'bad')
    if (ok) { setPts(pts + (6 - clues) * 4); speak(w.es) }
  }
  return (
    <div>
      <div className="between"><span className="tag">Caso {i + 1}/5</span><span className="tag">🕵️‍♀️ {pts} pts</span></div>
      <h3>🔎 Pistas</h3>
      {allClues.slice(0, clues).map((c, k) => <div key={k} className="list-item"><Es t={c} speakBtn={k === 0} /></div>)}
      {res === null ? (
        <>
          <SpanishInput value={v} onChange={setV} onSubmit={check} autoFocus />
          <button className="btn small ghost" style={{ marginTop: 6 }} disabled={clues >= allClues.length} onClick={() => setClues(clues + 1)}>🔍 Otra pista (−4 pts)</button>
        </>
      ) : (
        <>
          <div className={'feedback ' + (res ? 'ok' : 'bad')}>{res ? '¡Caso resuelto!' : 'Caso no resuelto.'} La palabra era: <b>{w.es}</b> <span className="hy">({w.hy})</span></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish(pts); else { setI(i + 1); setClues(1); setV(''); setRes(null) } }}>Siguiente caso ▶</button>
        </>
      )}
    </div>
  )
}

// 6 ───────── Laberinto ─────────
function makeMaze(n: number) {
  const walls: boolean[][][] = Array.from({ length: n }, () => Array.from({ length: n }, () => [true, true, true, true])) // N E S W
  const seen = Array.from({ length: n }, () => Array(n).fill(false))
  const stack: [number, number][] = [[0, 0]]
  seen[0][0] = true
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]]
  while (stack.length) {
    const [x, y] = stack[stack.length - 1]
    const opts = D.map((d, i) => [x + d[0], y + d[1], i] as const).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen[b][a])
    if (!opts.length) { stack.pop(); continue }
    const [a, b, dir] = pick(opts)
    walls[y][x][dir] = false
    walls[b][a][(dir + 2) % 4] = false
    seen[b][a] = true
    stack.push([a, b])
  }
  return walls
}
const DIRS = [
  { es: 'Sube', hy: 'Բարձրացիր (վեր)', d: [0, -1], i: 0, icon: '⬆️' },
  { es: 'Ve a la derecha', hy: 'Գնա աջ', d: [1, 0], i: 1, icon: '➡️' },
  { es: 'Baja', hy: 'Իջիր (ներքև)', d: [0, 1], i: 2, icon: '⬇️' },
  { es: 'Ve a la izquierda', hy: 'Գնա ձախ', d: [-1, 0], i: 3, icon: '⬅️' },
]
function MazeGame({ level, onFinish }: GameProps) {
  const n = [6, 7, 8, 9][levelIdx(level)]
  const walls = useMemo(() => makeMaze(n), [n])
  const doors = useMemo(() => {
    const qs = shuffle(upTo(MCQS, level)).slice(0, 3)
    return [[Math.floor(n / 2), Math.floor(n / 3)], [Math.floor(n / 3), Math.floor((2 * n) / 3)], [n - 2, n - 2]].map(([x, y], k) => ({ x, y, q: qs[k], open: false }))
  }, [n, level])
  const [pos, setPos] = useState<[number, number]>([0, 0])
  const [ds, setDs] = useState(doors)
  const [q, setQ] = useState<number | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [errors, setErrors] = useState(0)
  const [steps, setSteps] = useState(0)
  const [msg, setMsg] = useState<string | null>(null)
  const move = (k: number) => {
    if (q !== null) return
    const [x, y] = pos
    if (walls[y][x][k]) { sfx('bad'); setMsg('¡Hay una pared!'); return }
    const nx = x + DIRS[k].d[0], ny = y + DIRS[k].d[1]
    const door = ds.findIndex((d) => d.x === nx && d.y === ny && !d.open)
    setSteps(steps + 1)
    setMsg(null)
    if (door >= 0) { setQ(door); setPicked(null); return }
    sfx('click')
    setPos([nx, ny])
    if (nx === n - 1 && ny === n - 1) onFinish(100 - errors * 15 - Math.max(0, steps - n * 3))
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }
      if (m[e.code] !== undefined) { e.preventDefault(); move(m[e.code]) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 340px) 1fr', gap: 12 }}>
      <div className="maze" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {walls.flatMap((row, y) => row.map((w, x) => {
          const door = ds.find((d) => d.x === x && d.y === y)
          const here = pos[0] === x && pos[1] === y
          return (
            <div key={`${x}${y}`} style={{ background: here ? '#f4a9c0' : x === n - 1 && y === n - 1 ? '#ffd66b' : '#fcfaff', borderTop: w[0] ? '3px solid #8f72c9' : '3px solid transparent', borderRight: w[1] ? '3px solid #8f72c9' : '3px solid transparent', borderBottom: w[2] ? '3px solid #8f72c9' : '3px solid transparent', borderLeft: w[3] ? '3px solid #8f72c9' : '3px solid transparent', borderRadius: 0 }}>
              {here ? '💃' : door && !door.open ? '🚪' : x === n - 1 && y === n - 1 ? '🏁' : ''}
            </div>
          )
        }))}
      </div>
      <div>
        <div className="hy">Գտիր ելքը 🏁։ Դռները 🚪 բացվում են ճիշտ պատասխանով։</div>
        {q === null ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
            {DIRS.map((d) => <button key={d.i} className="btn ghost" onClick={() => move(d.i)}>{level === 'A1' ? d.icon + ' ' : ''}{d.es}</button>)}
          </div>
        ) : (
          <div>
            <div className="feedback info">🚪 <Es t={ds[q].q.q} />{ds[q].q.hy && <div className="hy">{ds[q].q.hy}</div>}</div>
            <Choice options={ds[q].q.options} answer={ds[q].q.answer} picked={picked} onPick={(k) => {
              setPicked(k)
              if (k !== ds[q].q.answer) setErrors(errors + 1)
            }} />
            {picked !== null && (
              <>
                <div className="hy exp">🇦🇲 {ds[q].q.explain}</div>
                <button className="btn" style={{ marginTop: 6 }} onClick={() => {
                  if (picked === ds[q].q.answer) {
                    const nd = [...ds]; nd[q] = { ...nd[q], open: true }; setDs(nd); setPos([nd[q].x, nd[q].y])
                  }
                  setQ(null)
                }}>{picked === ds[q].q.answer ? 'Abrir la puerta 🔓' : 'Volver'}</button>
              </>
            )}
          </div>
        )}
        {msg && <div className="feedback bad">{msg}<div className="hy">Պատ կա։</div></div>}
        <div className="row" style={{ marginTop: 8 }}><span className="tag">Pasos: {steps}</span><span className="tag">Errores: {errors}</span></div>
      </div>
    </div>
  )
}

// 7 ───────── Puzzle de monumentos ─────────
function PuzzleGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(CITIES, 3), [])
  const [r, setR] = useState(0)
  const N = levelIdx(level) >= 2 ? 4 : 3
  const [tiles, setTiles] = useState<number[]>(() => shuffle([...Array(N * N).keys()]))
  const [sel, setSel] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const [phase, setPhase] = useState<'puzzle' | 'q'>('puzzle')
  const [picked, setPicked] = useState<number | null>(null)
  const [pts, setPts] = useState(0)
  const c = rounds[r]
  const opts = useMemo(() => shuffle([c, ...sample(CITIES.filter((x) => x !== c), 3)]), [c])
  const solved = tiles.every((t, i) => t === i)
  const tileBg = (t: number) => {
    const x = t % N, y = Math.floor(t / N)
    return { backgroundImage: `linear-gradient(180deg, ${c.sky} 0%, ${c.sky} 55%, ${c.ground} 55%), radial-gradient(circle at 50% 50%, ${c.accent} 0 18%, transparent 19%)`, backgroundSize: `${N * 100}% ${N * 100}%`, backgroundPosition: `${(x / (N - 1)) * 100}% ${(y / (N - 1)) * 100}%` }
  }
  return (
    <div>
      <div className="between"><span className="tag">Monumento {r + 1}/3</span><span className="tag">Movimientos: {moves}</span></div>
      {phase === 'puzzle' ? (
        <>
          <div className="hy">Փոխիր սալիկների տեղերը՝ նկարը հավաքելու համար (հպիր երկու սալիկի)</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 3, width: 'min(320px, 80vw)', margin: '8px auto', position: 'relative' }}>
            {tiles.map((t, i) => (
              <button key={i} onClick={() => {
                if (sel === null) return setSel(i)
                const nt = [...tiles]; [nt[sel], nt[i]] = [nt[i], nt[sel]]; setTiles(nt); setSel(null); setMoves(moves + 1); sfx('click')
                if (nt.every((x, k) => x === k)) { sfx('win'); setTimeout(() => setPhase('q'), 500) }
              }} style={{ aspectRatio: '1', border: sel === i ? '3px solid #e07a9c' : 'none', borderRadius: 6, ...tileBg(t), fontSize: 26, position: 'relative' }}>
                {t === Math.floor((N * N) / 2) ? '🏛️' : t === 0 ? <span style={{ fontSize: 11, fontWeight: 700 }}>{c.flag}</span> : ''}
              </button>
            ))}
          </div>
          {!solved && <button className="btn small ghost" onClick={() => { setTiles([...Array(N * N).keys()]); setPts(pts - 10) }}>💡 Resolver (−10)</button>}
        </>
      ) : (
        <>
          <div className="feedback info"><Es t={c.landmark.desc} hy={c.landmark.hy} /><div className="hy">{c.landmark.hy}</div></div>
          <b>¿En qué ciudad está «{c.landmark.es}»?</b>
          <Choice options={opts.map((o) => `${o.flag} ${o.name}`)} answer={opts.indexOf(c)} picked={picked} onPick={setPicked} />
          {picked !== null && <button className="btn" style={{ marginTop: 8 }} onClick={() => {
            const np = pts + (picked === opts.indexOf(c) ? 33 : 10)
            setPts(np)
            if (r + 1 >= 3) onFinish(np + 1)
            else { setR(r + 1); setTiles(shuffle([...Array(N * N).keys()])); setPhase('puzzle'); setPicked(null) }
          }}>Siguiente ▶</button>}
        </>
      )}
    </div>
  )
}

// 8 ───────── Adivina la ciudad ─────────
function GuessCityGame({ onFinish }: GameProps) {
  const rounds = useMemo(() => sample(CITY_CLUES, 5), [])
  const [i, setI] = useState(0)
  const [n, setN] = useState(1)
  const [picked, setPicked] = useState<number | null>(null)
  const [pts, setPts] = useState(0)
  const c = rounds[i]
  const opts = useMemo(() => shuffle([c.city, ...sample(CITY_CLUES.filter((x) => x !== c).map((x) => x.city), 3)]), [c])
  return (
    <div>
      <div className="between"><span className="tag">Ciudad {i + 1}/5</span><span className="tag">{pts} pts</span></div>
      {c.clues.slice(0, n).map((cl, k) => <div key={k} className="list-item">🔎 <Es t={cl} /></div>)}
      {picked === null && n < 3 && <button className="btn small ghost" onClick={() => setN(n + 1)}>Otra pista</button>}
      <Choice options={opts} answer={opts.indexOf(c.city)} picked={picked} onPick={setPicked} />
      {picked !== null && (
        <>
          <div className={'feedback ' + (opts[picked] === c.city ? 'ok' : 'bad')}>{c.city} — <span className="hy">{c.hy}</span></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => {
            const np = pts + (opts[picked] === c.city ? (4 - n) * 7 : 0)
            setPts(np)
            if (i + 1 >= 5) onFinish(np * (100 / 105))
            else { setI(i + 1); setN(1); setPicked(null) }
          }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// 9 ───────── Adivina la palabra ─────────
function GuessWordGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(byLevel(WORDS, level, 2), 8), [level])
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [res, setRes] = useState<null | boolean>(null)
  const [ok, setOk] = useState(0)
  const w = rounds[i]
  const choices = useMemo(() => shuffle([w, ...sample(WORDS.filter((x) => x !== w), 3)]), [w])
  const easy = levelIdx(level) === 0
  const done = (good: boolean) => { setRes(good); sfx(good ? 'ok' : 'bad'); if (good) { setOk(ok + 1); speak(w.es) } }
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/8</span><span className="tag">✔ {ok}</span></div>
      <div className="feedback info" style={{ fontSize: 18 }}><Es t={w.def} /></div>
      {res === null && (easy ? (
        <div className="opts">{choices.map((c) => <button key={c.es} className="opt" onClick={() => done(c === w)}>{c.es}</button>)}</div>
      ) : (
        <>
          <SpanishInput value={v} onChange={setV} onSubmit={() => done(matchAnswer(v, [w.es, bare(w.es)]).result !== 'wrong')} autoFocus />
          <Hint text={`${w.emoji} · ${bare(w.es)[0].toUpperCase()}…`} hy={w.hy} key={i} />
        </>
      ))}
      {res !== null && (
        <>
          <div className={'feedback ' + (res ? 'ok' : 'bad')}>{w.emoji} <b>{w.es}</b> <span className="hy">— {w.hy}</span></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish((ok / rounds.length) * 100); else { setI(i + 1); setV(''); setRes(null) } }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

// 10 ───────── Corrige el error ─────────
function FixErrorGame({ level, onFinish }: GameProps) {
  const rounds = useMemo(() => sample(byLevel(GRAMMAR_ERRORS, level, 2), 6), [level])
  const [i, setI] = useState(0)
  const [v, setV] = useState(rounds[0].wrong)
  const [res, setRes] = useState<null | boolean>(null)
  const [ok, setOk] = useState(0)
  const s = useGame()
  const e = rounds[i]
  const easy = levelIdx(level) === 0
  const choices = useMemo(() => shuffle([e.right, e.wrong, ...sample(GRAMMAR_ERRORS.filter((x) => x !== e), 1).map((x) => x.right)]), [e])
  const done = (good: boolean, ans: string) => {
    setRes(good)
    sfx(good ? 'ok' : 'bad')
    if (good) setOk(ok + 1)
    else s.mistake({ ctx: 'Corrige el error', wrong: ans, right: e.right, hy: e.hy })
  }
  return (
    <div>
      <div className="between"><span className="tag">{i + 1}/{rounds.length} · {e.topic}</span><span className="tag">✔ {ok}</span></div>
      <div className="feedback bad" style={{ fontSize: 18 }}>❌ {e.wrong}</div>
      <div className="sub">Escribe la frase correcta · <span className="hy">Գրիր ճիշտ նախադասությունը</span></div>
      {res === null && (easy ? (
        <div className="opts">{choices.map((c) => <button key={c} className="opt" onClick={() => done(c === e.right, c)}>{c}</button>)}</div>
      ) : (
        <>
          <SpanishInput value={v} onChange={setV} onSubmit={() => done(matchAnswer(v, [e.right]).result !== 'wrong', v)} autoFocus />
          <Hint text={e.topic} hy={e.hy} key={i} />
        </>
      ))}
      {res !== null && (
        <>
          <div className={'feedback ' + (res ? 'ok' : 'bad')}>✅ <Es t={e.right} /><div className="hy exp">🇦🇲 {e.hy}</div></div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { if (i + 1 >= rounds.length) onFinish((ok / rounds.length) * 100); else { setI(i + 1); setV(rounds[i + 1].wrong); setRes(null) } }}>Siguiente ▶</button>
        </>
      )}
    </div>
  )
}

export const GAMES_A = {
  memoria: { title: '🃏 Memory', hy: 'Գտիր զույգերը', rules: 'Encuentra las parejas: palabra en español + imagen.', rulesHy: 'Գտիր զույգերը՝ իսպաներեն բառ + նկար։', C: MemoryGame },
  pasapalabra: { title: '🔤 Pasapalabra', hy: 'Տառերի շրջան', rules: 'Adivina una palabra por cada letra. Si no la sabes, di «Pasapalabra».', rulesHy: 'Գուշակիր մեկ բառ յուրաքանչյուր տառի համար։ Եթե չգիտես, ասա «Pasapalabra»։', C: PasapalabraGame },
  millonario: { title: '💰 ¿Quién quiere ser millonaria?', hy: 'Ո՞վ է ուզում միլիոնատեր դառնալ', rules: 'Responde 10 preguntas. Tienes dos comodines: 50:50 y llamar a mamá.', rulesHy: 'Պատասխանիր 10 հարցի։ Ունես երկու օգնություն՝ 50:50 և զանգ մայրիկին։', C: MillonarioGame },
  crucigrama: { title: '✏️ Crucigrama español', hy: 'Իսպաներեն խաչբառ', rules: 'Completa el crucigrama con las definiciones (sin tildes).', rulesHy: 'Լրացրու խաչբառը սահմանումներով (առանց շեշտերի)։', C: CrosswordGame },
  detective: { title: '🕵️‍♀️ Detective de palabras', hy: 'Բառերի խուզարկու', rules: 'Descubre la palabra secreta con el menor número de pistas.', rulesHy: 'Բացահայտիր գաղտնի բառը՝ հնարավորինս քիչ հուշումներով։', C: DetectiveGame },
  laberinto: { title: '🌀 Laberinto con pistas', hy: 'Լաբիրինթոս հուշումներով', rules: 'Sigue las instrucciones en español para llegar a la meta. Las puertas se abren con respuestas correctas.', rulesHy: 'Հետևիր իսպաներեն հրահանգներին՝ ելքին հասնելու համար։ Դռները բացվում են ճիշտ պատասխաններով։', C: MazeGame },
  puzzle: { title: '🧩 Puzles de monumentos', hy: 'Հուշարձանների փազլ', rules: 'Ordena el puzle y descubre en qué ciudad está el monumento.', rulesHy: 'Հավաքիր փազլը և պարզիր, թե որ քաղաքում է հուշարձանը։', C: PuzzleGame },
  ciudad: { title: '🌍 Adivina la ciudad', hy: 'Գուշակիր քաղաքը', rules: 'Lee las pistas y adivina la ciudad. ¡Menos pistas, más puntos!', rulesHy: 'Կարդա հուշումները և գուշակիր քաղաքը։ Քիչ հուշում՝ շատ միավոր։', C: GuessCityGame },
  palabra: { title: '💭 Adivina la palabra', hy: 'Գուշակիր բառը նկարագրությամբ', rules: 'Lee la descripción y escribe la palabra.', rulesHy: 'Կարդա նկարագրությունը և գրիր բառը։', C: GuessWordGame },
  corrige: { title: '🩹 Corrige el error', hy: 'Ուղղիր սխալը', rules: 'Cada frase tiene un error gramatical. ¡Corrígelo!', rulesHy: 'Յուրաքանչյուր նախադասության մեջ քերականական սխալ կա։ Ուղղիր այն։', C: FixErrorGame },
}

export { GameShell }
