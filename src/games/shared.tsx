import { useState, type ReactNode } from 'react'
import { useGame } from '../store'
import { LEVELS, levelIdx, type Level } from '../data/phrases'
import { emit, reward } from '../events'
import { sfx } from '../lib/audio'

export interface GameProps {
  level: Level
  onFinish: (score: number) => void
}

export const byLevel = <T extends { level: Level }>(arr: T[], level: Level, spread = 1) =>
  arr.filter((x) => levelIdx(x.level) <= levelIdx(level) && levelIdx(x.level) >= levelIdx(level) - spread)

export const upTo = <T extends { level: Level }>(arr: T[], level: Level) => arr.filter((x) => levelIdx(x.level) <= levelIdx(level))

/** Wrapper: level selection, restart, results */
export function GameShell({ id, title, hy, rules, rulesHy, children }: { id: string; title: string; hy: string; rules: string; rulesHy: string; children: (p: GameProps) => ReactNode }) {
  const s = useGame()
  const [level, setLevel] = useState<Level>(s.level)
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro')
  const [score, setScore] = useState(0)
  const best = s.gameBest['minigame:' + id] || 0
  if (phase === 'intro')
    return (
      <div>
        <h2>{title}</h2>
        <div className="sub">{hy} · Récord: {best}</div>
        <div className="feedback info">{rules}<div className="hy">{rulesHy}</div></div>
        <h3>Nivel</h3>
        <div className="tabs">{LEVELS.map((l) => <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l}</button>)}</div>
        <button className="btn" onClick={() => { setPhase('play'); setRun(run + 1) }}>¡Jugar! ▶</button>
      </div>
    )
  if (phase === 'end')
    return (
      <div style={{ textAlign: 'center' }}>
        <h2>{score >= 80 ? '🏆 ¡Excelente!' : score >= 50 ? '⭐ ¡Muy bien!' : '💪 ¡Sigue practicando!'}</h2>
        <div style={{ fontSize: 54, fontWeight: 800 }}>{score}<span style={{ fontSize: 20 }}>/100</span></div>
        <div className="hy">{score >= 80 ? 'Գերազանց է' : score >= 50 ? 'Շատ լավ է' : 'Շարունակիր պարապել'} · Récord: {Math.max(best, score)}</div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
          <button className="btn" onClick={() => { setPhase('play'); setRun(run + 1) }}>Jugar otra vez ↺</button>
          <button className="btn ghost" onClick={() => setPhase('intro')}>Cambiar nivel</button>
        </div>
      </div>
    )
  return (
    <div key={run}>
      <div className="between" style={{ marginBottom: 6 }}>
        <b>{title}</b>
        <span className="row"><span className="tag">{level}</span><button className="btn small ghost" onClick={() => setRun(run + 1)}>↺ Reiniciar</button></span>
      </div>
      {children({
        level,
        onFinish: (sc) => {
          const v = Math.max(0, Math.min(100, Math.round(sc)))
          setScore(v)
          setPhase('end')
          sfx(v >= 50 ? 'win' : 'pop')
          reward(10 + Math.round(v / 4), v >= 80 ? 5 : 0)
          emit({ type: 'minigame', id, value: v })
        },
      })}
    </div>
  )
}

export function Choice({ options, answer, onPick, picked }: { options: string[]; answer: number; onPick: (i: number) => void; picked: number | null }) {
  return (
    <div className="opts">
      {options.map((o, i) => (
        <button key={i} className={'opt' + (picked !== null ? (i === answer ? ' right' : i === picked ? ' wrong' : '') : '')} disabled={picked !== null} onClick={() => { sfx(i === answer ? 'ok' : 'bad'); onPick(i) }}>
          {o}
        </button>
      ))}
    </div>
  )
}

export function Hint({ text, hy }: { text: string; hy?: string }) {
  const [show, setShow] = useState(false)
  return show ? (
    <div className="feedback info">💡 {text}{hy && <div className="hy">{hy}</div>}</div>
  ) : (
    <button className="btn small ghost" onClick={() => setShow(true)}>💡 Pista</button>
  )
}
