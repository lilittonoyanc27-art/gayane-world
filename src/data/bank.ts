import type { Level } from './phrases'

export interface Word {
  es: string
  hy: string
  emoji: string
  def: string // Spanish definition
  level: Level
  cat: string
}

const W = (level: Level, cat: string, rows: [string, string, string, string][]): Word[] =>
  rows.map(([es, hy, emoji, def]) => ({ es, hy, emoji, def, level, cat }))

export const WORDS: Word[] = [
  ...W('A1', 'casa', [
    ['la cama', 'մահճակալ', '🛏️', 'Mueble donde dormimos por la noche.'],
    ['el sofá', 'բազմոց', '🛋️', 'Mueble cómodo del salón para sentarse varias personas.'],
    ['la puerta', 'դուռ', '🚪', 'La abrimos para entrar o salir de una habitación.'],
    ['la ventana', 'պատուհան', '🪟', 'Por ella entra la luz del sol en la casa.'],
    ['la lavadora', 'լվացքի մեքենա', '🧺', 'Máquina que lava la ropa.'],
    ['la llave', 'բանալի', '🔑', 'Objeto pequeño de metal para abrir una puerta.'],
    ['el gato', 'կատու', '🐱', 'Animal doméstico que dice «miau».'],
    ['el perro', 'շուն', '🐶', 'Animal doméstico, el mejor amigo de las personas.'],
    ['la planta', 'բույս', '🪴', 'Ser vivo verde que necesita agua y luz.'],
    ['el espejo', 'հայելի', '🪞', 'Objeto en el que te ves a ti misma.'],
  ]),
  ...W('A1', 'comida', [
    ['la manzana', 'խնձոր', '🍎', 'Fruta roja o verde; dicen que una al día es buena para la salud.'],
    ['el plátano', 'բանան', '🍌', 'Fruta amarilla y larga, típica de Canarias.'],
    ['la fresa', 'ելակ', '🍓', 'Fruta roja y pequeña, muy dulce.'],
    ['el pan', 'հաց', '🍞', 'Alimento que se hace con harina y se compra en la panadería.'],
    ['el queso', 'պանիր', '🧀', 'Alimento que se hace con leche.'],
    ['el huevo', 'ձու', '🥚', 'Lo pone la gallina; se usa para hacer tortilla.'],
    ['la leche', 'կաթ', '🥛', 'Bebida blanca que da la vaca.'],
    ['el tomate', 'լոլիկ', '🍅', 'Verdura roja que se usa en ensaladas y salsas.'],
    ['la naranja', 'նարինջ', '🍊', 'Fruta de Valencia con la que se hace zumo.'],
    ['el limón', 'կիտրոն', '🍋', 'Fruta amarilla y muy ácida.'],
    ['el chocolate', 'շոկոլադ', '🍫', 'Dulce marrón que se hace con cacao.'],
    ['el helado', 'պաղպաղակ', '🍦', 'Postre muy frío que se come en verano.'],
    ['el agua', 'ջուր', '💧', 'Líquido sin color que bebemos cuando tenemos sed.'],
    ['la zanahoria', 'գազար', '🥕', 'Verdura naranja y larga que les gusta a los conejos.'],
  ]),
  ...W('A1', 'ropa', [
    ['el vestido', 'զգեստ', '👗', 'Prenda de una sola pieza que llevan las chicas.'],
    ['la camiseta', 'շապիկ', '👕', 'Prenda de manga corta para el verano.'],
    ['los zapatos', 'կոշիկներ', '👠', 'Los llevamos en los pies.'],
    ['las gafas de sol', 'արևային ակնոց', '🕶️', 'Protegen los ojos cuando hace mucho sol.'],
    ['el bolso', 'պայուսակ', '👜', 'Allí llevas el móvil, las llaves y el dinero.'],
    ['la gorra', 'կեպի', '🧢', 'Se lleva en la cabeza para protegerse del sol.'],
    ['la bufanda', 'շարֆ', '🧣', 'Se lleva en el cuello cuando hace frío.'],
  ]),
  ...W('A1', 'ciudad', [
    ['el parque', 'այգի', '🌳', 'Lugar verde de la ciudad con árboles y bancos.'],
    ['el hospital', 'հիվանդանոց', '🏥', 'Lugar donde trabajan médicos y enfermeras.'],
    ['el museo', 'թանգարան', '🏛️', 'Lugar donde se ven obras de arte o historia.'],
    ['el autobús', 'ավտոբուս', '🚌', 'Vehículo grande de transporte público.'],
    ['el avión', 'ինքնաթիռ', '✈️', 'Medio de transporte que vuela.'],
    ['el tren', 'գնացք', '🚆', 'Transporte que va por las vías.'],
    ['la playa', 'լողափ', '🏖️', 'Lugar con arena al lado del mar.'],
    ['la bicicleta', 'հեծանիվ', '🚲', 'Vehículo de dos ruedas que funciona con los pies.'],
  ]),
  ...W('A2', 'viajes', [
    ['la maleta', 'ճամպրուկ', '🧳', 'Allí guardas la ropa cuando viajas.'],
    ['el pasaporte', 'անձնագիր', '🛂', 'Documento que necesitas para viajar a otro país.'],
    ['el billete', 'տոմս', '🎫', 'Lo compras para subir al tren o al avión.'],
    ['el hotel', 'հյուրանոց', '🏨', 'Lugar donde duermes cuando estás de viaje.'],
    ['el mapa', 'քարտեզ', '🗺️', 'Dibujo de una ciudad o país que te ayuda a orientarte.'],
    ['la cámara', 'ֆոտոխցիկ', '📷', 'Aparato para hacer fotos.'],
    ['el aeropuerto', 'օդանավակայան', '🛫', 'Lugar donde salen y llegan los aviones.'],
    ['la estación', 'կայարան', '🚉', 'Lugar donde paran los trenes.'],
    ['la catedral', 'մայր տաճար', '⛪', 'Iglesia muy grande e importante de una ciudad.'],
    ['el recuerdo', 'հուշանվեր', '🎁', 'Objeto que compras en un viaje para recordarlo.'],
  ]),
  ...W('A2', 'deporte', [
    ['la piscina', 'լողավազան', '🏊', 'Lugar con agua donde se nada.'],
    ['la raqueta', 'ռակետ', '🎾', 'Se usa para jugar al tenis.'],
    ['el entrenador', 'մարզիչ', '🧑‍🏫', 'Persona que te enseña un deporte.'],
    ['el ritmo', 'ռիթմ', '🥁', 'La música lo tiene; los bailarines lo siguen.'],
    ['el flamenco', 'ֆլամենկո', '💃', 'Baile típico de Andalucía con palmas y guitarra.'],
    ['la esterilla', 'գորգիկ (յոգայի)', '🧘', 'Se pone en el suelo para hacer yoga.'],
    ['el concurso', 'մրցույթ', '🏆', 'Competición en la que alguien gana un premio.'],
  ]),
  ...W('A2', 'cocina', [
    ['la sartén', 'թավա', '🍳', 'Recipiente para freír huevos o hacer tortilla.'],
    ['el horno', 'ջեռոց', '🔥', 'Allí se hacen pizzas y pasteles.'],
    ['el cuchillo', 'դանակ', '🔪', 'Sirve para cortar.'],
    ['la receta', 'բաղադրատոմս', '📜', 'Instrucciones para preparar un plato.'],
    ['la paella', 'պաելյա', '🥘', 'Plato de arroz típico de Valencia.'],
    ['la tortilla', 'տորտիլյա', '🥔', 'Plato español con huevos y patatas.'],
    ['la harina', 'ալյուր', '🌾', 'Polvo blanco con el que se hace el pan.'],
  ]),
  ...W('B1', 'emociones', [
    ['agotada', 'ուժասպառ', '😩', 'Muy, muy cansada.'],
    ['emocionada', 'ոգևորված', '🤩', 'Muy contenta porque va a pasar algo especial.'],
    ['agobiada', 'ճնշված', '😵', 'Con demasiadas cosas que hacer y con estrés.'],
    ['orgullosa', 'հպարտ', '😌', 'Contenta por algo bueno que has hecho.'],
    ['avergonzada', 'ամաչած', '😳', 'Te sientes así cuando haces algo ridículo delante de otros.'],
    ['ilusión', 'ոգևորություն / երազանք', '✨', 'Sentimiento de alegría por algo que esperas.'],
  ]),
  ...W('B1', 'vida', [
    ['el madrugón', 'շատ վաղ արթնանալը', '⏰', 'Levantarse muy temprano.'],
    ['la sobremesa', 'սեղանի շուրջ զրույցը ճաշից հետո', '☕', 'Tiempo de charla en la mesa después de comer.'],
    ['el atasco', 'խցանում', '🚗', 'Muchos coches parados en la carretera.'],
    ['la cola', 'հերթ', '🧍', 'Fila de personas que esperan.'],
    ['el ruido', 'աղմուկ', '🔊', 'Sonido fuerte y molesto.'],
    ['la reserva', 'ամրագրում', '📅', 'Lo haces para tener una mesa o una habitación garantizada.'],
  ]),
  ...W('B2', 'expresiones', [
    ['estar en las nubes', 'ամպերի մեջ լինել (ցրված լինել)', '☁️', 'Estar distraída, sin prestar atención.'],
    ['ser pan comido', 'շատ հեշտ լինել', '🍞', 'Ser algo muy fácil.'],
    ['costar un ojo de la cara', 'շատ թանկ արժենալ', '👁️', 'Ser algo extremadamente caro.'],
    ['tomar el pelo', 'ծաղրել, կատակ անել', '💇', 'Bromear con alguien diciéndole algo que no es verdad.'],
    ['estar como pez en el agua', 'ջրում ձկան պես լինել', '🐟', 'Sentirse muy cómoda en un lugar.'],
    ['meter la pata', 'սխալվել, անհարմար վիճակում հայտնվել', '🦶', 'Equivocarse, decir algo inoportuno.'],
  ]),
]

