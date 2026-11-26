let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

export function audio() {
  if (!ctx) {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!AC) return null
    ctx = new AC() as AudioContext
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMuted(m: boolean) {
  muted = m
  if (master) master.gain.value = m ? 0 : 0.5
}
export const isMuted = () => muted

function tone(freq: number, t: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, dest?: AudioNode) {
  const c = audio()
  if (!c || !master) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(dest || master)
  o.start(t)
  o.stop(t + dur + 0.05)
}

let noiseBuf: AudioBuffer | null = null
function noise(t: number, dur: number, vol: number, hp = 1000, lp = 12000) {
  const c = audio()
  if (!c || !master) return
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  const f1 = c.createBiquadFilter()
  f1.type = 'highpass'
  f1.frequency.value = hp
  const f2 = c.createBiquadFilter()
  f2.type = 'lowpass'
  f2.frequency.value = lp
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f1).connect(f2).connect(g).connect(master)
  src.start(t)
  src.stop(t + dur + 0.05)
}

function kick(t: number, vol = 0.8) {
  const c = audio()
  if (!c || !master) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.setValueAtTime(140, t)
  o.frequency.exponentialRampToValueAtTime(40, t + 0.15)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.3)
}
const snare = (t: number, v = 0.35) => { noise(t, 0.15, v, 1200); tone(190, t, 0.08, 'triangle', 0.2) }
const hat = (t: number, v = 0.12) => noise(t, 0.04, v, 7000)
const clap = (t: number, v = 0.3) => { noise(t, 0.05, v, 1500, 6000); noise(t + 0.012, 0.09, v * 0.8, 1500, 6000) }
const clave = (t: number) => tone(2500, t, 0.05, 'square', 0.08)
const conga = (t: number, hi = false) => tone(hi ? 330 : 220, t, 0.18, 'sine', 0.35)

export function sfx(kind: 'click' | 'ok' | 'bad' | 'step' | 'win' | 'coin' | 'chop' | 'pop' | 'whoosh') {
  const c = audio()
  if (!c) return
  const t = c.currentTime
  switch (kind) {
    case 'click': tone(880, t, 0.06, 'triangle', 0.15); break
    case 'pop': tone(660, t, 0.08, 'sine', 0.2); tone(990, t + 0.04, 0.08, 'sine', 0.15); break
    case 'ok': tone(660, t, 0.1, 'triangle', 0.2); tone(880, t + 0.08, 0.14, 'triangle', 0.2); break
    case 'bad': tone(220, t, 0.18, 'sawtooth', 0.12); tone(180, t + 0.1, 0.2, 'sawtooth', 0.1); break
    case 'step': [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.15, 'triangle', 0.18)); break
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.1, 0.3, 'triangle', 0.2)); break
    case 'coin': tone(988, t, 0.06, 'square', 0.1); tone(1318, t + 0.06, 0.15, 'square', 0.1); break
    case 'chop': noise(t, 0.05, 0.4, 2000); break
    case 'whoosh': noise(t, 0.4, 0.2, 400, 3000); break
  }
}

// ───────── Music sequencer ─────────
export interface Style {
  id: string
  es: string
  hy: string
  bpm: number
  beatsPerBar: number
  root: number
  chords: number[][] // semitone offsets
  color: string
  emoji: string
}

export const STYLES: Record<string, Style> = {
  salsa: { id: 'salsa', es: 'Salsa', hy: 'Սալսա', bpm: 100, beatsPerBar: 8, root: 57, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]], color: '#f39a2b', emoji: '🎺' },
  bachata: { id: 'bachata', es: 'Bachata', hy: 'Բաչատա', bpm: 92, beatsPerBar: 4, root: 52, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], color: '#e46b8f', emoji: '🎸' },
  flamenco: { id: 'flamenco', es: 'Flamenco', hy: 'Ֆլամենկո', bpm: 112, beatsPerBar: 12, root: 52, chords: [[5, 9, 12], [3, 7, 10], [1, 5, 8], [0, 4, 7]], color: '#d8334a', emoji: '💃' },
  hiphop: { id: 'hiphop', es: 'Hip-hop', hy: 'Հիփ-հոփ', bpm: 90, beatsPerBar: 4, root: 45, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [7, 10, 14, 17]], color: '#7b61c9', emoji: '🎧' },
  contemporaneo: { id: 'contemporaneo', es: 'Danza contemporánea', hy: 'Ժամանակակից պար', bpm: 76, beatsPerBar: 4, root: 50, chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], color: '#4aa3a2', emoji: '🩰' },
  concurso: { id: 'concurso', es: 'Concurso (mix)', hy: 'Մրցույթ (միքս)', bpm: 108, beatsPerBar: 4, root: 55, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], color: '#e6a23c', emoji: '🏆' },
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

class Music {
  style: Style | null = null
  start = 0
  timer: number | null = null
  nextBeat = 0
  beatIdx = 0
  bus: GainNode | null = null

