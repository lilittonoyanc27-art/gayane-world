import { useState } from 'react'
import { useGame } from '../store'
import { Panel } from '../ui/common'
import { GAMES_A } from './GamesA'
import { GAMES_B } from './GamesB'
import { GameShell } from './shared'

export const ALL_GAMES: Record<string, { title: string; hy: string; rules: string; rulesHy: string; C: (p: any) => JSX.Element }> = { ...GAMES_A, ...GAMES_B } as any

export function GamesHub({ initial }: { initial?: string }) {
  const s = useGame()
  const [g, setG] = useState<string | null>(initial || null)
  const game = g ? ALL_GAMES[g] : null
  return (
    <Panel wide onClose={() => (g ? setG(null) : s.open(null))}>
      {!game && (
        <>
          <h2>🎮 Minijuegos</h2>
          <div className="sub">20 juegos para aprender jugando · <span className="hy">20 խաղ՝ խաղալով սովորելու համար</span></div>
          <div className="grid">
            {Object.entries(ALL_GAMES).map(([id, x]) => (
              <button key={id} className="card" onClick={() => setG(id)}>
                <div style={{ fontSize: 30 }}>{x.title.split(' ')[0]}</div>
                <b>{x.title.split(' ').slice(1).join(' ')}</b>
                <div className="hy">{x.hy}</div>
                {s.gameBest['minigame:' + id] ? <span className="tag">🏆 {s.gameBest['minigame:' + id]}</span> : null}
              </button>
            ))}
          </div>
        </>
      )}
      {game && (
        <>
          <button className="btn small ghost" onClick={() => setG(null)} style={{ marginBottom: 6 }}>← Todos los juegos</button>
          <GameShell id={g!} title={game.title} hy={game.hy} rules={game.rules} rulesHy={game.rulesHy}>
            {(p) => <game.C {...p} />}
          </GameShell>
        </>
      )}
    </Panel>
  )
}