export interface Sentence {
  es: string
  hy: string
  level: Level
  grammar: string
}
const S = (level: Level, grammar: string, rows: [string, string][]): Sentence[] =>
  rows.map(([es, hy]) => ({ es, hy, level, grammar }))

export const SENTENCES: Sentence[] = [
  ...S('A1', 'Presente', [
    ['Me llamo Gayane y tengo quince años.', 'Իմ անունը Գայանե է, և ես տասնհինգ տարեկան եմ։'],
    ['Vivo en un piso con mis padres.', 'Ես ապրում եմ բնակարանում ծնողներիս հետ։'],
    ['Me encanta bailar salsa.', 'Ինձ շատ է դուր գալիս սալսա պարել։'],
    ['Mi gata se llama Luna.', 'Իմ կատվի անունը Լունա է։'],
    ['Los sábados voy al centro deportivo.', 'Շաբաթ օրերին գնում եմ մարզական կենտրոն։'],
    ['¿Dónde está la estación de metro?', 'Որտե՞ղ է մետրոյի կայարանը։'],
    ['Quiero un zumo de naranja, por favor.', 'Խնդրում եմ, մեկ նարնջի հյութ եմ ուզում։'],
    ['Mi mejor amiga es muy divertida.', 'Իմ լավագույն ընկերուհին շատ զվարճալի է։'],
  ]),
  ...S('A2', 'Pretérito Perfecto', [
    ['Hoy he hecho la cama y he regado las plantas.', 'Այսօր ես հավաքել եմ անկողինը և ջրել եմ բույսերը։'],
    ['Esta semana he ido dos veces al gimnasio.', 'Այս շաբաթ երկու անգամ գնացել եմ մարզասրահ։'],
    ['¿Has estado alguna vez en Barcelona?', 'Երբևէ եղե՞լ ես Բարսելոնայում։'],
    ['Todavía no he terminado los deberes.', 'Ես դեռ չեմ ավարտել տնային աշխատանքները։'],
  ]),
  ...S('A2', 'Pretérito Indefinido', [
    ['Ayer fui al cine con Lucía.', 'Երեկ Լուսիայի հետ գնացի կինո։'],
    ['El verano pasado viajé a Valencia.', 'Անցյալ ամառ ճանապարհորդեցի Վալենսիա։'],
    ['Anoche cené tortilla de patatas.', 'Երեկ երեկոյան ընթրեցի կարտոֆիլով տորտիլյա։'],
  ]),
  ...S('A2', 'Futuro Simple', [
    ['Mañana iré a la playa.', 'Վաղը կգնամ լողափ։'],
    ['El próximo año aprenderé a bailar flamenco.', 'Հաջորդ տարի կսովորեմ ֆլամենկո պարել։'],
    ['¿Qué harás este fin de semana?', 'Ի՞նչ կանես այս շաբաթավերջին։'],
  ]),
  ...S('A2', 'Imperativo', [
    ['Levanta los brazos y gira a la derecha.', 'Բարձրացրու ձեռքերդ և պտտվիր դեպի աջ։'],
    ['Pon la mesa, por favor.', 'Սեղանը գցիր, խնդրում եմ։'],
    ['Gira a la izquierda en el semáforo.', 'Լուսացույցի մոտ թեքվիր ձախ։'],
  ]),
  ...S('B1', 'Pretérito Imperfecto', [
    ['Cuando era pequeña, vivía cerca del mar.', 'Երբ փոքր էի, ապրում էի ծովի մոտ։'],
    ['Antes no me gustaban las verduras.', 'Առաջ ինձ դուր չէին գալիս բանջարեղենները։'],
    ['Mientras cocinaba, escuchaba música.', 'Մինչ ճաշ էի պատրաստում, երաժշտություն էի լսում։'],
  ]),
  ...S('B1', 'Condicional', [
    ['Me gustaría vivir en Sevilla.', 'Կցանկանայի ապրել Սևիլիայում։'],
    ['¿Podría decirme dónde está el museo?', 'Կարո՞ղ եք ասել, թե որտեղ է թանգարանը։'],
    ['Yo en tu lugar llevaría un paraguas.', 'Քո տեղը լինեի, անձրևանոց կվերցնեի։'],
  ]),
  ...S('B1', 'Pluscuamperfecto', [
    ['Cuando llegué, el tren ya había salido.', 'Երբ հասա, գնացքն արդեն մեկնել էր։'],
    ['Nunca había visto un espectáculo de flamenco.', 'Երբեք չէի տեսել ֆլամենկոյի ներկայացում։'],
  ]),
  ...S('B1', 'Por y para', [
    ['Este regalo es para mi madre.', 'Այս նվերը մայրիկիս համար է։'],
    ['Paseamos por el parque toda la tarde.', 'Ամբողջ կեսօրից հետո զբոսնեցինք այգում։'],
    ['Gracias por tu ayuda.', 'Շնորհակալություն օգնությանդ համար։'],
  ]),
  ...S('B1', 'Pronombres', [
    ['¿El vestido? Me lo compré ayer.', 'Զգե՞ստը։ Երեկ եմ այն ինձ համար գնել։'],
    ['Le di el regalo a Sofía.', 'Նվերը տվեցի Սոֆիային։'],
  ]),
  ...S('B2', 'Subjuntivo', [
    ['Espero que te guste la sorpresa.', 'Հուսով եմ՝ անակնկալը քեզ դուր կգա։'],
    ['Cuando llegues a Madrid, llámame.', 'Երբ հասնես Մադրիդ, զանգիր ինձ։'],
    ['Quiero que vengas a mi fiesta.', 'Ուզում եմ, որ գաս իմ երեկույթին։'],
    ['Es importante que practiques cada día.', 'Կարևոր է, որ ամեն օր պարապես։'],
  ]),
  ...S('B2', 'Futuro Perfecto', [
    ['Para el viernes habré terminado el proyecto.', 'Մինչև ուրբաթ արդեն կավարտած կլինեմ նախագիծը։'],
    ['¿Dónde habré dejado las llaves?', 'Ո՞ւր եմ արդյոք թողել բանալիները։'],
  ]),
  ...S('B2', 'Condicional compuesto', [
    ['Si hubiera estudiado más, habría aprobado.', 'Եթե ավելի շատ սովորեի, կհանձնեի։'],
    ['Si hubieras venido, te lo habrías pasado genial.', 'Եթե գայիր, հիանալի ժամանակ կանցկացնեիր։'],
  ]),
  ...S('B2', 'Perífrasis', [
    ['Llevo tres años estudiando español.', 'Արդեն երեք տարի է՝ իսպաներեն եմ սովորում։'],
    ['Acabo de llegar a casa.', 'Հենց նոր եմ տուն հասել։'],
    ['Vuelvo a intentarlo mañana.', 'Վաղը նորից կփորձեմ։'],
  ]),
]

