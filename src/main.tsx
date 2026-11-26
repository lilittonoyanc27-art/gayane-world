import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { useGame, runtime } from './store'
import { emit } from './events'

if (import.meta.env.DEV) Object.assign(window as any, { useGame, runtime, emit })

createRoot(document.getElementById('root')!).render(<App />)
