// Small Spanish conjugator for game exercises.
export type Tense =
  | 'presente'
  | 'perfecto'
  | 'indefinido'
  | 'imperfecto'
  | 'pluscuamperfecto'
  | 'futuro'
  | 'futuroPerfecto'
  | 'condicional'
  | 'subjuntivo'
  | 'imperativo'

export const TENSE_LABEL: Record<Tense, { es: string; hy: string; marker: string }> = {
  presente: { es: 'Presente', hy: 'Ներկա', marker: 'normalmente' },
  perfecto: { es: 'Pretérito Perfecto', hy: 'Վաղակատար ներկա', marker: 'hoy' },
  indefinido: { es: 'Pretérito Indefinido', hy: 'Անցյալ կատարյալ', marker: 'ayer' },
  imperfecto: { es: 'Pretérito Imperfecto', hy: 'Անցյալ անկատար', marker: 'antes, siempre' },
  pluscuamperfecto: { es: 'Pluscuamperfecto', hy: 'Վաղակատար անցյալ', marker: 'ya (antes de otra acción)' },
  futuro: { es: 'Futuro Simple', hy: 'Ապառնի', marker: 'mañana' },
  futuroPerfecto: { es: 'Futuro Perfecto', hy: 'Վաղակատար ապառնի', marker: 'para el viernes' },
  condicional: { es: 'Condicional', hy: 'Ըղձական', marker: 'me gustaría…' },
  subjuntivo: { es: 'Presente de Subjuntivo', hy: 'Ստորադասական', marker: 'espero que…' },
  imperativo: { es: 'Imperativo (tú)', hy: 'Հրամայական', marker: '¡…!' },
}

export const PERSONS = ['yo', 'tú', 'ella', 'nosotras', 'vosotras', 'ellas']

export interface Verb {
  inf: string
  hy: string
}
export const VERBS: Verb[] = [
  { inf: 'hablar', hy: 'խոսել' },
  { inf: 'bailar', hy: 'պարել' },
  { inf: 'cocinar', hy: 'պատրաստել' },
  { inf: 'viajar', hy: 'ճանապարհորդել' },
  { inf: 'estudiar', hy: 'սովորել' },
  { inf: 'comprar', hy: 'գնել' },
  { inf: 'comer', hy: 'ուտել' },
  { inf: 'beber', hy: 'խմել' },
  { inf: 'aprender', hy: 'սովորել' },
  { inf: 'vivir', hy: 'ապրել' },
  { inf: 'escribir', hy: 'գրել' },
  { inf: 'abrir', hy: 'բացել' },
  { inf: 'ser', hy: 'լինել' },
  { inf: 'estar', hy: 'լինել (վիճակ)' },
  { inf: 'tener', hy: 'ունենալ' },
  { inf: 'ir', hy: 'գնալ' },
  { inf: 'hacer', hy: 'անել' },
  { inf: 'poder', hy: 'կարողանալ' },
  { inf: 'querer', hy: 'ուզել' },
  { inf: 'decir', hy: 'ասել' },
  { inf: 'venir', hy: 'գալ' },
  { inf: 'poner', hy: 'դնել' },
  { inf: 'salir', hy: 'դուրս գալ' },
  { inf: 'ver', hy: 'տեսնել' },
  { inf: 'saber', hy: 'իմանալ' },
]

type Six = [string, string, string, string, string, string]
const s = (x: string) => x.split(' ') as Six