export interface GrammarError {
  wrong: string
  right: string
  hy: string // explanation in Armenian
  level: Level
  topic: string
}
const G = (level: Level, topic: string, rows: [string, string, string][]): GrammarError[] =>
  rows.map(([wrong, right, hy]) => ({ wrong, right, hy, level, topic }))

export const GRAMMAR_ERRORS: GrammarError[] = [
  ...G('A1', 'Ser / tener', [
    ['Yo soy quince años.', 'Yo tengo quince años.', 'Տարիքն իսպաներենում արտահայտվում է tener բայով՝ «ունենալ» տարիներ։'],
    ['Estoy Gayane.', 'Soy Gayane.', 'Անունը, ազգությունը, մասնագիտությունը՝ ser բայով։ Estar-ը վիճակի և տեղի համար է։'],
    ['Madrid es en España.', 'Madrid está en España.', 'Գտնվելու վայրը արտահայտվում է estar բայով։'],
  ]),
  ...G('A1', 'Género', [
    ['La problema es difícil.', 'El problema es difícil.', 'Problema բառը արական սեռի է, չնայած -a վերջավորությանը։'],
    ['Tengo una perro.', 'Tengo un perro.', 'Perro-ն արական սեռի է, ուստի հոդը un է։'],
    ['Las casas es bonitas.', 'Las casas son bonitas.', 'Հոգնակի ենթակայի դեպքում բայը պետք է լինի հոգնակի՝ son։'],
  ]),
  ...G('A1', 'Gustar', [
    ['Yo gusto el chocolate.', 'Me gusta el chocolate.', 'Gustar բայի հետ օգտագործում ենք me/te/le դերանունը, իսկ բայը համաձայնվում է այն բանի հետ, որը դուր է գալիս։'],
    ['Me gusta las fresas.', 'Me gustan las fresas.', 'Fresas-ը հոգնակի է, ուստի gustan։'],
  ]),
  ...G('A2', 'Pretérito Perfecto', [
    ['Hoy he hacido la cama.', 'Hoy he hecho la cama.', 'Hacer բայի դերբայը անկանոն է՝ hecho։'],
    ['Ya he escribido el mensaje.', 'Ya he escrito el mensaje.', 'Escribir-ի դերբայը escrito է։'],
    ['¿Has vido la película?', '¿Has visto la película?', 'Ver-ի դերբայը visto է։'],
    ['Ayer he ido al cine.', 'Ayer fui al cine.', 'Ayer-ի հետ (ավարտված ժամանակ) օգտագործում ենք Pretérito Indefinido։'],
  ]),
  ...G('A2', 'Pretérito Indefinido', [
    ['Ayer yo hací la tarea.', 'Ayer yo hice la tarea.', 'Hacer-ը Indefinido-ում անկանոն է՝ hice, hiciste, hizo...'],
    ['El sábado yo fue a la playa.', 'El sábado yo fui a la playa.', 'Ir/ser բայերի առաջին դեմքը՝ fui։'],
    ['Ellos estaron en Roma.', 'Ellos estuvieron en Roma.', 'Estar → estuve, estuviste, estuvo, estuvimos, estuvieron։'],
  ]),
  ...G('A2', 'Verbos reflexivos', [
    ['Yo levanto a las siete.', 'Yo me levanto a las siete.', 'Levantarse-ը անդրադարձ բայ է, պետք է me դերանունը։'],
    ['Ella ducha por la mañana.', 'Ella se ducha por la mañana.', 'Ducharse → se ducha։'],
  ]),
  ...G('A2', 'Futuro', [
    ['Mañana yo teneré tiempo.', 'Mañana yo tendré tiempo.', 'Tener-ը ապառնիում անկանոն է՝ tendré։'],
    ['¿Qué hacerás mañana?', '¿Qué harás mañana?', 'Hacer → haré, harás, hará։'],
  ]),
  ...G('B1', 'Imperfecto / Indefinido', [
    ['Cuando era pequeña, fui a la playa cada verano.', 'Cuando era pequeña, iba a la playa cada verano.', 'Անցյալում կրկնվող սովորույթների համար՝ Imperfecto (iba)։'],
    ['Ayer llovía y de repente salía el sol.', 'Ayer llovía y de repente salió el sol.', 'Հանկարծակի ավարտված գործողության համար՝ Indefinido (salió)։'],
  ]),
  ...G('B1', 'Por / para', [
    ['Gracias para el regalo.', 'Gracias por el regalo.', 'Շնորհակալություն հայտնելիս՝ gracias por։'],
    ['Estudio español por viajar.', 'Estudio español para viajar.', 'Նպատակի համար՝ para + ինֆինիտիվ։'],
    ['Salgo para la ventana.', 'Salgo por la ventana.', 'Ինչ-որ բանի միջով շարժվելիս՝ por։'],
  ]),
  ...G('B1', 'Pronombres', [
    ['Le lo di.', 'Se lo di.', 'Le/les + lo/la դառնում է se lo / se la։'],
    ['A Sofía la gusta bailar.', 'A Sofía le gusta bailar.', 'Gustar-ի հետ օգտագործում ենք le (անուղղակի դերանուն)։'],
  ]),
  ...G('B1', 'Pluscuamperfecto', [
    ['Cuando llegué, la película ya empezó.', 'Cuando llegué, la película ya había empezado.', 'Մեկ այլ անցյալ գործողությունից առաջ կատարվածը՝ Pluscuamperfecto։'],
  ]),
  ...G('B2', 'Subjuntivo', [
    ['Espero que vienes a mi fiesta.', 'Espero que vengas a mi fiesta.', 'Espero que-ից հետո՝ Subjuntivo (vengas)։'],
    ['Cuando llegarás, llámame.', 'Cuando llegues, llámame.', 'Ապագային վերաբերող cuando-ից հետո՝ Subjuntivo։'],
    ['Es importante que practicas.', 'Es importante que practiques.', 'Es importante que + Subjuntivo։'],
    ['No creo que es verdad.', 'No creo que sea verdad.', 'No creo que + Subjuntivo։'],
  ]),
  ...G('B2', 'Condicional', [
    ['Si tendría dinero, viajaría.', 'Si tuviera dinero, viajaría.', 'Si-ից հետո չի դրվում Condicional, այլ Imperfecto de Subjuntivo (tuviera)։'],
    ['Si hubiera sabido, habré venido.', 'Si hubiera sabido, habría venido.', 'Անիրական անցյալ պայմանում՝ habría + դերբայ։'],
  ]),
]

