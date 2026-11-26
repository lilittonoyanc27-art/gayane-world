// Rule-based Spanish sentence checker with Armenian explanations.
export interface Note {
  wrong: string
  right: string
  hy: string
}
export interface CheckResult {
  corrected: string
  notes: Note[]
  score: number
  tenseOk: boolean | null
  praise: string
}

type Rule = { re: RegExp; fix: string | ((m: RegExpMatchArray) => string); hy: string }

const RULES: Rule[] = [
  { re: /\b(yo )?soy (\d+|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciséis|dieciseis|diecisiete|dieciocho) años\b/gi, fix: (m) => `${m[1] || ''}tengo ${m[2]} años`, hy: 'Տարիքը արտահայտվում է tener բայով՝ «Tengo quince años»։' },
  { re: /\bestoy (armenia|española|rusa|francesa|argentina|alta|baja|simpática|guapa|morena|rubia)\b/gi, fix: (m) => `soy ${m[1]}`, hy: 'Ազգությունը և մշտական հատկանիշները՝ ser բայով։' },
  { re: /\b(madrid|barcelona|sevilla|valencia|españa|armenia|ereván|mi casa|el museo|la plaza|el parque) es en\b/gi, fix: (m) => `${m[1]} está en`, hy: 'Գտնվելու վայրը՝ estar բայով (está en)։' },
  { re: /\bhacido\b/gi, fix: 'hecho', hy: 'Hacer բայի դերբայը անկանոն է՝ hecho։' },
  { re: /\bescribido\b/gi, fix: 'escrito', hy: 'Escribir → escrito (անկանոն դերբայ)։' },
  { re: /\bvido\b/gi, fix: 'visto', hy: 'Ver → visto (անկանոն դերբայ)։' },
  { re: /\bponido\b/gi, fix: 'puesto', hy: 'Poner → puesto (անկանոն դերբայ)։' },
  { re: /\babrido\b/gi, fix: 'abierto', hy: 'Abrir → abierto (անկանոն դերբայ)։' },
  { re: /\bvolvido\b/gi, fix: 'vuelto', hy: 'Volver → vuelto (անկանոն դերբայ)։' },
  { re: /\brompido\b/gi, fix: 'roto', hy: 'Romper → roto (անկանոն դերբայ)։' },
  { re: /\bdecido\b(?= (que|la|el|a|nada|algo))/gi, fix: 'dicho', hy: 'Decir → dicho (անկանոն դերբայ)։' },
  { re: /\b(he|has|ha|hemos|han) (a|al) /gi, fix: (m) => `${m[1]} ido ${m[2]} `, hy: 'Ir-ի դերբայը ido է՝ «He ido al parque»։' },
  { re: /\bhací\b/gi, fix: 'hice', hy: 'Hacer-ի Indefinido՝ hice։' },
  { re: /\bhaciste\b/gi, fix: 'hiciste', hy: 'Hacer-ի Indefinido՝ hiciste։' },
  { re: /\byo fue\b/gi, fix: 'yo fui', hy: 'Ir/ser-ի առաջին դեմքը՝ fui։' },
  { re: /\bestuví\b|\bestí\b/gi, fix: 'estuve', hy: 'Estar-ի Indefinido՝ estuve։' },
  { re: /\btení\b/gi, fix: 'tuve', hy: 'Tener-ի Indefinido՝ tuve։' },
  { re: /\bteneré\b/gi, fix: 'tendré', hy: 'Tener-ի ապառնին՝ tendré։' },
  { re: /\bhaceré\b/gi, fix: 'haré', hy: 'Hacer-ի ապառնին՝ haré։' },
  { re: /\bhacerás\b/gi, fix: 'harás', hy: 'Hacer-ի ապառնին՝ harás։' },
  { re: /\bpoderé\b/gi, fix: 'podré', hy: 'Poder-ի ապառնին՝ podré։' },
  { re: /\bsaliré\b/gi, fix: 'saldré', hy: 'Salir-ի ապառնին՝ saldré։' },
  { re: /\bdeciré\b/gi, fix: 'diré', hy: 'Decir-ի ապառնին՝ diré։' },
  { re: /\bveniré\b/gi, fix: 'vendré', hy: 'Venir-ի ապառնին՝ vendré։' },
  { re: /\bponeré\b/gi, fix: 'pondré', hy: 'Poner-ի ապառնին՝ pondré։' },
  { re: /\bhacería\b/gi, fix: 'haría', hy: 'Hacer-ի պայմանականը՝ haría։' },
  { re: /\btenería\b/gi, fix: 'tendría', hy: 'Tener-ի պայմանականը՝ tendría։' },
  { re: /\bme gusta (los|las|mis|tus) /gi, fix: (m) => `me gustan ${m[1]} `, hy: 'Երբ դուր է գալիս հոգնակի բան, ասում ենք gustan։' },
  { re: /\byo gusto\b/gi, fix: 'me gusta', hy: 'Gustar-ի հետ՝ «me gusta», ոչ թե «yo gusto»։' },
  { re: /\bgracias para\b/gi, fix: 'gracias por', hy: 'Շնորհակալություն հայտնելիս՝ gracias por։' },
  { re: /\bespero que (vienes|estás|eres|tienes|puedes|vas)\b/gi, fix: (m) => `espero que ${({ vienes: 'vengas', estás: 'estés', eres: 'seas', tienes: 'tengas', puedes: 'puedas', vas: 'vayas' } as any)[m[1].toLowerCase()]}`, hy: 'Espero que-ից հետո օգտագործվում է Subjuntivo։' },
  { re: /\bquiero que (vienes|estás|eres|tienes|vas|haces)\b/gi, fix: (m) => `quiero que ${({ vienes: 'vengas', estás: 'estés', eres: 'seas', tienes: 'tengas', vas: 'vayas', haces: 'hagas' } as any)[m[1].toLowerCase()]}`, hy: 'Quiero que-ից հետո՝ Subjuntivo։' },
  { re: /\bcuando (llegaré|llegarás|iré|irás|tendré|seré|terminaré)\b/gi, fix: (m) => `cuando ${({ llegaré: 'llegue', llegarás: 'llegues', iré: 'vaya', irás: 'vayas', tendré: 'tenga', seré: 'sea', terminaré: 'termine' } as any)[m[1].toLowerCase()]}`, hy: 'Ապագային վերաբերող cuando-ից հետո՝ Subjuntivo։' },
  { re: /\bsi (tendría|sería|podría|estaría|haría|iría)\b/gi, fix: (m) => `si ${({ tendría: 'tuviera', sería: 'fuera', podría: 'pudiera', estaría: 'estuviera', haría: 'hiciera', iría: 'fuera' } as any)[m[1].toLowerCase()]}`, hy: 'Si-ից հետո չենք դնում Condicional․ օգտագործում ենք Imperfecto de Subjuntivo (tuviera, fuera…)։' },
  { re: /\bsi habría\b/gi, fix: 'si hubiera', hy: 'Անիրական անցյալ պայմանում՝ si hubiera + դերբայ, habría + դերբայ։' },
  { re: /\bla problema\b/gi, fix: 'el problema', hy: 'Problema բառը արական սեռի է՝ el problema։' },
  { re: /\buna día\b/gi, fix: 'un día', hy: 'Día-ն արական սեռի է՝ un día։' },
  { re: /\bel mano\b/gi, fix: 'la mano', hy: 'Mano-ն իգական սեռի է՝ la mano։' },
  { re: /\bla gente son\b/gi, fix: 'la gente es', hy: 'Gente-ն եզակի է՝ la gente es։' },
  { re: /\bmuy mucho\b/gi, fix: 'muchísimo', hy: '«Muy mucho» չի ասվում․ ասա «muchísimo»։' },
  { re: /\bmi (amigos|amigas|padres|libros|cosas|clases|vacaciones)\b/gi, fix: (m) => `mis ${m[1]}`, hy: 'Հոգնակի գոյականի հետ՝ mis։' },
  { re: /\ba el\b/gi, fix: 'al', hy: 'A + el միանում են՝ al։' },
  { re: /\bde el\b/gi, fix: 'del', hy: 'De + el միանում են՝ del։' },
  { re: /\byo (levanto|ducho|acuesto|visto|despierto) /gi, fix: (m) => `me ${m[1]} `, hy: 'Անդրադարձ բայերը պահանջում են me դերանունը (me levanto)։' },
  { re: /\bestoy (cansado|contento|aburrido|emocionado|nervioso|enfadado|preocupado|acostumbrado|listo)\b/gi, fix: (m) => `estoy ${m[1].slice(0, -1)}a`, hy: 'Դու աղջիկ ես, ուստի ածականը իգական սեռով՝ -a (cansada, contenta…)։' },
]

