import { useEffect, useState } from 'react'
import Game3D from './world/Game3D'
import { useGame, ensureDaily } from './store'
import HUD from './ui/HUD'
import Overlays from './ui/Overlays'
import { WordPopup } from './ui/common'
import { StartScreen } from './ui/Menus'
import { DAILY_POOL } from './data/missions'


export default function App() {
  const [playing, setPlaying] = useState(false)
  const started = useGame((s) => s.started)
  useEffect(() => {
    const on = () => setPlaying(true)
    document.addEventListener('gw-start', on)
    return () => document.removeEventListener('gw-start', on)
  }, [])
  useEffect(() => {
    ensureDaily(DAILY_POOL.map((d) => d.id))
  }, [])
  void started
  return (
    <>
      {playing && (
        <>
          <Game3D />
          <HUD />
          <Overlays />
        </>
      )}
      {!playing && <StartScreen />}
      <WordPopup />
    </>
  )
}