export interface TF {
  es: string
  ok: boolean
  hy: string
  level: Level
}
export const TRUE_FALSE: TF[] = [
  { es: 'La paella es un plato típico de Valencia.', ok: true, hy: 'Պաելյան Վալենսիայի ավանդական ուտեստ է։', level: 'A1' },
  { es: 'El flamenco es un baile típico de Galicia.', ok: false, hy: 'Ֆլամենկոն Անդալուսիայի պար է, ոչ թե Գալիսիայի։', level: 'A1' },
  { es: 'En España se cena muy temprano, a las seis.', ok: false, hy: 'Իսպանիայում սովորաբար ընթրում են ուշ՝ ժամը 21-22-ին։', level: 'A1' },
  { es: 'La Sagrada Familia está en Barcelona.', ok: true, hy: 'Սագրադա Ֆամիլիան Բարսելոնայում է։', level: 'A1' },
  { es: 'El Museo del Prado está en Sevilla.', ok: false, hy: 'Պրադո թանգարանը Մադրիդում է։', level: 'A1' },
  { es: 'La Alhambra es un palacio de Granada.', ok: true, hy: 'Ալհամբրան Գրանադայի պալատ է։', level: 'A2' },
  { es: 'En Argentina se dice «vos» en lugar de «tú».', ok: true, hy: 'Արգենտինայում «tú»-ի փոխարեն ասում են «vos»։', level: 'A2' },
  { es: 'El Guggenheim es un museo de Bilbao.', ok: true, hy: 'Գուգենհայմը Բիլբաոյի թանգարան է։', level: 'A2' },
  { es: '«He hecho» es Pretérito Indefinido.', ok: false, hy: '«He hecho»-ն Pretérito Perfecto է։', level: 'A2' },
  { es: '«Hice» es el Indefinido de «hacer».', ok: true, hy: 'Ճիշտ է՝ hacer → hice։', level: 'A2' },
  { es: 'Málaga es la ciudad natal de Picasso.', ok: true, hy: 'Պիկասոն ծնվել է Մալագայում։', level: 'B1' },
  { es: 'Después de «ojalá» se usa el indicativo.', ok: false, hy: '«Ojalá»-ից հետո օգտագործվում է Subjuntivo։', level: 'B1' },
  { es: '«Gracias por» se usa para dar las gracias.', ok: true, hy: 'Ճիշտ է՝ gracias por tu ayuda։', level: 'B1' },
  { es: 'Lisboa es la capital de Portugal.', ok: true, hy: 'Լիսաբոնը Պորտուգալիայի մայրաքաղաքն է։', level: 'A1' },
  { es: 'El Coliseo está en París.', ok: false, hy: 'Կոլիզեումը Հռոմում է։', level: 'A1' },
  { es: '«Meter la pata» significa equivocarse.', ok: true, hy: 'Ճիշտ է՝ նշանակում է սխալվել։', level: 'B2' },
  { es: '«Ser pan comido» significa ser muy difícil.', ok: false, hy: 'Նշանակում է՝ շատ հեշտ լինել։', level: 'B2' },
  { es: 'Después de «cuando» con sentido futuro va subjuntivo.', ok: true, hy: 'Ճիշտ է՝ cuando llegues...', level: 'B2' },
  { es: 'El tango es típico de Buenos Aires.', ok: true, hy: 'Տանգոն Բուենոս Այրեսի խորհրդանիշն է։', level: 'A2' },
  { es: '«Si tendría tiempo, iría» es correcto.', ok: false, hy: 'Ճիշտն է՝ «Si tuviera tiempo, iría»։', level: 'B2' },
]