  play(styleId: string) {
    const c = audio()
    if (!c || !master) return
    this.stop()
    this.style = STYLES[styleId] || STYLES.salsa
    this.bus = c.createGain()
    this.bus.gain.value = 0.9
    this.bus.connect(master)
    this.start = c.currentTime + 0.15
    this.nextBeat = this.start
    this.beatIdx = 0
    this.timer = window.setInterval(() => this.schedule(), 25)
  }

  get beat() {
    return this.style ? 60 / this.style.bpm : 0.5
  }

  time() {
    const c = audio()
    return c ? c.currentTime - this.start : 0
  }

  schedule() {
    const c = audio()
    if (!c || !this.style) return
    while (this.nextBeat < c.currentTime + 0.12) {
      this.playBeat(this.beatIdx, this.nextBeat)
      this.nextBeat += this.beat / 2 // eighth notes
      this.beatIdx++
    }
  }

  playBeat(i: number, t: number) {
    const s = this.style!
    const eighth = i % 2
    const beat = Math.floor(i / 2)
    const inBar = beat % s.beatsPerBar
    const bar = Math.floor(beat / s.beatsPerBar)
    const chord = s.chords[bar % s.chords.length]
    const dest = this.bus || undefined
    switch (s.id) {
      case 'salsa': {
        // 3-2 son clave over 8 beats (positions in eighths of 2 bars of 4)
        const pos = i % 16
        if ([0, 3, 6, 10, 12].includes(pos)) clave(t)
        if (pos % 4 === 3 || pos % 4 === 0) conga(t, pos % 8 === 7)
        if (!eighth && inBar % 2 === 0) kick(t, 0.35)
        if (!eighth) hat(t, 0.06)
        if ([3, 7].includes(pos % 8)) tone(mtof(s.root - 12 + chord[0]), t, 0.3, 'triangle', 0.25, dest)
        if (pos % 2 === 1) chord.forEach((n) => tone(mtof(s.root + 12 + n), t, 0.12, 'square', 0.03, dest))
        break
      }
      case 'bachata': {
        if (!eighth) {
          tone(mtof(s.root - 12 + chord[0]), t, 0.4, 'triangle', 0.25, dest)
          if (inBar === 3) { conga(t, true); conga(t + this.beat / 4, false) }
        }
        noise(t, 0.05, 0.05, 6000) // güira
        if (eighth) tone(mtof(s.root + 12 + chord[(i >> 1) % chord.length]), t, 0.2, 'triangle', 0.08, dest)
        break
      }
      case 'flamenco': {
        // bulería-like accents on 12 (0), 3, 6, 8, 10
        if (!eighth) {
          const acc = [0, 3, 6, 8, 10].includes(inBar)
          clap(t, acc ? 0.35 : 0.12)
          if (acc) tone(mtof(s.root - 12 + chord[0]), t, 0.35, 'sawtooth', 0.08, dest)
          if (inBar % 3 === 0) chord.forEach((n, k) => tone(mtof(s.root + n), t + k * 0.02, 0.4, 'triangle', 0.07, dest))
        }
        break
      }
      case 'hiphop': {
        if (!eighth && (inBar === 0)) kick(t, 0.8)
        if (eighth && inBar === 1) kick(t, 0.5)
        if (!eighth && (inBar === 1 || inBar === 3)) snare(t, 0.3)
        hat(t, eighth ? 0.05 : 0.09)
        if (!eighth && inBar === 0) chord.forEach((n) => tone(mtof(s.root + 12 + n), t, this.beat * 3.5, 'sine', 0.05, dest))
        if (!eighth && inBar % 2 === 0) tone(mtof(s.root - 12 + chord[0]), t, 0.3, 'sine', 0.35, dest)
        break
      }
      case 'contemporaneo': {
        if (!eighth && inBar === 0) chord.forEach((n) => tone(mtof(s.root + 12 + n), t, this.beat * 4, 'sine', 0.06, dest))
        tone(mtof(s.root + 24 + chord[i % chord.length]), t, 0.5, 'triangle', 0.05, dest)
        if (!eighth && inBar === 0) kick(t, 0.25)
        break
      }
      default: {
        if (!eighth) kick(t, 0.6)
        if (eighth) hat(t, 0.08)
        if (!eighth && inBar % 2 === 1) clap(t, 0.2)
        if (!eighth) tone(mtof(s.root - 12 + chord[0]), t, 0.25, 'square', 0.08, dest)
        tone(mtof(s.root + 12 + chord[i % chord.length]), t, 0.15, 'triangle', 0.06, dest)
      }
    }
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    if (this.bus) {
      try { this.bus.gain.setTargetAtTime(0, audio()!.currentTime, 0.05) } catch { /* */ }
      const b = this.bus
      setTimeout(() => b.disconnect(), 400)
    }
    this.bus = null
    this.style = null
  }
}

export const music = new Music()
