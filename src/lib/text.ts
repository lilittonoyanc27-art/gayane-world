export function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,;:"«»()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** lower-case, keep accents, strip punctuation */
export function normKeepAccents(s: string) {
  return s
    .toLowerCase()
    .replace(/[¿?¡!.,;:"«»()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function lev(a: string, b: string) {
  const m = a.length, n = b.length
  if (!m) return n
  if (!n) return m
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[m][n]
}

export type MatchResult = 'exact' | 'accents' | 'close' | 'wrong'

/** Compare an answer with a list of accepted answers */
export function matchAnswer(input: string, accepted: string[]): { result: MatchResult; best: string } {
  const ik = normKeepAccents(input)
  const inn = norm(input)
  let best = accepted[0]
  let bestDist = Infinity
  for (const a of accepted) {
    if (normKeepAccents(a) === ik) return { result: 'exact', best: a }
    if (norm(a) === inn) return { result: 'accents', best: a }
    const d = lev(norm(a), inn)
    if (d < bestDist) {
      bestDist = d
      best = a
    }
  }
  const tol = Math.max(1, Math.floor(norm(best).length / 12))
  if (bestDist <= tol) return { result: 'close', best }
  return { result: 'wrong', best }
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
export const sample = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n)

export function tokenize(sentence: string): string[] {
  return sentence.split(/\s+/).filter(Boolean)
}

export const todayKey = () => new Date().toISOString().slice(0, 10)
