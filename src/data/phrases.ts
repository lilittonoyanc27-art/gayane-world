export type Level = 'A1' | 'A2' | 'B1' | 'B2'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2']
export const levelIdx = (l: Level) => LEVELS.indexOf(l)

export interface Phrase {
  es: string
  hy: string
  level: Level
  topic: 'casa' | 'deporte' | 'viajes' | 'moda' | 'amigos' | 'super' | 'cocina' | 'general'
}

const P = (topic: Phrase['topic'], level: Level, list: [string, string][]): Phrase[] =>
  list.map(([es, hy]) => ({ es, hy, level, topic }))

export const PHRASES: Phrase[] = [
  ...P('casa', 'A1', [
    ['Hacer la cama.', 'Անկողինը հավաքել։'],
    ['Poner la lavadora.', 'Միացնել լվացքի մեքենան։'],
    ['Pasar la aspiradora.', 'Փոշեկուլով մաքրել։'],
    ['Fregar los platos.', 'Լվանալ սպասքը։'],
    ['Ordenar la habitación.', 'Կարգի բերել սենյակը։'],
    ['Sacar la basura.', 'Աղբը դուրս տանել։'],
    ['Regar las plantas.', 'Ջրել բույսերը։'],
    ['Dar de comer al gato.', 'Կերակրել կատվին։'],
  ]),
  ...P('casa', 'A2', [
    ['¿En qué puedo ayudarte?', 'Ինչո՞վ կարող եմ օգնել քեզ։'],
    ['Ya he terminado.', 'Ես արդեն ավարտել եմ։'],
    ['Todavía no lo he hecho.', 'Ես դեռ դա չեմ արել։'],
    ['Se me ha olvidado hacerlo.', 'Ես մոռացել եմ դա անել։'],
  ]),
  ...P('deporte', 'A1', [
    ['Levanta los brazos.', 'Բարձրացրու ձեռքերդ։'],
    ['Da un paso hacia atrás.', 'Մի քայլ հետ գնա։'],
    ['Sigue el ritmo.', 'Հետևիր ռիթմին։'],
    ['Inténtalo otra vez.', 'Նորից փորձիր։'],
  ]),
  ...P('deporte', 'A2', [
    ['¿Cuándo empieza el entrenamiento?', 'Ե՞րբ է սկսվում մարզումը։'],
    ['Me cuesta un poco.', 'Ինձ համար մի փոքր դժվար է։'],
    ['Cada vez lo hago mejor.', 'Ամեն անգամ ավելի լավ եմ անում։'],
    ['Estoy acostumbrada a entrenar.', 'Ես սովոր եմ մարզվել։'],
  ]),
  ...P('viajes', 'A2', [
    ['¿Cómo puedo llegar al centro?', 'Ինչպե՞ս կարող եմ հասնել քաղաքի կենտրոն։'],
    ['Quisiera reservar una habitación.', 'Կցանկանայի սենյակ ամրագրել։'],
    ['¿Cuánto tarda el viaje?', 'Որքա՞ն է տևում ճանապարհորդությունը։'],
    ['¿Dónde tengo que bajarme?', 'Որտե՞ղ պետք է իջնեմ։'],
  ]),
  ...P('viajes', 'B1', [
    ['Creo que me he perdido.', 'Կարծում եմ՝ մոլորվել եմ։'],
    ['¿Podría hacerme una foto?', 'Կարո՞ղ եք ինձ լուսանկարել։'],
    ['Me gustaría conocer la ciudad.', 'Կցանկանայի ծանոթանալ քաղաքին։'],
    ['Nunca había estado aquí.', 'Ես նախկինում երբեք այստեղ չէի եղել։'],
  ]),
  ...P('moda', 'A2', [
    ['¿Me lo puedo probar?', 'Կարո՞ղ եմ սա փորձել։'],
    ['¿Tiene otra talla?', 'Ուրիշ չափս ունե՞ք։'],
    ['Me queda un poco grande.', 'Ինձ մի փոքր մեծ է։'],
    ['¿Qué te parece este vestido?', 'Ի՞նչ կարծիքի ես այս զգեստի մասին։'],
    ['Me gusta cómo me queda.', 'Ինձ դուր է գալիս, թե ինչպես է այն ինձ սազում։'],
  ]),
  ...P('amigos', 'A1', [
    ['¿Qué tal te va?', 'Ինչպե՞ս են գործերդ։'],
    ['¡Qué buena idea!', 'Ի՜նչ լավ գաղափար է։'],
    ['Me da igual.', 'Ինձ համար միևնույն է։'],
  ]),
  ...P('amigos', 'A2', [
    ['¡Cuánto tiempo sin verte!', 'Ինչքա՜ն ժամանակ է՝ քեզ չեմ տեսել։'],
    ['¿Qué te apetece hacer?', 'Ի՞նչ կցանկանայիր անել։'],
    ['¿Te viene bien mañana?', 'Վաղը քեզ հարմա՞ր է։'],
    ['Cuenta conmigo.', 'Կարող ես ինձ վրա հույս դնել։'],
    ['¡No me lo puedo creer!', 'Չեմ կարող հավատալ։'],
    ['Ya veremos.', 'Կտեսնենք։'],
    ['¡Que te lo pases bien!', 'Լավ ժամանակ անցկացնես։'],
  ]),
  ...P('super', 'A1', [
    ['¿Cuánto cuesta?', 'Որքա՞ն արժե։'],
    ['¿Dónde está la leche?', 'Որտե՞ղ է կաթը։'],
    ['Quería un kilo de tomates.', 'Մեկ կիլոգրամ լոլիկ էի ուզում։'],
    ['¿Puedo pagar con tarjeta?', 'Կարո՞ղ եմ քարտով վճարել։'],
  ]),
  ...P('cocina', 'A2', [
    ['Corta la cebolla en trozos pequeños.', 'Սոխը կտրատիր մանր կտորներով։'],
    ['Bate los huevos.', 'Հարիր ձվերը։'],
    ['Añade una pizca de sal.', 'Ավելացրու մի պտղունց աղ։'],
    ['Calienta el aceite en la sartén.', 'Տաքացրու յուղը թավայի մեջ։'],
  ]),
  ...P('general', 'A1', [
    ['Vive, viaja, baila, aprende y descubre.', 'Ապրիր, ճանապարհորդիր, պարիր, սովորիր և բացահայտիր։'],
  ]),
]
