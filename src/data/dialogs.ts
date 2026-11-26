// Non-linear dialog trees. Nodes can offer choices or ask Gayane to WRITE her own answer.
import type { GameEvent } from '../store'

export interface DOption {
  es: string
  hy: string
  next: string | null
  effect?: { xp?: number; euros?: number; event?: GameEvent; mood?: number }
}
export interface DInput {
  hint: string // Armenian hint of what to write
  model: string // model answer
  // keyword groups: if any group fully matches → that next
  routes: { any: string[]; next: string; praise?: string }[]
  fallback: string
}
export interface DNode {
  speaker: string // npc id or 'gayane'
  es: string
  hy: string
  options?: DOption[]
  input?: DInput
  next?: string | null
  event?: GameEvent
}
export interface Dialog {
  id: string
  npc: string
  title: string
  start: string
  nodes: Record<string, DNode>
  practice: { es: string; hy: string }[]
}

export interface NPCInfo {
  id: string
  name: string
  role: string
  roleHy: string
  color: string
  hair: string
  hairStyle: string
  skin: string
  personality: string
}

export const NPCS: Record<string, NPCInfo> = {
  mama: { id: 'mama', name: 'Mamá (Anahit)', role: 'tu madre', roleHy: 'մայրդ', color: '#c9a0dc', hair: '#2a1a14', hairStyle: 'bun', skin: '#f0cdb4', personality: 'cariñosa' },
  papa: { id: 'papa', name: 'Papá (Armen)', role: 'tu padre', roleHy: 'հայրդ', color: '#7d8fb3', hair: '#2a2a2a', hairStyle: 'short', skin: '#e6c0a2', personality: 'bromista' },
  lucia: { id: 'lucia', name: 'Lucía', role: 'amiga bailarina', roleHy: 'պարող ընկերուհի', color: '#f28aa8', hair: '#5a2d1a', hairStyle: 'ponytail', skin: '#f2cfb5', personality: 'enérgica y divertida' },
  sofia: { id: 'sofia', name: 'Sofía', role: 'amiga fashionista', roleHy: 'նորաձևության սիրահար ընկերուհի', color: '#b79ce6', hair: '#d6b06a', hairStyle: 'long', skin: '#f6dcc8', personality: 'creativa' },
  valentina: { id: 'valentina', name: 'Valentina', role: 'amiga argentina', roleHy: 'արգենտինացի ընկերուհի', color: '#7fc4c9', hair: '#1c1412', hairStyle: 'curly', skin: '#d9a888', personality: 'curiosa y lectora' },
  diego: { id: 'diego', name: 'Diego', role: 'compañero de clase', roleHy: 'դասընկեր', color: '#6c9e6a', hair: '#2b1b12', hairStyle: 'short', skin: '#e2b896', personality: 'deportista y tranquilo' },
  elena: { id: 'elena', name: 'Profe Elena', role: 'entrenadora de baile', roleHy: 'պարի մարզչուհի', color: '#d8334a', hair: '#141010', hairStyle: 'bun', skin: '#eac2a4', personality: 'exigente pero cariñosa' },
  cajera: { id: 'cajera', name: 'Carmen (cajera)', role: 'cajera del súper', roleHy: 'սուպերմարկետի գանձապահ', color: '#4caf7a', hair: '#6b3e26', hairStyle: 'bob', skin: '#efc9ad', personality: 'amable' },
  dependienta: { id: 'dependienta', name: 'Marta (dependienta)', role: 'dependienta', roleHy: 'վաճառողուհի', color: '#f0b6c8', hair: '#3b2219', hairStyle: 'long', skin: '#f3d3bd', personality: 'simpática' },
  azafata: { id: 'azafata', name: 'Laura (azafata)', role: 'empleada del aeropuerto', roleHy: 'օդանավակայանի աշխատակցուհի', color: '#3d5a80', hair: '#c99a5b', hairStyle: 'bun', skin: '#f2d2bb', personality: 'profesional' },
  turista: { id: 'turista', name: 'Tom (turista)', role: 'turista perdido', roleHy: 'մոլորված զբոսաշրջիկ', color: '#e6a23c', hair: '#d8b070', hairStyle: 'short', skin: '#f7d9c4', personality: 'despistado' },
  policia: { id: 'policia', name: 'Agente Ruiz', role: 'policía', roleHy: 'ոստիկան', color: '#24346b', hair: '#222', hairStyle: 'short', skin: '#e0b494', personality: 'serio y amable' },
  abuela: { id: 'abuela', name: 'Doña Pilar', role: 'vecina mayor', roleHy: 'տարեց հարևանուհի', color: '#9b7fa8', hair: '#d9d9d9', hairStyle: 'bun', skin: '#efcfb8', personality: 'sabia, cuenta historias' },
  recepcion: { id: 'recepcion', name: 'Recepcionista', role: 'recepcionista del hotel', roleHy: 'հյուրանոցի ադմինիստրատոր', color: '#2f4858', hair: '#3a2a1a', hairStyle: 'short', skin: '#e9c3a6', personality: 'educado' },
  local: { id: 'local', name: 'Local', role: 'vecino de la ciudad', roleHy: 'տեղացի', color: '#c46b5a', hair: '#2a1a12', hairStyle: 'long', skin: '#e7bd9d', personality: 'simpático' },
}

const o = (es: string, hy: string, next: string | null, effect?: DOption['effect']): DOption => ({ es, hy, next, effect })