export type TenseExpect = 'perfecto' | 'indefinido' | 'futuro' | 'condicional' | 'condicionalCompuesto' | 'imperfecto' | 'presente' | null

const TENSE_RE: Record<Exclude<TenseExpect, null>, RegExp> = {
  perfecto: /\b(he|has|ha|hemos|habéis|han) \w+(ado|ido|cho|to|sto|elto)\b/i,
  indefinido: /\b(fui|fue|fuimos|hice|hizo|tuve|estuve|vi|di|\w+(é|í|ó|aste|iste|amos|imos|aron|ieron))\b/i,
  futuro: /\b(\w+(ré|rás|rá|remos|rán)|voy a|vamos a)\b/i,
  condicional: /\b\w+(ría|rías|ríamos|rían)\b/i,
  condicionalCompuesto: /\b(habría|habrías|hubiera|hubieras)\b/i,
  imperfecto: /\b(\w+(aba|abas|ábamos|aban|ía|ías|íamos|ían)|era|eras|éramos|iba|ibas)\b/i,
  presente: /\b\w+(o|as|a|es|e|amos|emos|imos|an|en)\b/i,
}

export const TENSE_HY: Record<Exclude<TenseExpect, null>, string> = {
  perfecto: 'Օգտագործիր Pretérito Perfecto՝ he/has/ha + դերբայ (he bailado, he ido)։',
  indefinido: 'Օգտագործիր Pretérito Indefinido՝ fui, hice, bailé, comí…',
  futuro: 'Օգտագործիր ապառնի՝ iré, bailaré, haré… կամ «voy a + ինֆինիտիվ»։',
  condicional: 'Օգտագործիր Condicional՝ me gustaría, viajaría…',
  condicionalCompuesto: 'Օգտագործիր «si hubiera…, habría…» կառույցը։',
  imperfecto: 'Օգտագործիր Imperfecto՝ jugaba, vivía, era…',
  presente: 'Օգտագործիր ներկա ժամանակ։',
}

