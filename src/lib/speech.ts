let voice: SpeechSynthesisVoice | null = null

function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const vs = window.speechSynthesis.getVoices()
  voice =
    vs.find((v) => v.lang === 'es-ES' && /female|mujer|monica|lucia|elena|paulina|google/i.test(v.name)) ||
    vs.find((v) => v.lang === 'es-ES') ||
    vs.find((v) => v.lang.startsWith('es')) ||
    null
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.onvoiceschanged = pickVoice
}

export function speak(text: string, rate = 0.92) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text.replace(/[«»"]/g, ''))
    u.lang = 'es-ES'
    if (voice) u.voice = voice
    u.rate = rate
    u.pitch = 1.05
    window.speechSynthesis.speak(u)
  } catch {
    /* ignore */
  }
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window