export interface MCQ {
  q: string
  hy: string
  options: string[]
  answer: number
  level: Level
  explain: string // Armenian
}
export const MCQS: MCQ[] = [
  { q: '¿Cómo se dice «Ես տասնհինգ տարեկան եմ»?', hy: 'Ինչպե՞ս է ասվում…', options: ['Soy quince años', 'Tengo quince años', 'Estoy quince años', 'Hago quince años'], answer: 1, level: 'A1', explain: 'Տարիքը՝ tener բայով։' },
  { q: '¿Cuál es la capital de España?', hy: 'Ո՞րն է Իսպանիայի մայրաքաղաքը։', options: ['Barcelona', 'Sevilla', 'Madrid', 'Valencia'], answer: 2, level: 'A1', explain: 'Մադրիդը մայրաքաղաքն է։' },
  { q: 'Para hacer zumo necesito…', hy: 'Հյութ պատրաստելու համար ինձ պետք է…', options: ['naranjas', 'zapatos', 'una cama', 'un billete'], answer: 0, level: 'A1', explain: 'Naranjas՝ նարինջներ։' },
  { q: '«Pasar la aspiradora» significa…', hy: '', options: ['Լվանալ սպասքը', 'Փոշեկուլով մաքրել', 'Աղբը դուրս տանել', 'Անկողինը հավաքել'], answer: 1, level: 'A1', explain: 'Aspiradora = փոշեկուլ։' },
  { q: 'Mi madre ___ en la cocina.', hy: 'Մայրս խոհանոցում է։', options: ['es', 'está', 'tiene', 'hay'], answer: 1, level: 'A1', explain: 'Տեղը՝ estar։' },
  { q: '¿Qué baile es típico de Andalucía?', hy: '', options: ['Tango', 'Flamenco', 'Hip-hop', 'Vals'], answer: 1, level: 'A1', explain: 'Ֆլամենկո՝ Անդալուսիա։' },
  { q: 'Hoy ___ la cama.', hy: 'Այսօր ես հավաքել եմ անկողինը։', options: ['he hecho', 'hice', 'hago', 'haré'], answer: 0, level: 'A2', explain: 'Hoy-ի հետ՝ Pretérito Perfecto։' },
  { q: 'Ayer ___ al cine con mis amigas.', hy: '', options: ['he ido', 'fui', 'iré', 'voy'], answer: 1, level: 'A2', explain: 'Ayer-ի հետ՝ Indefinido։' },
  { q: 'Mañana ___ a Barcelona.', hy: '', options: ['viajé', 'viajaba', 'viajaré', 'he viajado'], answer: 2, level: 'A2', explain: 'Mañana՝ ապառնի։' },
  { q: '¿___ reservar una habitación?', hy: 'Կարո՞ղ եմ սենյակ ամրագրել։', options: ['Puedo', 'Soy', 'Tengo', 'Estoy'], answer: 0, level: 'A2', explain: 'Poder = կարողանալ։' },
  { q: 'La Sagrada Familia la diseñó…', hy: '', options: ['Picasso', 'Gaudí', 'Dalí', 'Velázquez'], answer: 1, level: 'A2', explain: 'Անտոնի Գաուդի։' },
  { q: 'Cuando era pequeña ___ mucho con mi abuela.', hy: '', options: ['jugué', 'jugaba', 'jugaré', 'juego'], answer: 1, level: 'B1', explain: 'Սովորույթ անցյալում՝ Imperfecto։' },
  { q: 'Este regalo es ___ ti.', hy: '', options: ['por', 'para', 'de', 'en'], answer: 1, level: 'B1', explain: 'Ստացողը՝ para։' },
  { q: '¿El libro? Ya ___ he leído.', hy: '', options: ['le', 'lo', 'la', 'se'], answer: 1, level: 'B1', explain: 'El libro → lo։' },
  { q: 'Me ___ visitar Roma.', hy: 'Կցանկանայի այցելել Հռոմ։', options: ['gustaría', 'gustaba', 'gustará', 'gusté'], answer: 0, level: 'B1', explain: 'Ցանկություն՝ Condicional։' },
  { q: 'Cuando llegué, el tren ya ___.', hy: '', options: ['salió', 'había salido', 'sale', 'saldrá'], answer: 1, level: 'B1', explain: 'Ավելի վաղ անցյալ՝ Pluscuamperfecto։' },
  { q: 'Espero que ___ bien.', hy: 'Հուսով եմ՝ լավ ես։', options: ['estás', 'estés', 'estarás', 'estabas'], answer: 1, level: 'B2', explain: 'Espero que + Subjuntivo։' },
  { q: 'Si ___ más tiempo, aprendería japonés.', hy: '', options: ['tengo', 'tendría', 'tuviera', 'tenga'], answer: 2, level: 'B2', explain: 'Si + Imperfecto de Subjuntivo։' },
  { q: 'Para mañana ya ___ el proyecto.', hy: '', options: ['habré terminado', 'terminé', 'terminaba', 'termine'], answer: 0, level: 'B2', explain: 'Futuro Perfecto։' },
  { q: '«Costar un ojo de la cara» significa…', hy: '', options: ['ser muy barato', 'ser muy caro', 'doler mucho', 'ver mal'], answer: 1, level: 'B2', explain: 'Շատ թանկ արժենալ։' },
  { q: '«Llevo dos años ___ flamenco.»', hy: '', options: ['bailar', 'bailado', 'bailando', 'bailo'], answer: 2, level: 'B2', explain: 'Llevar + gerundio։' },
  { q: 'Buenos Aires es la capital de…', hy: '', options: ['México', 'Chile', 'Argentina', 'Perú'], answer: 2, level: 'A1', explain: 'Արգենտինա։' },
  { q: 'El Guggenheim está en…', hy: '', options: ['Bilbao', 'Málaga', 'Granada', 'Lisboa'], answer: 0, level: 'A2', explain: 'Բիլբաո։' },
  { q: '¿Qué se come el 31 de diciembre a medianoche en España?', hy: '', options: ['12 uvas', 'paella', 'churros', 'turrón'], answer: 0, level: 'A2', explain: 'Կեսգիշերին ուտում են 12 խաղող։' },
]