const IRR: Record<string, Partial<Record<Tense | 'part' | 'futStem', Six | string>>> = {
  ser: { presente: s('soy eres es somos sois son'), indefinido: s('fui fuiste fue fuimos fuisteis fueron'), imperfecto: s('era eras era éramos erais eran'), subjuntivo: s('sea seas sea seamos seáis sean'), imperativo: 'sé' },
  estar: { presente: s('estoy estás está estamos estáis están'), indefinido: s('estuve estuviste estuvo estuvimos estuvisteis estuvieron'), subjuntivo: s('esté estés esté estemos estéis estén'), imperativo: 'está' },
  tener: { presente: s('tengo tienes tiene tenemos tenéis tienen'), indefinido: s('tuve tuviste tuvo tuvimos tuvisteis tuvieron'), subjuntivo: s('tenga tengas tenga tengamos tengáis tengan'), futStem: 'tendr', imperativo: 'ten' },
  ir: { presente: s('voy vas va vamos vais van'), indefinido: s('fui fuiste fue fuimos fuisteis fueron'), imperfecto: s('iba ibas iba íbamos ibais iban'), subjuntivo: s('vaya vayas vaya vayamos vayáis vayan'), imperativo: 've' },
  hacer: { presente: s('hago haces hace hacemos hacéis hacen'), indefinido: s('hice hiciste hizo hicimos hicisteis hicieron'), subjuntivo: s('haga hagas haga hagamos hagáis hagan'), futStem: 'har', part: 'hecho', imperativo: 'haz' },
  poder: { presente: s('puedo puedes puede podemos podéis pueden'), indefinido: s('pude pudiste pudo pudimos pudisteis pudieron'), subjuntivo: s('pueda puedas pueda podamos podáis puedan'), futStem: 'podr', imperativo: 'puede' },
  querer: { presente: s('quiero quieres quiere queremos queréis quieren'), indefinido: s('quise quisiste quiso quisimos quisisteis quisieron'), subjuntivo: s('quiera quieras quiera queramos queráis quieran'), futStem: 'querr', imperativo: 'quiere' },
  decir: { presente: s('digo dices dice decimos decís dicen'), indefinido: s('dije dijiste dijo dijimos dijisteis dijeron'), subjuntivo: s('diga digas diga digamos digáis digan'), futStem: 'dir', part: 'dicho', imperativo: 'di' },
  venir: { presente: s('vengo vienes viene venimos venís vienen'), indefinido: s('vine viniste vino vinimos vinisteis vinieron'), subjuntivo: s('venga vengas venga vengamos vengáis vengan'), futStem: 'vendr', imperativo: 'ven' },
  poner: { presente: s('pongo pones pone ponemos ponéis ponen'), indefinido: s('puse pusiste puso pusimos pusisteis pusieron'), subjuntivo: s('ponga pongas ponga pongamos pongáis pongan'), futStem: 'pondr', part: 'puesto', imperativo: 'pon' },
  salir: { presente: s('salgo sales sale salimos salís salen'), subjuntivo: s('salga salgas salga salgamos salgáis salgan'), futStem: 'saldr', imperativo: 'sal' },
  ver: { presente: s('veo ves ve vemos veis ven'), indefinido: s('vi viste vio vimos visteis vieron'), imperfecto: s('veía veías veía veíamos veíais veían'), subjuntivo: s('vea veas vea veamos veáis vean'), part: 'visto' },
  saber: { presente: s('sé sabes sabe sabemos sabéis saben'), indefinido: s('supe supiste supo supimos supisteis supieron'), subjuntivo: s('sepa sepas sepa sepamos sepáis sepan'), futStem: 'sabr' },
  escribir: { part: 'escrito' },
  abrir: { part: 'abierto' },
}

const END = {
  presente: { ar: s('o as a amos áis an'), er: s('o es e emos éis en'), ir: s('o es e imos ís en') },
  indefinido: { ar: s('é aste ó amos asteis aron'), er: s('í iste ió imos isteis ieron'), ir: s('í iste ió imos isteis ieron') },
  imperfecto: { ar: s('aba abas aba ábamos abais aban'), er: s('ía ías ía íamos íais ían'), ir: s('ía ías ía íamos íais ían') },
  subjuntivo: { ar: s('e es e emos éis en'), er: s('a as a amos áis an'), ir: s('a as a amos áis an') },
}
const FUT = s('é ás á emos éis án')
const COND = s('ía ías ía íamos íais ían')
const HABER = {
  perfecto: s('he has ha hemos habéis han'),
  pluscuamperfecto: s('había habías había habíamos habíais habían'),
  futuroPerfecto: s('habré habrás habrá habremos habréis habrán'),
}

export function participle(inf: string) {
  const irr = IRR[inf]?.part
  if (typeof irr === 'string') return irr
  return inf.slice(0, -2) + (inf.endsWith('ar') ? 'ado' : 'ido')
}

export function conjugate(inf: string, tense: Tense, p: number): string {
  const irr = IRR[inf] || {}
  const stem = inf.slice(0, -2)
  const type = inf.slice(-2) as 'ar' | 'er' | 'ir'
  if (tense === 'perfecto' || tense === 'pluscuamperfecto' || tense === 'futuroPerfecto') {
    return `${HABER[tense][p]} ${participle(inf)}`
  }
  if (tense === 'futuro' || tense === 'condicional') {
    const fs = (irr.futStem as string) || inf
    return fs + (tense === 'futuro' ? FUT : COND)[p]
  }
  if (tense === 'imperativo') {
    if (typeof irr.imperativo === 'string') return irr.imperativo
    return conjugate(inf, 'presente', 2)
  }
  const override = irr[tense]
  if (Array.isArray(override)) return override[p]
  return stem + END[tense][type][p]
}