function capFirst(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function checkSpanish(text: string, expect: TenseExpect = null): CheckResult {
  let t = text.trim().replace(/\s+/g, ' ')
  const notes: Note[] = []
  if (!t) return { corrected: '', notes: [], score: 0, tenseOk: null, praise: '' }
  for (const r of RULES) {
    t = t.replace(r.re, (...args) => {
      const m = args.slice(0, -2) as unknown as RegExpMatchArray
      const whole = m[0]
      const fixed = typeof r.fix === 'string' ? r.fix : r.fix(m)
      const out = whole[0] === whole[0].toUpperCase() && whole[0] !== whole[0].toLowerCase() ? capFirst(fixed) : fixed
      if (out.toLowerCase() !== whole.toLowerCase()) notes.push({ wrong: whole, right: out, hy: r.hy })
      return out
    })
  }
  if (/\b(ayer|anoche|el año pasado|la semana pasada)\b/i.test(t) && /\b(he|has|ha|hemos|han) \w+(ado|ido)\b/i.test(t)) {
    notes.push({ wrong: 'ayer + he …', right: 'ayer + Indefinido', hy: 'Ayer / anoche / el año pasado բառերի հետ օգտագործում ենք Pretérito Indefinido (fui, hice, bailé…), ոչ թե Perfecto։' })
  }
  // punctuation for questions / exclamations
  const sentences = t.split(/(?<=[.!?])\s+/)
  t = sentences
    .map((s) => {
      let x = s
      if (/\?$/.test(x) && !x.startsWith('¿')) {
        notes.push({ wrong: x, right: '¿' + x, hy: 'Իսպաներենում հարցը սկսվում է ¿ նշանով։' })
        x = '¿' + x
      }
      if (/!$/.test(x) && !x.startsWith('¡')) {
        notes.push({ wrong: x, right: '¡' + x, hy: 'Բացականչությունը սկսվում է ¡ նշանով։' })
        x = '¡' + x
      }
      const first = x.replace(/^[¿¡]/, '')
      if (first && first[0] !== first[0].toUpperCase()) {
        notes.push({ wrong: first.split(' ')[0], right: capFirst(first.split(' ')[0]), hy: 'Նախադասությունը սկսիր մեծատառով։' })
        x = x.replace(first, capFirst(first))
      }
      return x
    })
    .join(' ')
  if (!/[.!?…]$/.test(t)) t += '.'

  let tenseOk: boolean | null = null
  if (expect) {
    tenseOk = TENSE_RE[expect].test(t)
    if (!tenseOk) notes.push({ wrong: '—', right: '—', hy: TENSE_HY[expect] })
  }
  const words = t.split(' ').length
  if (words < 4) notes.push({ wrong: '', right: '', hy: 'Փորձիր գրել ավելի երկար նախադասություն (առնվազն 4 բառ)։' })
  const score = Math.max(10, 100 - notes.length * 15 + Math.min(20, words))
  const praise = notes.length === 0 ? pickPraise() : notes.length <= 2 ? '¡Casi perfecto! Mira las correcciones.' : 'Buen intento. Lee las explicaciones y vuelve a intentarlo.'
  return { corrected: t, notes, score: Math.min(100, score), tenseOk, praise }
}

function pickPraise() {
  const p = ['¡Perfecto!', '¡Genial, muy bien escrito!', '¡Excelente! Escribes como una nativa.', '¡Muy bien! Sin errores.', '¡Fantástico!']
  return p[Math.floor(Math.random() * p.length)]
}

/** Loose meaning check: does the answer contain enough of the target words? */
export function similarity(a: string, b: string) {
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter((w) => w.length > 2)
  const A = new Set(n(a))
  const B = n(b)
  if (!B.length) return 0
  return B.filter((w) => A.has(w)).length / B.length
}