export interface Pasa {
  letter: string
  answer: string
  def: string
  hy: string
  mode: 'empieza' | 'contiene'
}
export const PASAPALABRA: Record<'easy' | 'hard', Pasa[]> = {
  easy: [
    { letter: 'A', answer: 'avión', def: 'Transporte que vuela.', hy: 'ինքնաթիռ', mode: 'empieza' },
    { letter: 'B', answer: 'bailar', def: 'Moverse al ritmo de la música.', hy: 'պարել', mode: 'empieza' },
    { letter: 'C', answer: 'cama', def: 'Mueble para dormir.', hy: 'մահճակալ', mode: 'empieza' },
    { letter: 'D', answer: 'domingo', def: 'Último día de la semana.', hy: 'կիրակի', mode: 'empieza' },
    { letter: 'E', answer: 'espejo', def: 'Objeto en el que te ves.', hy: 'հայելի', mode: 'empieza' },
    { letter: 'F', answer: 'flamenco', def: 'Baile típico de Andalucía.', hy: 'ֆլամենկո', mode: 'empieza' },
    { letter: 'G', answer: 'gato', def: 'Animal doméstico que dice «miau».', hy: 'կատու', mode: 'empieza' },
    { letter: 'H', answer: 'hotel', def: 'Lugar donde dormimos cuando viajamos.', hy: 'հյուրանոց', mode: 'empieza' },
    { letter: 'I', answer: 'invierno', def: 'Estación del año más fría.', hy: 'ձմեռ', mode: 'empieza' },
    { letter: 'J', answer: 'jueves', def: 'Día entre el miércoles y el viernes.', hy: 'հինգշաբթի', mode: 'empieza' },
    { letter: 'L', answer: 'leche', def: 'Bebida blanca que da la vaca.', hy: 'կաթ', mode: 'empieza' },
    { letter: 'M', answer: 'maleta', def: 'Allí guardas la ropa para viajar.', hy: 'ճամպրուկ', mode: 'empieza' },
    { letter: 'N', answer: 'naranja', def: 'Fruta con la que se hace zumo.', hy: 'նարինջ', mode: 'empieza' },
    { letter: 'Ñ', answer: 'mañana', def: 'El día después de hoy.', hy: 'վաղը', mode: 'contiene' },
    { letter: 'O', answer: 'ojos', def: 'Con ellos vemos.', hy: 'աչքեր', mode: 'empieza' },
    { letter: 'P', answer: 'playa', def: 'Lugar con arena junto al mar.', hy: 'լողափ', mode: 'empieza' },
    { letter: 'Q', answer: 'queso', def: 'Alimento que se hace con leche.', hy: 'պանիր', mode: 'empieza' },
    { letter: 'R', answer: 'ritmo', def: 'Lo sigues cuando bailas.', hy: 'ռիթմ', mode: 'empieza' },
    { letter: 'S', answer: 'sol', def: 'Estrella que nos da luz y calor.', hy: 'արև', mode: 'empieza' },
    { letter: 'T', answer: 'tren', def: 'Transporte que va por las vías.', hy: 'գնացք', mode: 'empieza' },
    { letter: 'U', answer: 'uvas', def: 'Se comen doce en Nochevieja.', hy: 'խաղող', mode: 'empieza' },
    { letter: 'V', answer: 'vestido', def: 'Prenda de una pieza que llevan las chicas.', hy: 'զգեստ', mode: 'empieza' },
    { letter: 'X', answer: 'taxi', def: 'Coche que te lleva a donde quieras pagando.', hy: 'տաքսի', mode: 'contiene' },
    { letter: 'Z', answer: 'zapatos', def: 'Los llevamos en los pies.', hy: 'կոշիկներ', mode: 'empieza' },
  ],
  hard: [
    { letter: 'A', answer: 'atasco', def: 'Muchos coches parados en la carretera.', hy: 'խցանում', mode: 'empieza' },
    { letter: 'B', answer: 'billete', def: 'Lo compras para subir al tren.', hy: 'տոմս', mode: 'empieza' },
    { letter: 'C', answer: 'catedral', def: 'Iglesia principal de una ciudad.', hy: 'մայր տաճար', mode: 'empieza' },
    { letter: 'D', answer: 'despegar', def: 'Lo hace el avión cuando sale del suelo.', hy: 'թռիչք կատարել', mode: 'empieza' },
    { letter: 'E', answer: 'equipaje', def: 'Conjunto de maletas de un viajero.', hy: 'ուղեբեռ', mode: 'empieza' },
    { letter: 'F', answer: 'fregar', def: 'Lavar los platos.', hy: 'լվանալ (սպասք)', mode: 'empieza' },
    { letter: 'G', answer: 'gazpacho', def: 'Sopa fría andaluza de tomate.', hy: 'գասպաչո', mode: 'empieza' },
    { letter: 'H', answer: 'horno', def: 'Allí se hace la pizza.', hy: 'ջեռոց', mode: 'empieza' },
    { letter: 'I', answer: 'ilusión', def: 'Alegría por algo que esperas.', hy: 'ոգևորություն', mode: 'empieza' },
    { letter: 'J', answer: 'jamón', def: 'Producto típico español del cerdo, muy famoso.', hy: 'խոզապուխտ', mode: 'empieza' },
    { letter: 'L', answer: 'lavadora', def: 'Máquina para lavar la ropa.', hy: 'լվացքի մեքենա', mode: 'empieza' },
    { letter: 'M', answer: 'madrugar', def: 'Levantarse muy temprano.', hy: 'վաղ արթնանալ', mode: 'empieza' },
    { letter: 'N', answer: 'nevar', def: 'Caer nieve.', hy: 'ձյուն գալ', mode: 'empieza' },
    { letter: 'Ñ', answer: 'otoño', def: 'Estación en la que caen las hojas.', hy: 'աշուն', mode: 'contiene' },
    { letter: 'O', answer: 'orgullosa', def: 'Contenta por algo que has logrado.', hy: 'հպարտ', mode: 'empieza' },
    { letter: 'P', answer: 'perderse', def: 'No saber dónde estás.', hy: 'մոլորվել', mode: 'empieza' },
    { letter: 'Q', answer: 'quedar', def: 'Verbo: citarse con amigos.', hy: 'հանդիպում պայմանավորվել', mode: 'empieza' },
    { letter: 'R', answer: 'reservar', def: 'Asegurar una habitación con antelación.', hy: 'ամրագրել', mode: 'empieza' },
    { letter: 'S', answer: 'sobremesa', def: 'Charla en la mesa después de comer.', hy: 'զրույց ճաշից հետո', mode: 'empieza' },
    { letter: 'T', answer: 'talla', def: 'Tamaño de una prenda de ropa.', hy: 'չափս', mode: 'empieza' },
    { letter: 'U', answer: 'urgente', def: 'Que hay que hacer inmediatamente.', hy: 'շտապ', mode: 'empieza' },
    { letter: 'V', answer: 'vuelo', def: 'Viaje en avión.', hy: 'թռիչք', mode: 'empieza' },
    { letter: 'X', answer: 'exposición', def: 'Muestra de arte en un museo.', hy: 'ցուցահանդես', mode: 'contiene' },
    { letter: 'Z', answer: 'zumo', def: 'Bebida de fruta exprimida.', hy: 'հյութ', mode: 'empieza' },
  ],
}