export const DIALOGS: Dialog[] = [
  // ───────── HOME ─────────
  {
    id: 'mama_ayuda', npc: 'mama', title: 'Ayudar en casa', start: 'a',
    nodes: {
      a: { speaker: 'mama', es: '¡Buenos días, cariño! Hoy tenemos mucho que hacer en casa.', hy: 'Բարի լույս, սիրելիս։ Այսօր տանը շատ գործ ունենք։', options: [
        o('¿En qué puedo ayudarte?', 'Ինչո՞վ կարող եմ օգնել քեզ։', 'b', { xp: 5 }),
        o('Ahora no puedo, mamá.', 'Հիմա չեմ կարող, մամ։', 'c'),
      ] },
      b: { speaker: 'mama', es: '¡Qué bien! ¿Puedes hacer la cama y pasar la aspiradora?', hy: 'Ինչ լավ է։ Կարո՞ղ ես հավաքել անկողինը և փոշեկուլով մաքրել։', options: [
        o('¡Claro! Cuenta conmigo.', 'Իհարկե։ Կարող ես ինձ վրա հույս դնել։', 'd', { xp: 5 }),
        o('Ya he hecho la cama.', 'Ես արդեն հավաքել եմ անկողինը։', 'e'),
      ] },
      c: { speaker: 'mama', es: 'Vaya… Bueno, ¿y si me ayudas solo con una cosa?', hy: 'Վա՜յ… Լավ, իսկ եթե օգնես միայն մի բանով։', options: [
        o('Vale, ¿en qué puedo ayudarte?', 'Լավ, ինչո՞վ կարող եմ օգնել։', 'b'),
      ] },
      d: { speaker: 'mama', es: 'Gracias, hija. Cuando termines, dímelo.', hy: 'Շնորհակալություն, աղջիկս։ Երբ ավարտես, ասա ինձ։', input: {
        hint: 'Գրիր, թե ինչ ես անելու հիմա (օր.՝ «Primero voy a hacer la cama»)։',
        model: 'Primero voy a hacer la cama y luego voy a pasar la aspiradora.',
        routes: [{ any: ['cama', 'aspiradora', 'voy', 'primero'], next: 'f', praise: '¡Muy bien explicado!' }],
        fallback: 'f',
      } },
      e: { speaker: 'mama', es: '¿Ah, sí? Entonces pasa la aspiradora, por favor.', hy: 'Ա՜, այո՞։ Ուրեմն փոշեկուլով մաքրիր, խնդրում եմ։', next: 'f' },
      f: { speaker: 'mama', es: '¡Perfecto! Eres un sol.', hy: 'Կատարյալ է։ Դու արևիկ ես։', next: null },
    },
    practice: [
      { es: '¿En qué puedo ayudarte?', hy: 'Ինչո՞վ կարող եմ օգնել քեզ։' },
      { es: 'Ya he terminado.', hy: 'Ես արդեն ավարտել եմ։' },
    ],
  },
  {
    id: 'mama_revision', npc: 'mama', title: '¿Lo has hecho?', start: 'a',
    nodes: {
      a: { speaker: 'mama', es: 'Gayane, ¿has sacado la basura?', hy: 'Գայանե, աղբը դուրս տարե՞լ ես։', options: [
        o('Sí, ya lo he hecho.', 'Այո, արդեն արել եմ։', 'b', { xp: 5 }),
        o('Todavía no lo he hecho.', 'Դեռ չեմ արել։', 'c'),
        o('¡Ay! Se me ha olvidado hacerlo.', 'Վա՜յ։ Մոռացել եմ անել։', 'd'),
      ] },
      b: { speaker: 'mama', es: '¡Genial! ¿Y has regado las plantas?', hy: 'Հիանալի է։ Իսկ բույսերը ջրե՞լ ես։', input: {
        hint: 'Պատասխանիր Pretérito Perfecto-ով՝ «Sí, las he regado» կամ «No, todavía no las he regado»։',
        model: 'Sí, ya las he regado.',
        routes: [
          { any: ['he regado', 'las he'], next: 'e', praise: '¡Perfecto! Usas muy bien el pretérito perfecto.' },
          { any: ['no', 'todavía'], next: 'f' },
        ],
        fallback: 'f',
      } },
      c: { speaker: 'mama', es: 'Vale, pero hazlo antes de la cena, ¿eh?', hy: 'Լավ, բայց արա ընթրիքից առաջ, լա՞վ։', next: 'g' },
      d: { speaker: 'mama', es: 'No pasa nada. Todos olvidamos cosas. ¿Lo haces ahora?', hy: 'Ոչինչ։ Բոլորս էլ մոռանում ենք։ Հիմա կանե՞ս։', next: 'g' },
      e: { speaker: 'mama', es: '¡Qué responsable eres! Toma, cinco euros para tus cosas.', hy: 'Ինչ պատասխանատու ես։ Վերցրու, հինգ եվրո քո գործերի համար։', event: { type: 'talk', id: 'responsable' }, next: null },
      f: { speaker: 'mama', es: 'Riégalas luego, por favor. Las plantas tienen sed.', hy: 'Հետո ջրիր, խնդրում եմ։ Բույսերը ծարավ են։', next: null },
      g: { speaker: 'gayane', es: 'Sí, mamá, ahora mismo.', hy: 'Այո, մամ, հենց հիմա։', next: null },
    },
    practice: [
      { es: 'Todavía no lo he hecho.', hy: 'Ես դեռ դա չեմ արել։' },
      { es: 'Se me ha olvidado hacerlo.', hy: 'Ես մոռացել եմ դա անել։' },
    ],
  },
  {
    id: 'papa_charla', npc: 'papa', title: 'Charla con papá', start: 'a',
    nodes: {
      a: { speaker: 'papa', es: '¡Hola, campeona! ¿Qué tal el día?', hy: 'Բարև, չեմպիոն։ Ինչպե՞ս անցավ օրը։', input: {
        hint: 'Պատմիր, թե ինչ ես արել այսօր (Pretérito Perfecto)։ Օր.՝ «Hoy he bailado y he ido al súper».',
        model: 'Hoy he ido al centro deportivo y he bailado salsa.',
        routes: [
          { any: ['he ', 'hemos'], next: 'b', praise: '¡Qué día más completo!' },
          { any: ['bien', 'genial', 'mal', 'cansada'], next: 'c' },
        ],
        fallback: 'c',
      } },
      b: { speaker: 'papa', es: '¡Vaya! Has hecho muchas cosas. ¿Y qué vas a hacer mañana?', hy: 'Վա՜յ։ Շատ բան ես արել։ Իսկ ի՞նչ ես անելու վաղը։', options: [
        o('Mañana iré a la playa con Lucía.', 'Վաղը Լուսիայի հետ կգնամ լողափ։', 'd', { xp: 8 }),
        o('Mañana voy a estudiar español.', 'Վաղը իսպաներեն եմ սովորելու։', 'd', { xp: 8 }),
        o('Ya veremos.', 'Կտեսնենք։', 'e'),
      ] },
      c: { speaker: 'papa', es: 'Ya veo. Cuéntame algo más: ¿qué has hecho?', hy: 'Հասկանում եմ։ Ավելին պատմիր․ ի՞նչ ես արել։', options: [
        o('He ayudado a mamá en casa.', 'Մայրիկին օգնել եմ տանը։', 'b'),
        o('He quedado con mis amigas.', 'Ընկերուհիներիս հետ հանդիպել եմ։', 'b'),
      ] },
      d: { speaker: 'papa', es: '¡Qué buen plan! Estoy orgulloso de ti.', hy: 'Ինչ լավ ծրագիր է։ Հպարտ եմ քեզնով։', next: null },
      e: { speaker: 'papa', es: 'Ja, ja, ¡muy misteriosa! Vale, ya veremos.', hy: 'Հա-հա, շատ խորհրդավոր ես։ Լավ, կտեսնենք։', next: null },
    },
    practice: [
      { es: 'Hoy he ayudado a mamá en casa.', hy: 'Այսօր մայրիկին օգնել եմ տանը։' },
      { es: 'Ya veremos.', hy: 'Կտեսնենք։' },
    ],
  },
  // ───────── FRIENDS ─────────
  {
    id: 'lucia_plan', npc: 'lucia', title: 'Planes con Lucía', start: 'a',
    nodes: {
      a: { speaker: 'lucia', es: '¡Gayane! ¡Cuánto tiempo sin verte! ¿Qué tal te va?', hy: 'Գայանե՜։ Ինչքա՜ն ժամանակ է՝ քեզ չեմ տեսել։ Ինչպե՞ս են գործերդ։', options: [
        o('¡Muy bien! ¿Y a ti?', 'Շատ լավ։ Իսկ քո՞նը։', 'b', { mood: 1 }),
        o('Un poco cansada, la verdad.', 'Ճիշտն ասած՝ մի քիչ հոգնած եմ։', 'c'),
      ] },
      b: { speaker: 'lucia', es: '¡Genial! Oye, ¿qué te apetece hacer este fin de semana?', hy: 'Հիանալի է։ Լսիր, ի՞նչ կցանկանայիր անել այս շաբաթավերջին։', options: [
        o('¿Vamos al cine?', 'Գնա՞նք կինո։', 'd'),
        o('Me apetece bailar salsa.', 'Սալսա պարել եմ ուզում։', 'e', { mood: 1 }),
        o('Me da igual, ¿qué propones tú?', 'Ինձ համար միևնույն է, դու ի՞նչ ես առաջարկում։', 'f'),
      ] },
      c: { speaker: 'lucia', es: '¡Ay, pobre! Pues un batido de fresa te va a animar. ¿Qué te apetece hacer?', hy: 'Վա՜յ, խեղճս։ Ելակի կոկտեյլը քեզ կուրախացնի։ Ի՞նչ կցանկանայիր անել։', next: 'b' },
      d: { speaker: 'lucia', es: 'Vale, hay una peli nueva de aventuras. ¿Te viene bien mañana?', hy: 'Լավ, արկածային նոր ֆիլմ կա։ Վաղը քեզ հարմա՞ր է։', options: [
        o('¡Sí, perfecto! ¿A qué hora quedamos?', 'Այո, կատարյալ է։ Ժամը քանիսի՞ն հանդիպենք։', 'g'),
        o('Mañana no puedo, ¿y el domingo?', 'Վաղը չեմ կարող, իսկ կիրակի՞։', 'g'),
      ] },
      e: { speaker: 'lucia', es: '¡Qué buena idea! Hay una clase de salsa en el centro deportivo.', hy: 'Ի՜նչ լավ գաղափար է։ Մարզական կենտրոնում սալսայի դաս կա։', next: 'g' },
      f: { speaker: 'lucia', es: 'Pues… ¡vamos a la plaza a tomar un helado!', hy: 'Ուրեմն… գնանք հրապարակ՝ պաղպաղակ ուտելու։', next: 'g' },
      g: { speaker: 'lucia', es: 'Escríbeme tú: ¿a qué hora y dónde quedamos?', hy: 'Դու գրիր ինձ՝ ժամը քանիսին և որտեղ հանդիպենք։', input: {
        hint: 'Գրիր ժամը և տեղը։ Օր.՝ «Quedamos a las cinco en la plaza».',
        model: 'Quedamos a las cinco en la plaza.',
        routes: [{ any: ['a las', 'quedamos', 'en la', 'en el'], next: 'h', praise: '¡Perfecto, apuntado!' }],
        fallback: 'h',
      } },
      h: { speaker: 'lucia', es: '¡Hecho! ¡Que te lo pases bien hasta entonces!', hy: 'Պայմանավորվեցինք։ Լավ ժամանակ անցկացնես մինչ այդ։', next: null },
    },
    practice: [
      { es: '¡Cuánto tiempo sin verte!', hy: 'Ինչքա՜ն ժամանակ է՝ քեզ չեմ տեսել։' },
      { es: '¿Qué te apetece hacer?', hy: 'Ի՞նչ կցանկանայիր անել։' },
      { es: '¿Te viene bien mañana?', hy: 'Վաղը քեզ հարմա՞ր է։' },
    ],
  },
  {
    id: 'sofia_moda', npc: 'sofia', title: 'Sofía y la moda', start: 'a',
    nodes: {
      a: { speaker: 'sofia', es: '¡Hola, guapa! ¿Qué te parece mi vestido nuevo?', hy: 'Բարև, գեղեցկուհի։ Ի՞նչ կարծիքի ես իմ նոր զգեստի մասին։', options: [
        o('¡Te queda genial!', 'Քեզ հիանալի է սազում։', 'b', { mood: 1 }),
        o('Es bonito, pero prefiero el lila.', 'Գեղեցիկ է, բայց ես յասամանագույնն եմ նախընտրում։', 'c'),
      ] },
      b: { speaker: 'sofia', es: '¡Gracias! Oye, el sábado es el cumpleaños de Valentina. ¿Le preparamos una sorpresa?', hy: 'Շնորհակալություն։ Լսիր, շաբաթ օրը Վալենտինայի ծննդյան օրն է։ Անակնկալ պատրաստե՞նք։', options: [
        o('¡Cuenta conmigo!', 'Կարող ես ինձ վրա հույս դնել։', 'd', { mood: 1 }),
        o('¡No me lo puedo creer! ¿Ya es su cumpleaños?', 'Չեմ կարող հավատալ։ Արդեն իր ծննդյա՞ն օրն է։', 'd'),
      ] },
      c: { speaker: 'sofia', es: 'Ja, ja, tú siempre con el lila. Oye, ¡tengo una noticia!', hy: 'Հա-հա, դու միշտ յասամանագույնով ես։ Լսիր, նորություն ունեմ։', next: 'b' },
      d: { speaker: 'sofia', es: '¿Qué le regalamos? Escribe una idea.', hy: 'Ի՞նչ նվիրենք։ Գրիր մի գաղափար։', input: {
        hint: 'Գրիր նվերի գաղափար։ Օր.՝ «Podemos regalarle un libro».',
        model: 'Podemos regalarle un libro y unos pendientes.',
        routes: [{ any: ['regal', 'libro', 'pendientes', 'tarta', 'flores', 'podemos'], next: 'e', praise: '¡Qué buena idea!' }],
        fallback: 'e',
      } },
      e: { speaker: 'sofia', es: '¡Me encanta! Yo compro los globos. ¡Va a ser genial!', hy: 'Շատ դուր եկավ։ Ես կգնեմ փուչիկները։ Հիանալի է լինելու։', next: null },
    },
    practice: [
      { es: '¿Qué te parece este vestido?', hy: 'Ի՞նչ կարծիքի ես այս զգեստի մասին։' },
      { es: 'Cuenta conmigo.', hy: 'Կարող ես ինձ վրա հույս դնել։' },
    ],
  },
  {
    id: 'valentina_libros', npc: 'valentina', title: 'Valentina, la argentina', start: 'a',
    nodes: {
      a: { speaker: 'valentina', es: '¡Hola, che! ¿Cómo andás? Estoy leyendo un libro buenísimo.', hy: 'Բարև։ Ո՞նց ես։ Մի շատ լավ գիրք եմ կարդում։', options: [
        o('¿De qué trata?', 'Ինչի՞ մասին է։', 'b'),
        o('¿Qué significa «che»?', '«Che» ի՞նչ է նշանակում։', 'c'),
      ] },
      b: { speaker: 'valentina', es: 'De una chica que viaja sola por América del Sur. ¿Te gustaría viajar sola?', hy: 'Մի աղջկա մասին, ով մենակ ճանապարհորդում է Հարավային Ամերիկայով։ Կցանկանայի՞ր մենակ ճանապարհորդել։', input: {
        hint: 'Պատասխանիր Condicional-ով՝ «Me gustaría…» կամ «No me gustaría…»։',
        model: 'Me gustaría viajar a Buenos Aires con mis amigas.',
        routes: [{ any: ['gustaría', 'viajaría', 'iría'], next: 'd', praise: '¡Usás muy bien el condicional!' }],
        fallback: 'e',
      } },
      c: { speaker: 'valentina', es: 'Es una palabra para llamar a un amigo, como «oye». ¡Muy argentina!', hy: 'Ընկերոջը դիմելու բառ է, ինչպես «oye»-ն։ Շատ արգենտինական է։', next: 'b' },
      d: { speaker: 'valentina', es: '¡Qué lindo! Si algún día vas a Buenos Aires, te enseño a bailar tango.', hy: 'Ինչ լավ է։ Եթե մի օր Բուենոս Այրես գնաս, քեզ տանգո պարել կսովորեցնեմ։', next: null },
      e: { speaker: 'valentina', es: 'Mirá, se dice «Me gustaría viajar…». ¡Probá otra vez la próxima!', hy: 'Նայիր, ասվում է «Me gustaría viajar…»։ Հաջորդ անգամ նորից փորձիր։', next: 'd' },
    },
    practice: [
      { es: 'Me gustaría conocer la ciudad.', hy: 'Կցանկանայի ծանոթանալ քաղաքին։' },
    ],
  },
  {
    id: 'diego_deporte', npc: 'diego', title: 'Diego y el tenis', start: 'a',
    nodes: {
      a: { speaker: 'diego', es: 'Hola, Gayane. ¿Juegas al tenis? Necesito pareja para el torneo.', hy: 'Բարև, Գայանե։ Թենիս խաղո՞ւմ ես։ Զույգ է պետք մրցաշարի համար։', options: [
        o('Sí, estoy acostumbrada a entrenar.', 'Այո, սովոր եմ մարզվել։', 'b', { mood: 1 }),
        o('Me cuesta un poco, pero lo intento.', 'Մի քիչ դժվար է ինձ համար, բայց կփորձեմ։', 'c'),
      ] },
      b: { speaker: 'diego', es: '¡Genial! ¿Cuándo puedes entrenar?', hy: 'Հիանալի է։ Ե՞րբ կարող ես մարզվել։', input: {
        hint: 'Գրիր օրը և ժամը։ Օր.՝ «Puedo entrenar el martes por la tarde».',
        model: 'Puedo entrenar el martes por la tarde.',
        routes: [{ any: ['lunes', 'martes', 'miércoles', 'miercoles', 'jueves', 'viernes', 'sábado', 'sabado', 'domingo', 'mañana', 'tarde'], next: 'd', praise: '¡Apuntado!' }],
        fallback: 'd',
      } },
      c: { speaker: 'diego', es: 'Tranquila, cada vez lo harás mejor. ¡Inténtalo!', hy: 'Հանգիստ, ամեն անգամ ավելի լավ կանես։ Փորձիր։', next: 'b' },
      d: { speaker: 'diego', es: '¡Trato hecho! Nos vemos en la pista del centro deportivo.', hy: 'Պայմանավորվեցինք։ Կհանդիպենք մարզական կենտրոնի կորտում։', next: null },
    },
    practice: [
      { es: 'Estoy acostumbrada a entrenar.', hy: 'Ես սովոր եմ մարզվել։' },
      { es: 'Me cuesta un poco.', hy: 'Ինձ համար մի փոքր դժվար է։' },
    ],
  },
  {
    id: 'abuela_historia', npc: 'abuela', title: 'Historias de Doña Pilar', start: 'a',
    nodes: {
      a: { speaker: 'abuela', es: 'Hija, cuando yo era joven, no había móviles. Escribíamos cartas.', hy: 'Աղջիկս, երբ ես երիտասարդ էի, բջջային հեռախոսներ չկային։ Նամակներ էինք գրում։', options: [
        o('¿Y cómo quedabais con los amigos?', 'Իսկ ինչպե՞ս էիք պայմանավորվում ընկերների հետ։', 'b'),
        o('¿De verdad? ¡No me lo puedo creer!', 'Իրո՞ք։ Չեմ կարող հավատալ։', 'b'),
      ] },
      b: { speaker: 'abuela', es: 'Quedábamos siempre en la fuente de la plaza a las seis. Y tú, ¿qué hacías cuando eras pequeña?', hy: 'Միշտ հանդիպում էինք հրապարակի շատրվանի մոտ՝ ժամը վեցին։ Իսկ դու ի՞նչ էիր անում, երբ փոքր էիր։', input: {
        hint: 'Պատասխանիր Imperfecto-ով՝ «Cuando era pequeña, jugaba / iba / vivía…»։',
        model: 'Cuando era pequeña, jugaba con mi gata y bailaba mucho.',
        routes: [{ any: ['aba', 'ía', 'era', 'iba'], next: 'c', praise: '¡Qué bonito recuerdo!' }],
        fallback: 'd',
      } },
      c: { speaker: 'abuela', es: 'Ay, qué tiempos. Toma, una galleta. ¡La vida pasa rápido, disfrútala!', hy: 'Ա՜խ, ինչ ժամանակներ էին։ Վերցրու, մի թխվածքաբլիթ։ Կյանքն արագ է անցնում, վայելիր այն։', next: null },
      d: { speaker: 'abuela', es: 'Se dice «cuando era pequeña, jugaba…». ¡Así se cuentan los recuerdos!', hy: 'Ասվում է՝ «cuando era pequeña, jugaba…»։ Այսպես են պատմում հիշողությունները։', next: 'c' },
    },
    practice: [{ es: 'Cuando era pequeña, jugaba en el parque.', hy: 'Երբ փոքր էի, խաղում էի այգում։' }],
  },
  // ───────── SPORT ─────────
  {
    id: 'elena_clase', npc: 'elena', title: 'La profe de baile', start: 'a',
    nodes: {
      a: { speaker: 'elena', es: '¡Hola, Gayane! Bienvenida al estudio. ¿Qué quieres aprender hoy?', hy: 'Բարև, Գայանե։ Բարի գալուստ ստուդիա։ Ի՞նչ ես ուզում սովորել այսօր։', options: [
        o('¿Cuándo empieza el entrenamiento?', 'Ե՞րբ է սկսվում մարզումը։', 'b'),
        o('Quiero aprender flamenco.', 'Ուզում եմ ֆլամենկո սովորել։', 'c'),
      ] },
      b: { speaker: 'elena', es: 'Empieza en cinco minutos. Ponte las zapatillas.', hy: 'Սկսվում է հինգ րոպեից։ Հագիր սպորտային կոշիկներդ։', next: 'c' },
      c: { speaker: 'elena', es: 'Escucha bien: «levanta los brazos», «da un paso hacia atrás», «sigue el ritmo». ¿Lo tienes?', hy: 'Լավ լսիր՝ «բարձրացրու ձեռքերդ», «մի քայլ հետ գնա», «հետևիր ռիթմին»։ Հասկացա՞ր։', options: [
        o('Sí, ¡vamos!', 'Այո, գնացինք։', 'd'),
        o('Me cuesta un poco, ¿puedes repetir?', 'Մի քիչ դժվար է, կարո՞ղ ես կրկնել։', 'e'),
      ] },
      d: { speaker: 'elena', es: '¡Así me gusta! Ve a la pista de baile cuando quieras.', hy: 'Ահա սա ինձ դուր է գալիս։ Գնա պարահրապարակ, երբ ցանկանաս։', next: null },
      e: { speaker: 'elena', es: 'Claro: levanta los brazos… da un paso hacia atrás… ¡y sigue el ritmo! Inténtalo otra vez.', hy: 'Իհարկե՝ բարձրացրու ձեռքերդ… մի քայլ հետ գնա… և հետևիր ռիթմին։ Նորից փորձիր։', next: 'd' },
    },
    practice: [
      { es: 'Levanta los brazos.', hy: 'Բարձրացրու ձեռքերդ։' },
      { es: 'Da un paso hacia atrás.', hy: 'Մի քայլ հետ գնա։' },
      { es: 'Sigue el ritmo.', hy: 'Հետևիր ռիթմին։' },
    ],
  },
  // ───────── SHOPS ─────────
  {
    id: 'cajera_pago', npc: 'cajera', title: 'En la caja', start: 'a',
    nodes: {
      a: { speaker: 'cajera', es: 'Hola, buenas tardes. ¿Lo tienes todo?', hy: 'Բարև, բարի օր։ Ամեն ինչ վերցրե՞լ ես։', options: [
        o('Sí, ¿cuánto es?', 'Այո, որքա՞ն է։', 'b'),
        o('¿Dónde está la leche, por favor?', 'Որտե՞ղ է կաթը, խնդրում եմ։', 'c'),
      ] },
      b: { speaker: 'cajera', es: '¿Necesitas bolsa? Cuesta diez céntimos.', hy: 'Տոպրակ պե՞տք է։ Տասը ցենտ արժե։', options: [
        o('No, gracias, traigo mi bolsa.', 'Ոչ, շնորհակալություն, իմ տոպրակն ունեմ։', 'd', { xp: 3 }),
        o('Sí, una, por favor.', 'Այո, մեկը, խնդրում եմ։', 'd'),
      ] },
      c: { speaker: 'cajera', es: 'Está en el pasillo de los lácteos, al fondo a la derecha.', hy: 'Կաթնամթերքի միջանցքում է, խորքում՝ աջ կողմում։', next: 'a' },
      d: { speaker: 'cajera', es: '¿Pagas con tarjeta o en efectivo?', hy: 'Քարտո՞վ ես վճարում, թե՞ կանխիկ։', options: [
        o('Con tarjeta, por favor.', 'Քարտով, խնդրում եմ։', null),
        o('En efectivo.', 'Կանխիկ։', null),
      ] },
    },
    practice: [{ es: '¿Puedo pagar con tarjeta?', hy: 'Կարո՞ղ եմ քարտով վճարել։' }],
  },
  {
    id: 'dependienta_moda', npc: 'dependienta', title: 'En la tienda de ropa', start: 'a',
    nodes: {
      a: { speaker: 'dependienta', es: '¡Hola! ¿Te puedo ayudar en algo?', hy: 'Բարև։ Կարո՞ղ եմ ինչ-որ բանով օգնել։', options: [
        o('Sí, ¿me lo puedo probar?', 'Այո, կարո՞ղ եմ սա փորձել։', 'b'),
        o('Solo estoy mirando, gracias.', 'Ուղղակի նայում եմ, շնորհակալություն։', 'f'),
      ] },
      b: { speaker: 'dependienta', es: 'Claro, los probadores están al fondo. ¿Qué tal te queda?', hy: 'Իհարկե, հանդերձարանները խորքում են։ Ինչպե՞ս է նստում։', options: [
        o('Me queda un poco grande. ¿Tiene otra talla?', 'Ինձ մի փոքր մեծ է։ Ուրիշ չափս ունե՞ք։', 'c'),
        o('¡Me gusta cómo me queda!', 'Ինձ դուր է գալիս, թե ինչպես է նստում։', 'd'),
      ] },
      c: { speaker: 'dependienta', es: 'Sí, aquí tienes la talla S. Pruébatela.', hy: 'Այո, ահա S չափսը։ Փորձիր։', next: 'd' },
      d: { speaker: 'dependienta', es: '¡Te queda precioso! ¿Para qué ocasión es?', hy: 'Քեզ հրաշալի է սազում։ Ո՞ր առիթի համար է։', input: {
        hint: 'Գրիր առիթը։ Օր.՝ «Es para la fiesta de cumpleaños de mi amiga».',
        model: 'Es para el concurso de baile del sábado.',
        routes: [{ any: ['para', 'fiesta', 'viaje', 'concurso', 'cumpleaños'], next: 'e', praise: '¡Qué ilusión!' }],
        fallback: 'e',
      } },
      e: { speaker: 'dependienta', es: '¡Vas a estar guapísima! Puedes pagar en la caja.', hy: 'Շատ գեղեցիկ ես լինելու։ Կարող ես վճարել դրամարկղում։', next: null },
      f: { speaker: 'dependienta', es: 'Muy bien, si necesitas algo, me dices.', hy: 'Շատ լավ, եթե ինչ-որ բան պետք լինի, ասա։', next: null },
    },
    practice: [
      { es: '¿Me lo puedo probar?', hy: 'Կարո՞ղ եմ սա փորձել։' },
      { es: '¿Tiene otra talla?', hy: 'Ուրիշ չափս ունե՞ք։' },
      { es: 'Me queda un poco grande.', hy: 'Ինձ մի փոքր մեծ է։' },
      { es: 'Me gusta cómo me queda.', hy: 'Ինձ դուր է գալիս, թե ինչպես է այն ինձ սազում։' },
    ],
  },
  // ───────── AIRPORT ─────────
  {
    id: 'azafata_checkin', npc: 'azafata', title: 'Facturación', start: 'a',
    nodes: {
      a: { speaker: 'azafata', es: 'Buenos días. Su pasaporte y su billete, por favor.', hy: 'Բարի լույս։ Ձեր անձնագիրը և տոմսը, խնդրում եմ։', options: [
        o('Aquí tiene.', 'Ահա, վերցրեք։', 'b'),
        o('Un momento, que no lo encuentro…', 'Մի րոպե, չեմ գտնում…', 'c'),
      ] },
      b: { speaker: 'azafata', es: '¿Va a facturar la maleta?', hy: 'Ճամպրուկը կհանձնե՞ք ուղեբեռ։', options: [
        o('Sí, esta maleta.', 'Այո, այս ճամպրուկը։', 'd'),
        o('No, solo llevo equipaje de mano.', 'Ոչ, միայն ձեռքի ուղեբեռ ունեմ։', 'd'),
      ] },
      c: { speaker: 'azafata', es: 'Tranquila, mire en el bolso.', hy: 'Հանգիստ, նայեք պայուսակում։', next: 'a' },
      d: { speaker: 'azafata', es: '¿Ventanilla o pasillo?', hy: 'Պատուհանի՞ մոտ, թե՞ միջանցքի։', options: [
        o('Ventanilla, por favor. ¿Cuánto tarda el viaje?', 'Պատուհանի մոտ, խնդրում եմ։ Որքա՞ն է տևում թռիչքը։', 'e'),
        o('Pasillo, por favor.', 'Միջանցքի մոտ, խնդրում եմ։', 'f'),
      ] },
      e: { speaker: 'azafata', es: 'Depende del destino, mire su tarjeta de embarque. ¡Buen viaje!', hy: 'Կախված է ուղղությունից, նայեք նստեցման քարտին։ Բարի ճանապարհ։', event: { type: 'checkin' }, next: null },
      f: { speaker: 'azafata', es: 'Aquí tiene su tarjeta de embarque. Puerta B12. ¡Buen viaje!', hy: 'Ահա ձեր նստեցման քարտը։ Դարպաս B12։ Բարի ճանապարհ։', event: { type: 'checkin' }, next: null },
    },
    practice: [{ es: '¿Cuánto tarda el viaje?', hy: 'Որքա՞ն է տևում ճանապարհորդությունը։' }],
  },
  {
    id: 'objetos_perdidos', npc: 'azafata', title: 'Objetos perdidos', start: 'a',
    nodes: {
      a: { speaker: 'azafata', es: 'Oficina de objetos perdidos. ¿En qué puedo ayudarla?', hy: 'Կորած իրերի գրասենյակ։ Ինչո՞վ կարող եմ օգնել։', input: {
        hint: 'Ասա, որ կորցրել ես ճամպրուկդ։ Օր.՝ «He perdido mi maleta».',
        model: 'He perdido mi maleta. Es rosa y pequeña.',
        routes: [{ any: ['perdido', 'maleta', 'perdí'], next: 'b', praise: 'Entendido.' }],
        fallback: 'b',
      } },
      b: { speaker: 'azafata', es: '¿Cómo es la maleta? ¿De qué color es?', hy: 'Ինչպիսի՞ն է ճամպրուկը։ Ի՞նչ գույնի է։', options: [
        o('Es rosa, pequeña y tiene una cinta lila.', 'Վարդագույն է, փոքր և ունի յասամանագույն ժապավեն։', 'c', { xp: 5 }),
        o('Es grande y negra.', 'Մեծ է և սև։', 'd'),
      ] },
      c: { speaker: 'azafata', es: 'Creo que la he visto en la cinta número 3. Vaya a mirar allí.', hy: 'Կարծում եմ՝ տեսել եմ այն 3-րդ ժապավենի վրա։ Գնացեք այնտեղ նայեք։', next: null },
      d: { speaker: 'azafata', es: 'Hmm, hay muchas negras… ¿Seguro? Ah, ¿rosa con cinta lila? Mire en la cinta 3.', hy: 'Հմմ, սևերը շատ են… Համոզվա՞ծ եք։ Ա՜, վարդագույն՝ յասամանագույն ժապավենո՞վ։ Նայեք 3-րդ ժապավենին։', next: null },
    },
    practice: [{ es: 'He perdido mi maleta.', hy: 'Ես կորցրել եմ իմ ճամպրուկը։' }],
  },
  // ───────── CITY HELP ─────────
  {
    id: 'turista_hotel', npc: 'turista', title: 'Un turista perdido', start: 'a',
    nodes: {
      a: { speaker: 'turista', es: 'Perdona… creo que me he perdido. ¿Sabes dónde está el Hotel Rosa?', hy: 'Ներողություն… կարծում եմ՝ մոլորվել եմ։ Գիտե՞ս, թե որտեղ է «Ռոզա» հյուրանոցը։', options: [
        o('Sí, sigue todo recto y gira a la derecha en la plaza.', 'Այո, գնա ուղիղ և հրապարակում թեքվիր աջ։', 'b', { xp: 10 }),
        o('Lo siento, no lo sé.', 'Ցավում եմ, չգիտեմ։', 'c'),
      ] },
      b: { speaker: 'turista', es: '¿Todo recto y a la derecha? ¿Está lejos?', hy: 'Ուղիղ և աջ։ Հեռո՞ւ է։', input: {
        hint: 'Ասա, որ մոտ է։ Օր.՝ «No, está muy cerca, a cinco minutos».',
        model: 'No, está muy cerca, a cinco minutos andando.',
        routes: [{ any: ['cerca', 'minutos', 'lejos'], next: 'd', praise: '¡Gracias, eres muy amable!' }],
        fallback: 'd',
      } },
      c: { speaker: 'turista', es: 'Oh… ¿y podrías mirar en tu móvil, por favor?', hy: 'Օ՜… իսկ կարո՞ղ ես նայել հեռախոսիդ մեջ, խնդրում եմ։', next: 'a' },
      d: { speaker: 'turista', es: '¡Muchas gracias! Me has salvado el día.', hy: 'Շատ շնորհակալ եմ։ Դու փրկեցիր օրս։', event: { type: 'talk', id: 'turista_ok' }, next: null },
    },
    practice: [
      { es: 'Creo que me he perdido.', hy: 'Կարծում եմ՝ մոլորվել եմ։' },
      { es: 'Sigue todo recto y gira a la derecha.', hy: 'Գնա ուղիղ և թեքվիր աջ։' },
    ],
  },
  {
    id: 'policia_perrito', npc: 'policia', title: 'El perrito perdido', start: 'a',
    nodes: {
      a: { speaker: 'policia', es: 'Buenas tardes. Una señora ha perdido a su cachorro. ¿Lo has visto?', hy: 'Բարի օր։ Մի կին կորցրել է իր շնիկին։ Տեսե՞լ ես նրան։', options: [
        o('¿Cómo es el perrito?', 'Ինչպիսի՞ն է շնիկը։', 'b'),
        o('No, pero puedo ayudar a buscarlo.', 'Ոչ, բայց կարող եմ օգնել փնտրել։', 'b'),
      ] },
      b: { speaker: 'policia', es: 'Es pequeño, blanco, con una mancha marrón. Le gusta mucho el parque y los helados.', hy: 'Փոքր է, սպիտակ, շագանակագույն բծով։ Շատ է սիրում այգին և պաղպաղակը։', next: 'c' },
      c: { speaker: 'policia', es: 'Si lo encuentras, avísame. ¡Gracias por tu ayuda!', hy: 'Եթե գտնես, տեղեկացրու ինձ։ Շնորհակալություն օգնությանդ համար։', next: null },
    },
    practice: [{ es: 'Es pequeño y blanco.', hy: 'Փոքր է և սպիտակ։' }],
  },
  // ───────── TRAVEL (generic, filled by city) ─────────
  {
    id: 'hotel_reserva', npc: 'recepcion', title: 'Recepción del hotel', start: 'a',
    nodes: {
      a: { speaker: 'recepcion', es: 'Buenas tardes, bienvenida. ¿En qué puedo ayudarla?', hy: 'Բարի օր, բարի գալուստ։ Ինչո՞վ կարող եմ օգնել։', input: {
        hint: 'Ասա, որ կցանկանայիր սենյակ ամրագրել։',
        model: 'Quisiera reservar una habitación.',
        routes: [{ any: ['reservar', 'habitación', 'habitacion', 'quisiera'], next: 'b', praise: 'Perfecto.' }],
        fallback: 'c',
      } },
      b: { speaker: 'recepcion', es: '¿Para cuántas noches?', hy: 'Քանի՞ գիշերով։', options: [
        o('Para dos noches, por favor.', 'Երկու գիշերով, խնդրում եմ։', 'd'),
        o('Solo para esta noche.', 'Միայն այս գիշերվա համար։', 'd'),
      ] },
      c: { speaker: 'recepcion', es: '¿Quiere una habitación? Se dice: «Quisiera reservar una habitación».', hy: 'Սենյա՞կ եք ուզում։ Ասվում է՝ «Quisiera reservar una habitación»։', next: 'b' },
      d: { speaker: 'recepcion', es: 'Muy bien. El desayuno es de siete a diez. ¿Algo más?', hy: 'Շատ լավ։ Նախաճաշը յոթից տասն է։ Էլ ինչ-որ բան։', options: [
        o('¿Cómo puedo llegar al centro?', 'Ինչպե՞ս կարող եմ հասնել կենտրոն։', 'e'),
        o('No, gracias. Eso es todo.', 'Ոչ, շնորհակալություն։ Այսքանը։', 'f'),
      ] },
      e: { speaker: 'recepcion', es: 'Puede ir en metro: la estación está aquí al lado.', hy: 'Կարող եք գնալ մետրոյով․ կայարանը հենց կողքին է։', next: 'f' },
      f: { speaker: 'recepcion', es: 'Aquí tiene la llave. Habitación 214. ¡Disfrute de su estancia!', hy: 'Ահա բանալին։ Սենյակ 214։ Վայելեք ձեր մնալը։', next: null },
    },
    practice: [
      { es: 'Quisiera reservar una habitación.', hy: 'Կցանկանայի սենյակ ամրագրել։' },
      { es: '¿Cómo puedo llegar al centro?', hy: 'Ինչպե՞ս կարող եմ հասնել քաղաքի կենտրոն։' },
    ],
  },
  {
    id: 'local_charla', npc: 'local', title: 'Conocer la ciudad', start: 'a',
    nodes: {
      a: { speaker: 'local', es: '{greeting}', hy: '{greetingHy}', options: [
        o('Sí, nunca había estado aquí.', 'Այո, նախկինում երբեք այստեղ չէի եղել։', 'b', { xp: 5 }),
        o('No, ya he estado antes.', 'Ոչ, արդեն եղել եմ։', 'b'),
      ] },
      b: { speaker: 'local', es: '¿Y qué te gustaría ver?', hy: 'Իսկ ի՞նչ կցանկանայիր տեսնել։', input: {
        hint: 'Պատասխանիր «Me gustaría…»-ով։',
        model: 'Me gustaría conocer la ciudad y ver {landmark}.',
        routes: [{ any: ['gustaría', 'quiero', 'quisiera'], next: 'c', praise: '¡Buena elección!' }],
        fallback: 'c',
      } },
      c: { speaker: 'local', es: 'Te recomiendo {landmark}. Y no olvides probar la comida típica.', hy: 'Խորհուրդ եմ տալիս {landmark}։ Եվ մի մոռացիր փորձել տեղական ուտեստները։', options: [
        o('¡Gracias! ¿Cómo puedo llegar al centro?', 'Շնորհակալություն։ Ինչպե՞ս կարող եմ հասնել կենտրոն։', 'd'),
        o('¡Qué buena idea! Gracias.', 'Ի՜նչ լավ գաղափար է։ Շնորհակալություն։', 'e'),
      ] },
      d: { speaker: 'local', es: 'Coge el metro o el autobús; pregunta dónde tienes que bajarte.', hy: 'Նստիր մետրո կամ ավտոբուս, հարցրու, թե որտեղ պետք է իջնես։', next: 'e' },
      e: { speaker: 'local', es: '¡Que te lo pases bien!', hy: 'Լավ ժամանակ անցկացնես։', next: null },
    },
    practice: [
      { es: 'Nunca había estado aquí.', hy: 'Ես նախկինում երբեք այստեղ չէի եղել։' },
      { es: 'Me gustaría conocer la ciudad.', hy: 'Կցանկանայի ծանոթանալ քաղաքին։' },
    ],
  },
]

export const dialogById = (id: string) => DIALOGS.find((d) => d.id === id)
