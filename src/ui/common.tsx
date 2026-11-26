import { useEffect, useRef, type ReactNode } from 'react'
import { useGame } from '../store'
import { speak } from '../lib/speech'
import { glossWord } from '../data/glossary'
import { PHRASES } from '../data/phrases'
import { sfx } from '../lib/audio'

/** Find a known translation for a whole Spanish sentence */
export function knownHy(es: string) {
  const p = PHRASES.find((x) => x.es === es)
  return p?.hy
}

/** Clickable Spanish text. Every word opens an Armenian translation popup. */
export function Es({ t, hy, speakBtn = true, style, className }: { t: string; hy?: string; speakBtn?: boolean; style?: React.CSSProperties; className?: string }) {
  const set = useGame((s) => s.set)
  const parts = t.split(/(\s+)/)
  const onWord = (e: React.MouseEvent, w: string) => {
    e.stopPropagation()
    const r = (e.target as HTMLElement).getBoundingClientRect()
    set({ wordPopup: { word: w, sentence: t, hy: hy || knownHy(t), x: r.left + r.width / 2, y: r.bottom } })
    sfx('click')
  }
  return (
    <span className={'es ' + (className || '')} style={style}>
      {parts.map((p, i) =>
        /\s+/.test(p) ? (
          p
        ) : (
          <span key={i} className="w" onClick={(e) => onWord(e, p)}>
            {p}
          </span>
        ),
      )}
      {speakBtn && (
        <button
          className="spk"
          title="Escuchar"
          onClick={(e) => {
            e.stopPropagation()
            speak(t)
          }}
        >
          🔊
        </button>
      )}
    </span>
  )
}

/** Spanish line + Armenian line under it (Armenian hidden until tap if hide) */
export function EsHy({ es, hy, big }: { es: string; hy: string; big?: boolean }) {
  return (
    <div style={{ margin: '4px 0' }}>
      <div style={{ fontSize: big ? 18 : 15 }}>
        <Es t={es} hy={hy} />
      </div>
      <div className="hy">{hy}</div>
    </div>
  )
}

export function WordPopup() {
  const wp = useGame((s) => s.wordPopup)
  const set = useGame((s) => s.set)
  const learn = useGame((s) => s.learn)
  const toast = useGame((s) => s.toast)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!wp) return
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) set({ wordPopup: null })
    }
    const t = setTimeout(() => window.addEventListener('pointerdown', close), 10)
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', close)
    }
  }, [wp, set])
  if (!wp) return null
  const clean = wp.word.replace(/[¿?¡!.,;:"«»()]/g, '')
  const gloss = glossWord(clean)
  const W = Math.min(320, window.innerWidth * 0.9)
  const left = Math.max(8, Math.min(window.innerWidth - W - 8, wp.x - W / 2))
  const top = wp.y + 220 > window.innerHeight ? Math.max(8, wp.y - 240) : wp.y + 8
  return (
    <div className="wpop" ref={ref} style={{ left, top }} onClick={(e) => e.stopPropagation()}>
      <div className="between">
        <span className="word">{clean}</span>
        <button className="spk" onClick={() => speak(clean)}>🔊</button>
      </div>
      <div className="gloss">{gloss ? `🇦🇲 ${gloss}` : <span className="hy">(բառը բառարանում չկա — տես ամբողջ նախադասության թարգմանությունը)</span>}</div>
      {wp.hy && (
        <div className="sent">
          <b>{wp.sentence}</b>
          <div>🇦🇲 {wp.hy}</div>
        </div>
      )}
      <div className="row">
        <button className="btn small" onClick={() => speak(wp.sentence)}>🔊 Frase</button>
        {gloss && (
          <button className="btn small ghost" onClick={() => { learn(clean, gloss); toast(`«${clean}» guardado`, 'Պահպանված է բառարանում', '📚'); set({ wordPopup: null }) }}>
            ➕ Palabra
          </button>
        )}
        {wp.hy && (
          <button className="btn small ghost" onClick={() => { learn(wp.sentence, wp.hy!); toast('Frase guardada en tu diccionario', 'Նախադասությունը պահպանված է', '📚'); set({ wordPopup: null }) }}>
            ➕ Frase
          </button>
        )}
      </div>
    </div>
  )
}

export function Panel({ children, onClose, wide, bottom }: { children: ReactNode; onClose?: () => void; wide?: boolean; bottom?: boolean }) {
  const open = useGame((s) => s.open)
  return (
    <div className={'overlay' + (bottom ? ' bottom' : '')} onPointerDown={(e) => e.stopPropagation()}>
      <div className={'panel' + (wide ? ' wide' : '')}>
        <button className="close" onClick={() => (onClose ? onClose() : open(null))} aria-label="Cerrar">✕</button>
        {children}
      </div>
    </div>
  )
}

const ACC = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡']
export function AccentBar({ onAdd }: { onAdd: (c: string) => void }) {
  return (
    <div className="accents">
      {ACC.map((c) => (
        <button key={c} onClick={() => onAdd(c)} type="button">
          {c}
        </button>
      ))}
    </div>
  )
}

export function SpanishInput({ value, onChange, onSubmit, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; onSubmit?: () => void; placeholder?: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div>
      <div className="input-row">
        <input
          ref={ref}
          value={value}
          autoFocus={autoFocus}
          placeholder={placeholder || 'Escribe en español…'}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter' && onSubmit) onSubmit()
          }}
          autoCapitalize="sentences"
          autoComplete="off"
          spellCheck={false}
        />
        {onSubmit && (
          <button className="btn" onClick={onSubmit}>
            ✔
          </button>
        )}
      </div>
      <AccentBar
        onAdd={(c) => {
          onChange(value + c)
          ref.current?.focus()
        }}
      />
    </div>
  )
}

export const NPC_COLORS: Record<string, string> = {}
export function Dot({ color, label }: { color: string; label: string }) {
  return (
    <div className="avatar-dot" style={{ background: `linear-gradient(135deg, ${color}, #b79ce6)` }}>
      {label[0]}
    </div>
  )
}