export interface CityClue {
  city: string
  clues: string[]
  hy: string
}
export const CITY_CLUES: CityClue[] = [
  { city: 'Madrid', hy: 'Մադրիդ', clues: ['Es la capital de España.', 'Aquí está el Museo del Prado.', 'Tiene un parque famoso: El Retiro.'] },
  { city: 'Barcelona', hy: 'Բարսելոնա', clues: ['Aquí se habla catalán y español.', 'Gaudí construyó aquí muchos edificios.', 'La Sagrada Familia está aquí.'] },
  { city: 'Valencia', hy: 'Վալենսիա', clues: ['Es famosa por sus naranjas.', 'Aquí nació la paella.', 'Tiene la Ciudad de las Artes y las Ciencias.'] },
  { city: 'Sevilla', hy: 'Սևիլիա', clues: ['Hace mucho calor en verano.', 'Su torre más famosa es la Giralda.', 'Es la capital de Andalucía.'] },
  { city: 'Málaga', hy: 'Մալագա', clues: ['Está en la Costa del Sol.', 'Picasso nació aquí.', 'Tiene playa y una alcazaba.'] },
  { city: 'Granada', hy: 'Գրանադա', clues: ['Está cerca de Sierra Nevada.', 'Aquí las tapas son gratis con la bebida.', 'Tiene la Alhambra.'] },
  { city: 'Bilbao', hy: 'Բիլբաո', clues: ['Está en el País Vasco.', 'Su ría tiene un puente moderno.', 'Allí está el Museo Guggenheim.'] },
  { city: 'París', hy: 'Փարիզ', clues: ['Es la capital de Francia.', 'El río Sena pasa por aquí.', 'Tiene una torre de hierro muy famosa.'] },
  { city: 'Roma', hy: 'Հռոմ', clues: ['Es la capital de Italia.', 'Se dice que todos los caminos llevan aquí.', 'Tiene el Coliseo.'] },
  { city: 'Lisboa', hy: 'Լիսաբոն', clues: ['Se habla portugués.', 'Sus tranvías amarillos son famosos.', 'Tiene la Torre de Belém.'] },
  { city: 'Buenos Aires', hy: 'Բուենոս Այրես', clues: ['Está en América del Sur.', 'Aquí dicen «vos» y bailan tango.', 'Tiene un obelisco en la avenida 9 de Julio.'] },
]
