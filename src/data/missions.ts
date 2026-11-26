import type { GameEvent, SceneId } from '../store'
import type { Level } from './phrases'

export interface Spawn {
  scene: SceneId
  id: string
  pos: [number, number]
  kind: 'suitcase' | 'puppy' | 'clue' | 'gift' | 'key' | 'letter' | 'treasure' | 'sign'
  es: string
  hy: string
  clue: { es: string; hy: string }
  riddle?: { q: string; hy: string; answers: string[] }
}

export interface MStep {
  es: string
  hy: string
  match: { type: GameEvent['type']; id?: string; min?: number; max?: number }
  spawn?: Spawn
}

export interface Mission {
  id: string
  chapter: number
  level: Level
  es: string
  hy: string
  desc: string
  descHy: string
  steps: MStep[]
  reward: { xp: number; euros: number }
}

export const CHAPTERS = [
  { n: 1, es: 'Mi casa', hy: 'Իմ տունը', icon: '🏠' },
  { n: 2, es: 'Mis amigos', hy: 'Իմ ընկերները', icon: '💬' },
  { n: 3, es: 'Deporte y baile', hy: 'Սպորտ և պար', icon: '💃' },
  { n: 4, es: 'Compras y cocina', hy: 'Գնումներ և խոհանոց', icon: '🛒' },
  { n: 5, es: 'Viajes por el mundo', hy: 'Ճանապարհորդություններ', icon: '✈️' },
  { n: 6, es: 'Misterios y retos', hy: 'Առեղծվածներ և մարտահրավերներ', icon: '🔍' },
]

const st = (type: GameEvent['type'], id: string | undefined, es: string, hy: string, extra: Partial<MStep> = {}): MStep => ({
  es, hy, match: { type, id }, ...extra,
})
const M = (id: string, chapter: number, level: Level, es: string, hy: string, desc: string, descHy: string, steps: MStep[], xp = 50, euros = 15): Mission => ({
  id, chapter, level, es, hy, desc, descHy, steps, reward: { xp, euros },
})

const spawn = (scene: SceneId, id: string, pos: [number, number], kind: Spawn['kind'], es: string, hy: string, clueEs: string, clueHy: string, riddle?: Spawn['riddle']): Spawn => ({
  scene, id, pos, kind, es, hy, clue: { es: clueEs, hy: clueHy }, riddle,
})

export const MISSIONS: Mission[] = [
  // ───── CAPÍTULO 1 ─────
  M('c1_bienvenida', 1, 'A1', '¡Bienvenida a casa!', 'Բարի գալուստ տուն', 'Mamá necesita ayuda. Habla con ella y haz las tareas.', 'Մայրիկին օգնություն է պետք։ Խոսիր նրա հետ և կատարիր գործերը։', [
    st('talk', 'mama_ayuda', 'Habla con mamá en el salón.', 'Խոսիր մայրիկի հետ հյուրասենյակում։'),
    st('chore', 'cama', 'Haz la cama en tu habitación.', 'Հավաքիր անկողինը քո սենյակում։'),
    st('chore', 'aspiradora', 'Pasa la aspiradora.', 'Փոշեկուլով մաքրիր։'),
  ], 40, 10),
  M('c1_manana', 1, 'A1', 'Una mañana productiva', 'Արդյունավետ առավոտ', 'Ordena tu habitación, riega las plantas y cuéntaselo a mamá.', 'Կարգի բեր սենյակդ, ջրիր բույսերը և պատմիր մայրիկին։', [
    st('chore', 'ordenar', 'Ordena la habitación.', 'Կարգի բեր սենյակը։'),
    st('chore', 'plantas', 'Riega las plantas del salón.', 'Ջրիր հյուրասենյակի բույսերը։'),
    st('talk', 'mama_revision', 'Habla con mamá: ¿lo has hecho todo?', 'Խոսիր մայրիկի հետ․ ամեն ինչ արե՞լ ես։'),
  ]),
  M('c1_desayuno', 1, 'A1', 'El desayuno perfecto', 'Կատարյալ նախաճաշ', 'Quieres hacer chocolate caliente, pero no hay cacao.', 'Ուզում ես տաք շոկոլադ պատրաստել, բայց կակաո չկա։', [
    st('enter', 'market', 'Ve al supermercado.', 'Գնա սուպերմարկետ։'),
    st('buy', 'cacao', 'Busca el cacao en la sección de dulces.', 'Գտիր կակաոն քաղցրավենիքի բաժնում։'),
    st('pay', undefined, 'Paga en la caja.', 'Վճարիր դրամարկղում։'),
    st('cook', 'chocolate', 'Prepara chocolate caliente en la cocina.', 'Պատրաստիր տաք շոկոլադ խոհանոցում։'),
  ]),
  M('c1_mascotas', 1, 'A1', 'Luna y Toby', 'Լունան և Թոբին', 'Tus mascotas necesitan atención.', 'Քո ընտանի կենդանիներին ուշադրություն է պետք։', [
    st('chore', 'gata', 'Cuida a Luna, la gata.', 'Խնամիր Լունային՝ կատվին։'),
    st('chore', 'perro', 'Juega con Toby, el perro.', 'Խաղա Թոբիի՝ շան հետ։'),
  ], 35, 5),
  M('c1_colada', 1, 'A1', 'Día de colada', 'Լվացքի օր', 'La ropa sucia se acumula…', 'Կեղտոտ հագուստը կուտակվում է…', [
    st('chore', 'lavadora', 'Pon la lavadora.', 'Միացրու լվացքի մեքենան։'),
    st('chore', 'basura', 'Saca la basura.', 'Դուրս տար աղբը։'),
  ], 35, 8),
  M('c1_papa', 1, 'A2', 'Charla con papá', 'Զրույց հայրիկի հետ', 'Papá quiere saber qué has hecho hoy.', 'Հայրիկն ուզում է իմանալ, թե ինչ ես արել այսօր։', [
    st('talk', 'papa_charla', 'Habla con papá en la cocina.', 'Խոսիր հայրիկի հետ խոհանոցում։'),
    st('diary', undefined, 'Escribe en tu diario qué has hecho hoy.', 'Գրիր օրագրումդ, թե ինչ ես արել այսօր։'),
  ]),
  M('c1_cena', 1, 'A2', 'Cena en familia', 'Ընտանեկան ընթրիք', 'Esta noche cocinas tú.', 'Այս երեկո դու ես պատրաստում։', [
    st('chore', 'mesa', 'Pon la mesa.', 'Սեղան գցիր։'),
    st('cook', 'tortilla', 'Prepara una tortilla española.', 'Պատրաստիր իսպանական տորտիլյա։'),
    st('chore', 'platos', 'Friega los platos después de cenar.', 'Ընթրիքից հետո լվա սպասքը։'),
  ], 60, 15),
  M('c1_decorar', 1, 'A1', 'Mi habitación, mi estilo', 'Իմ սենյակը, իմ ոճը', 'Compra algo bonito para tu casa.', 'Գնիր ինչ-որ գեղեցիկ բան տան համար։', [
    st('upgrade', undefined, 'Mejora tu casa (escritorio → «Mejorar mi casa»).', 'Բարելավիր տունդ (գրասեղան → «Mejorar mi casa»)։'),
  ], 40, 0),
  M('c1_invitar', 1, 'A2', 'Invitar a las amigas', 'Հրավիրել ընկերուհիներին', 'Organiza una tarde en casa con tus amigas.', 'Կազմակերպիր երեկո տանը ընկերուհիներիդ հետ։', [
    st('phone', undefined, 'Escribe un mensaje para invitar a una amiga (📱).', 'Գրիր հաղորդագրություն ընկերուհուն հրավիրելու համար (📱)։'),
    st('chore', 'ordenar', 'Ordena la habitación antes de que lleguen.', 'Կարգի բեր սենյակը, մինչև նրանք գան։'),
    st('cook', 'batido', 'Prepara batidos de frutas.', 'Պատրաստիր մրգային կոկտեյլներ։'),
  ], 60, 10),
  M('c1_llaves', 1, 'A2', '¿Dónde están las llaves?', 'Որտե՞ղ են բանալիները', 'Papá no encuentra sus llaves. Sigue las pistas.', 'Հայրիկը չի գտնում իր բանալիները։ Հետևիր հուշումներին։', [
    st('find', 'nota_llaves', 'Mira la nota que hay en tu escritorio.', 'Նայիր գրասեղանիդ վրայի գրությունը։', {
      spawn: spawn('home', 'nota_llaves', [-6, -2.5], 'letter', 'una nota', 'գրություն', 'Papá: «Las dejé donde Luna duerme la siesta… o eso creo».', 'Հայրիկ․ «Թողել եմ այնտեղ, որտեղ Լունան ցերեկը քնում է… կարծեմ»։', { q: '¿Dónde duerme la siesta Luna, la gata?', hy: 'Որտե՞ղ է Լունան ցերեկը քնում։', answers: ['sofá', 'sofa', 'en el sofá', 'el sofá'] }),
    }),
    st('find', 'llaves', 'Busca las llaves junto al sofá.', 'Փնտրիր բանալիները բազմոցի մոտ։', {
      spawn: spawn('home', 'llaves', [1.5, -4.2], 'key', 'las llaves de papá', 'հայրիկի բանալիները', '¡Aquí están! Debajo del cojín del sofá.', 'Ահա՛։ Բազմոցի բարձի տակ։'),
    }),
  ], 50, 10),
  // ───── CAPÍTULO 2 ─────
  M('c2_lucia', 2, 'A1', 'Planes con Lucía', 'Ծրագրեր Լուսիայի հետ', 'Lucía está en el parque. ¡Hace mucho que no la ves!', 'Լուսիան այգում է։ Վաղուց չես տեսել նրան։', [
    st('talk', 'lucia_plan', 'Busca a Lucía en el parque y habla con ella.', 'Գտիր Լուսիային այգում և խոսիր նրա հետ։'),
  ], 40, 5),
  M('c2_sofia', 2, 'A2', 'La noticia de Sofía', 'Սոֆիայի նորությունը', 'Sofía te espera delante del centro comercial.', 'Սոֆիան քեզ սպասում է առևտրի կենտրոնի մոտ։', [
    st('talk', 'sofia_moda', 'Habla con Sofía.', 'Խոսիր Սոֆիայի հետ։'),
  ], 40, 5),
  M('c2_valentina', 2, 'B1', 'Una amiga de Argentina', 'Ընկերուհի Արգենտինայից', 'Valentina está en el café leyendo.', 'Վալենտինան սրճարանում է, կարդում է։', [
    st('talk', 'valentina_libros', 'Habla con Valentina en el café.', 'Խոսիր Վալենտինայի հետ սրճարանում։'),
  ], 45, 5),
  M('c2_diego', 2, 'A2', 'Pareja de tenis', 'Թենիսի զույգ', 'Diego necesita pareja para el torneo de tenis.', 'Դիեգոյին զույգ է պետք թենիսի մրցաշարի համար։', [
    st('talk', 'diego_deporte', 'Habla con Diego cerca del centro deportivo.', 'Խոսիր Դիեգոյի հետ մարզական կենտրոնի մոտ։'),
    st('sport', 'tenis', 'Entrena tenis en el centro deportivo.', 'Մարզվիր թենիսով մարզական կենտրոնում։'),
  ]),
  M('c2_cine', 2, 'A2', 'Tarde de cine', 'Կինոյի երեկո', 'Queda con una amiga para ir al cine.', 'Պայմանավորվիր ընկերուհուդ հետ կինո գնալու համար։', [
    st('phone', undefined, 'Escribe a una amiga para quedar (📱).', 'Գրիր ընկերուհուդ՝ հանդիպելու համար (📱)։'),
    st('visit', 'cine', 'Ve al cine Lumière.', 'Գնա «Լյումիեր» կինոթատրոն։'),
    st('diary', undefined, 'Escribe en el diario qué tal fue la peli.', 'Գրիր օրագրում, թե ինչպես էր ֆիլմը։'),
  ]),
  M('c2_cumple', 2, 'A2', 'Sorpresa para Valentina', 'Անակնկալ Վալենտինայի համար', 'Es el cumpleaños de Valentina. ¡Preparadle una sorpresa!', 'Վալենտինայի ծննդյան օրն է։ Անակնկալ պատրաստեք։', [
    st('find', 'globos', 'Recoge los globos que Sofía dejó en la plaza.', 'Վերցրու այն փուչիկները, որ Սոֆիան թողել է հրապարակում։', {
      spawn: spawn('city', 'globos', [5, -6], 'gift', 'globos de colores', 'գունավոր փուչիկներ', 'Una nota: «¡Para la fiesta! ¿Qué le compramos? Tú haces el postre». — Sofía', 'Գրություն․ «Երեկույթի համար։ Ի՞նչ գնենք։ Դու պատրաստիր աղանդերը»։ — Սոֆիա'),
    }),
    st('cook', 'flan', 'Prepara un flan casero como postre.', 'Աղանդերի համար պատրաստիր տնական ֆլան։'),
    st('outfit', 'fiesta', 'Vístete para una fiesta (armario).', 'Հագնվիր երեկույթի համար (պահարան)։'),
  ], 70, 15),
  M('c2_helado', 2, 'B1', 'Historias en la plaza', 'Պատմություններ հրապարակում', 'Doña Pilar, tu vecina, siempre tiene historias interesantes.', 'Դոնյա Պիլարը՝ քո հարևանուհին, միշտ հետաքրքիր պատմություններ ունի։', [
    st('visit', 'heladeria', 'Compra un helado en el quiosco de la plaza.', 'Պաղպաղակ գնիր հրապարակի կրպակից։'),
    st('talk', 'abuela_historia', 'Habla con Doña Pilar en el banco de la plaza.', 'Խոսիր Դոնյա Պիլարի հետ հրապարակի նստարանին։'),
  ]),
  M('c2_turista', 2, 'A2', 'Ayuda a un turista', 'Օգնիր զբոսաշրջիկին', 'Un turista está perdido cerca del supermercado.', 'Մի զբոսաշրջիկ մոլորվել է սուպերմարկետի մոտ։', [
    st('talk', 'turista_hotel', 'Habla con el turista y explícale el camino.', 'Խոսիր զբոսաշրջիկի հետ և բացատրիր ճանապարհը։'),
    st('find', 'hotel_rosa', 'Comprueba que el Hotel Rosa está donde dijiste.', 'Ստուգիր, որ «Ռոզա» հյուրանոցը այնտեղ է, որտեղ ասացիր։', {
      spawn: spawn('city', 'hotel_rosa', [34, 6], 'sign', 'cartel del Hotel Rosa', '«Ռոզա» հյուրանոցի ցուցանակ', 'Hotel Rosa ★★★ — Recepción 24 horas.', '«Ռոզա» հյուրանոց ★★★ — Ընդունարանը՝ 24 ժամ։'),
    }),
  ], 60, 10),
  M('c2_perrito', 2, 'A2', 'El perrito perdido', 'Կորած շնիկը', 'Un cachorro se ha perdido en el barrio.', 'Մի շնիկ մոլորվել է թաղամասում։', [
    st('talk', 'policia_perrito', 'Habla con el agente Ruiz en la plaza.', 'Խոսիր գործակալ Ռուիսի հետ հրապարակում։'),
    st('find', 'pista_perro', 'Busca pistas cerca del quiosco de helados.', 'Հուշումներ փնտրիր պաղպաղակի կրպակի մոտ։', {
      spawn: spawn('city', 'pista_perro', [-7, 9], 'clue', 'huellas de perrito', 'շնիկի հետքեր', 'Hay huellas pequeñas y un poco de helado en el suelo. Van hacia el parque…', 'Գետնին փոքր հետքեր կան և մի քիչ պաղպաղակ։ Գնում են դեպի այգի…', { q: '¿Hacia dónde van las huellas?', hy: 'Ո՞ւր են տանում հետքերը։', answers: ['parque', 'al parque', 'hacia el parque', 'el parque'] }),
    }),
    st('find', 'perrito', 'Encuentra al perrito en el parque.', 'Գտիր շնիկին այգում։', {
      spawn: spawn('city', 'perrito', [-32, 46], 'puppy', 'el cachorro', 'շնիկը', '¡Guau! El perrito está escondido detrás de un árbol. Está bien.', 'Հաֆ։ Շնիկը թաքնվել է ծառի հետևում։ Նա լավ է։'),
    }),
  ], 80, 20),
  M('c2_telefono', 2, 'A2', 'Una llamada importante', 'Կարևոր զանգ', 'Practica conversaciones por teléfono.', 'Պարապիր հեռախոսային զրույցներ։', [
    st('phone', undefined, 'Envía un mensaje a un amigo.', 'Հաղորդագրություն ուղարկիր ընկերոջդ։'),
    st('minigame', 'continuar', 'Juega a «Continúa el diálogo».', 'Խաղա «Շարունակիր երկխոսությունը»։'),
  ]),
  // ───── CAPÍTULO 3 ─────
  M('c3_profe', 3, 'A1', 'La profe Elena', 'Ուսուցչուհի Ելենան', 'Conoce a tu entrenadora de baile.', 'Ծանոթացիր պարի մարզչուհուդ հետ։', [
    st('enter', 'sport', 'Entra en el centro deportivo.', 'Մտիր մարզական կենտրոն։'),
    st('talk', 'elena_clase', 'Habla con la profe Elena.', 'Խոսիր ուսուցչուհի Ելենայի հետ։'),
    { es: 'Baila salsa (mínimo 50 puntos).', hy: 'Պարիր սալսա (առնվազն 50 միավոր)։', match: { type: 'dance', id: 'salsa', min: 50 } },
  ]),
  M('c3_flamenco', 3, 'A2', 'Pasión flamenca', 'Ֆլամենկոյի կիրք', 'El flamenco tiene su propio compás. ¿Puedes seguirlo?', 'Ֆլամենկոն ունի իր սեփական ռիթմը։ Կկարողանա՞ս հետևել։', [
    { es: 'Baila flamenco (mínimo 60 puntos).', hy: 'Պարիր ֆլամենկո (առնվազն 60 միավոր)։', match: { type: 'dance', id: 'flamenco', min: 60 } },
  ], 50, 10),
  M('c3_bachata', 3, 'A2', 'Ritmo de bachata', 'Բաչատայի ռիթմ', 'La bachata es romántica y tranquila.', 'Բաչատան ռոմանտիկ է և հանգիստ։', [
    { es: 'Baila bachata (mínimo 60 puntos).', hy: 'Պարիր բաչատա (առնվազն 60 միավոր)։', match: { type: 'dance', id: 'bachata', min: 60 } },
  ], 50, 10),
  M('c3_hiphop', 3, 'A2', 'Hip-hop urbano', 'Քաղաքային հիփ-հոփ', 'Un estilo con mucha energía.', 'Շատ էներգիայով ոճ։', [
    { es: 'Baila hip-hop (mínimo 60 puntos).', hy: 'Պարիր հիփ-հոփ (առնվազն 60 միավոր)։', match: { type: 'dance', id: 'hiphop', min: 60 } },
  ], 50, 10),
  M('c3_yoga', 3, 'A1', 'Cuerpo y mente', 'Մարմին և միտք', 'Yoga y fitness para estar en forma.', 'Յոգա և ֆիթնես՝ լավ մարզավիճակի համար։', [
    st('sport', 'yoga', 'Haz una clase de yoga.', 'Մասնակցիր յոգայի դասի։'),
    st('sport', 'fitness', 'Entrena en la zona de fitness.', 'Մարզվիր ֆիթնես գոտում։'),
  ]),
  M('c3_agua', 3, 'A2', 'Agua y ruedas', 'Ջուր և անիվներ', 'Nadar y montar en bici.', 'Լողալ և հեծանիվ քշել։', [
    st('sport', 'natacion', 'Nada en la piscina.', 'Լողա լողավազանում։'),
    st('sport', 'bici', 'Alquila una bici y da un paseo por la ciudad.', 'Վարձիր հեծանիվ և զբոսնիր քաղաքում։'),
  ]),
  M('c3_concurso', 3, 'B1', 'El gran concurso de baile', 'Պարային մեծ մրցույթ', '¡Este es tu momento! Prepárate y gana.', 'Սա քո պահն է։ Պատրաստվիր և հաղթիր։', [
    st('outfit', 'baile', 'Elige un look para el concurso de baile.', 'Ընտրիր կերպար պարային մրցույթի համար։'),
    { es: 'Gana el concurso de baile (mínimo 70 puntos).', hy: 'Հաղթիր պարային մրցույթում (առնվազն 70 միավոր)։', match: { type: 'dance', id: 'concurso', min: 70 } },
  ], 120, 50),
  M('c3_estudio', 3, 'B1', 'Mi propia escuela de baile', 'Իմ սեփական պարի դպրոցը', 'Sueñas con tener tu propio estudio. ¡Empieza en casa!', 'Երազում ես քո սեփական ստուդիայի մասին։ Սկսիր տանից։', [
    st('upgrade', 'espejo_baile', 'Compra un espejo de baile para casa.', 'Գնիր պարի հայելի տան համար։'),
    { es: 'Baila danza contemporánea (mínimo 60).', hy: 'Պարիր ժամանակակից պար (առնվազն 60)։', match: { type: 'dance', id: 'contemporaneo', min: 60 } },
    st('minigame', 'ritmo', 'Practica con «Ritmo de baile».', 'Պարապիր «Պարի ռիթմ» խաղով։'),
  ], 120, 30),
  // ───── CAPÍTULO 4 ─────
  M('c4_lista', 4, 'A1', 'La lista de la compra', 'Գնումների ցուցակ', 'Mamá te ha dado una lista.', 'Մայրիկը քեզ ցուցակ է տվել։', [
    st('buy', 'tomates', 'Compra tomates.', 'Գնիր լոլիկ։'),
    st('buy', 'leche', 'Compra leche.', 'Գնիր կաթ։'),
    st('buy', 'pan', 'Compra una barra de pan.', 'Գնիր մեկ բագետ։'),
    st('pay', undefined, 'Paga en la caja.', 'Վճարիր դրամարկղում։'),
  ]),
  M('c4_presupuesto', 4, 'A2', 'Solo 10 euros', 'Միայն 10 եվրո', 'Compra todo lo necesario para una ensalada gastando menos de 10 €.', 'Գնիր աղցանի համար անհրաժեշտ ամեն ինչ՝ ծախսելով 10 €-ից պակաս։', [
    st('buy', 'lechuga', 'Compra lechuga.', 'Գնիր հազար։'),
    st('buy', 'pepino', 'Compra pepino.', 'Գնիր վարունգ։'),
    { es: 'Paga menos de 10 € en total.', hy: 'Վճարիր ընդհանուր 10 €-ից պակաս։', match: { type: 'pay', max: 10 } },
  ], 60, 5),
  M('c4_ensalada', 4, 'A1', 'Ensalada fresca', 'Թարմ աղցան', 'Prepara una ensalada mediterránea.', 'Պատրաստիր միջերկրածովյան աղցան։', [
    st('cook', 'ensalada', 'Cocina la ensalada.', 'Պատրաստիր աղցանը։'),
  ], 40, 5),
  M('c4_paella', 4, 'B1', 'Paella de domingo', 'Կիրակնօրյա պաելյա', 'La receta más famosa de Valencia.', 'Վալենսիայի ամենահայտնի բաղադրատոմսը։', [
    st('buy', 'arroz', 'Compra arroz bomba.', 'Գնիր բոմբա բրինձ։'),
    st('buy', 'azafran', 'Compra azafrán.', 'Գնիր շաֆրան։'),
    st('buy', 'pollo', 'Compra pollo.', 'Գնիր հավ։'),
    st('cook', 'paella', 'Cocina la paella.', 'Պատրաստիր պաելյան։'),
  ], 90, 15),
  M('c4_pizza', 4, 'A2', 'Noche de pizza', 'Պիցցայի երեկո', 'Pizza casera con tus amigas.', 'Տնական պիցցա ընկերուհիներիդ հետ։', [
    st('buy', 'masa_pizza', 'Compra masa de pizza.', 'Գնիր պիցցայի խմոր։'),
    st('buy', 'mozzarella', 'Compra mozzarella.', 'Գնիր մոցարելլա։'),
    st('cook', 'pizza', 'Hornea la pizza.', 'Թխիր պիցցան։'),
  ]),
  M('c4_crepes', 4, 'A2', 'Crepes de fresa', 'Ելակով բլիթներ', 'Un desayuno especial.', 'Հատուկ նախաճաշ։', [
    st('cook', 'crepes', 'Prepara crepes con fresas.', 'Պատրաստիր ելակով բլիթներ։'),
  ], 45, 5),
  M('c4_batido', 4, 'A1', 'Batido energético', 'Էներգետիկ կոկտեյլ', 'Después de bailar necesitas energía.', 'Պարելուց հետո էներգիա է պետք։', [
    st('cook', 'batido', 'Prepara un batido de frutas.', 'Պատրաստիր մրգային կոկտեյլ։'),
  ], 35, 5),
  M('c4_moda', 4, 'A2', 'Un look para cada ocasión', 'Կերպար ամեն առիթի համար', 'Sofía te reta: crea looks para diferentes planes.', 'Սոֆիան քեզ մարտահրավեր է նետում՝ ստեղծիր կերպարներ տարբեր ծրագրերի համար։', [
    st('outfit', 'amigas', 'Crea un look para quedar con amigas.', 'Ստեղծիր կերպար ընկերուհիների հետ հանդիպման համար։'),
    st('outfit', 'viaje', 'Crea un look para viajar.', 'Ստեղծիր կերպար ճանապարհորդության համար։'),
  ]),
  M('c4_talla', 4, 'A2', 'En el probador', 'Հանդերձարանում', 'Compra ropa nueva en el centro comercial.', 'Գնիր նոր հագուստ առևտրի կենտրոնում։', [
    st('talk', 'dependienta_moda', 'Habla con la dependienta.', 'Խոսիր վաճառողուհու հետ։'),
    st('buy', 'ropa', 'Compra una prenda nueva.', 'Գնիր նոր հագուստ։'),
  ]),
  M('c4_concurso_cocina', 4, 'B1', 'Concurso de cocina', 'Խոհարարական մրցույթ', 'Demuestra que sabes seguir recetas en español.', 'Ցույց տուր, որ կարողանում ես հետևել բաղադրատոմսերին իսպաներենով։', [
    { es: 'Gana el concurso de cocina (mín. 60).', hy: 'Հաղթիր խոհարարական մրցույթում (առնվազն 60)։', match: { type: 'minigame', id: 'cocina', min: 60 } },
  ], 70, 20),
  // ───── CAPÍTULO 5 ─────
  M('c5_billete', 5, 'A2', 'Mi primer billete', 'Իմ առաջին տոմսը', 'Ve al aeropuerto y compra un billete.', 'Գնա օդանավակայան և գնիր տոմս։', [
    st('enter', 'airport', 'Ve al aeropuerto.', 'Գնա օդանավակայան։'),
    st('ticket', undefined, 'Compra un billete en el mostrador.', 'Տոմս գնիր վաճառասեղանի մոտ։'),
  ], 40, 0),
  M('c5_maleta', 5, 'A2', 'La maleta y el tiempo', 'Ճամպրուկը և եղանակը', 'Mira la previsión del tiempo y haz la maleta.', 'Նայիր եղանակի կանխատեսումը և հավաքիր ճամպրուկը։', [
    st('pack', undefined, 'Haz la maleta según el tiempo del destino.', 'Հավաքիր ճամպրուկը՝ ըստ նպատակակետի եղանակի։'),
  ], 40, 5),
  M('c5_vuelo', 5, 'A2', '¡A volar!', 'Թռչե՜նք', 'Factura y sube al avión.', 'Գրանցվիր և նստիր ինքնաթիռ։', [
    st('talk', 'azafata_checkin', 'Factura en el mostrador de facturación.', 'Գրանցվիր գրանցման վաճառասեղանի մոտ։'),
    st('travel', undefined, 'Ve a la puerta de embarque y vuela.', 'Գնա նստեցման դարպաս և թռիր։'),
  ], 60, 0),
  M('c5_madrid', 5, 'A2', 'Madrid, capital', 'Մադրիդ՝ մայրաքաղաք', 'Arte y vida en la capital de España.', 'Արվեստ և կյանք Իսպանիայի մայրաքաղաքում։', [
    st('travel', 'madrid', 'Viaja a Madrid.', 'Ճանապարհորդիր Մադրիդ։'),
    st('museum', 'madrid', 'Visita el Museo del Prado.', 'Այցելիր Պրադո թանգարան։'),
    st('photo', 'madrid', 'Pide a alguien que te haga una foto en la Puerta de Alcalá.', 'Խնդրիր մեկին լուսանկարել քեզ Ալկալայի դարպասի մոտ։'),
  ], 90, 20),
  M('c5_barcelona', 5, 'A2', 'Organizar el viaje a Barcelona', 'Կազմակերպել ուղևորություն Բարսելոնա', 'Tú lo organizas todo: billete, maleta, hotel y metro.', 'Դու ես ամեն ինչ կազմակերպում՝ տոմս, ճամպրուկ, հյուրանոց և մետրո։', [
    st('ticket', 'barcelona', 'Compra un billete a Barcelona.', 'Գնիր տոմս դեպի Բարսելոնա։'),
    st('pack', 'barcelona', 'Haz la maleta para Barcelona.', 'Հավաքիր ճամպրուկը Բարսելոնայի համար։'),
    st('travel', 'barcelona', 'Vuela a Barcelona.', 'Թռիր Բարսելոնա։'),
    st('hotel', 'barcelona', 'Reserva una habitación en el hotel.', 'Ամրագրիր սենյակ հյուրանոցում։'),
    st('metro', 'barcelona', 'Coge el metro hasta la Boquería.', 'Մետրոյով գնա Բոկերիա։'),
  ], 130, 30),
  M('c5_valencia', 5, 'A2', 'Valencia y la paella', 'Վալենսիան և պաելյան', 'Sol, playa y naranjas.', 'Արև, լողափ և նարինջներ։', [
    st('travel', 'valencia', 'Viaja a Valencia.', 'Ճանապարհորդիր Վալենսիա։'),
    st('talk', 'local_charla', 'Habla con un valenciano.', 'Խոսիր մի վալենսիացու հետ։'),
    st('souvenir', 'valencia', 'Compra un recuerdo.', 'Գնիր հուշանվեր։'),
  ], 90, 15),
  M('c5_sevilla', 5, 'B1', 'Sevilla tiene un color especial', 'Սևիլիան հատուկ գույն ունի', 'La cuna del flamenco.', 'Ֆլամենկոյի բնօրրանը։', [
    st('travel', 'sevilla', 'Viaja a Sevilla.', 'Ճանապարհորդիր Սևիլիա։'),
    st('museum', 'sevilla', 'Visita el Museo del Baile Flamenco.', 'Այցելիր ֆլամենկոյի թանգարան։'),
    { es: 'Baila flamenco (mín. 65) en un tablao de Sevilla.', hy: 'Պարիր ֆլամենկո (առնվազն 65) Սևիլիայի տաբլաոյում։', match: { type: 'dance', id: 'flamenco', min: 65 } },
  ], 100, 20),
  M('c5_malaga', 5, 'A2', 'Málaga y Picasso', 'Մալագան և Պիկասոն', 'Playa y arte en la Costa del Sol.', 'Լողափ և արվեստ Արևի ափին։', [
    st('travel', 'malaga', 'Viaja a Málaga.', 'Ճանապարհորդիր Մալագա։'),
    st('metro', 'malaga', 'Coge el autobús al Museo Picasso.', 'Ավտոբուսով գնա Պիկասոյի թանգարան։'),
    st('museum', 'malaga', 'Visita el Museo Picasso.', 'Այցելիր Պիկասոյի թանգարան։'),
  ], 90, 15),
  M('c5_granada', 5, 'B1', 'La magia de la Alhambra', 'Ալհամբրայի կախարդանքը', 'Un palacio de cuento.', 'Հեքիաթային պալատ։', [
    st('travel', 'granada', 'Viaja a Granada.', 'Ճանապարհորդիր Գրանադա։'),
    st('museum', 'granada', 'Visita los Palacios Nazaríes.', 'Այցելիր Նասրիդյան պալատները։'),
    st('photo', 'granada', 'Hazte una foto con la Alhambra.', 'Լուսանկարվիր Ալհամբրայի հետ։'),
  ], 100, 20),
  M('c5_bilbao', 5, 'B1', 'Bilbao bajo la lluvia', 'Բիլբաոն անձրևի տակ', 'En Bilbao llueve mucho. ¡Prepárate!', 'Բիլբաոյում հաճախ է անձրև գալիս։ Պատրաստվիր։', [
    st('pack', 'bilbao', 'Haz la maleta para la lluvia de Bilbao.', 'Հավաքիր ճամպրուկը Բիլբաոյի անձրևի համար։'),
    st('travel', 'bilbao', 'Viaja a Bilbao.', 'Ճանապարհորդիր Բիլբաո։'),
    st('museum', 'bilbao', 'Visita el Guggenheim.', 'Այցելիր Գուգենհայմ։'),
  ], 100, 20),
  M('c5_paris', 5, 'B1', 'Una española en París', 'Իսպանուհի Փարիզում', 'Usa tu español también en Francia.', 'Օգտագործիր իսպաներենդ նաև Ֆրանսիայում։', [
    st('travel', 'paris', 'Viaja a París.', 'Ճանապարհորդիր Փարիզ։'),
    st('photo', 'paris', 'Foto con la Torre Eiffel.', 'Լուսանկար Էյֆելյան աշտարակի հետ։'),
    st('souvenir', 'paris', 'Compra un recuerdo.', 'Գնիր հուշանվեր։'),
  ], 100, 20),
  M('c5_roma', 5, 'B1', 'Todos los caminos llevan a Roma', 'Բոլոր ճանապարհները տանում են Հռոմ', 'Historia antigua en cada esquina.', 'Հին պատմություն ամեն անկյունում։', [
    st('travel', 'roma', 'Viaja a Roma.', 'Ճանապարհորդիր Հռոմ։'),
    st('metro', 'roma', 'Coge el metro hasta el Coliseo.', 'Մետրոյով գնա Կոլիզեում։'),
    st('museum', 'roma', 'Visita los Museos Vaticanos.', 'Այցելիր Վատիկանի թանգարանները։'),
  ], 100, 20),
  M('c5_lisboa', 5, 'B1', 'Lisboa y sus tranvías', 'Լիսաբոնը և իր տրամվայները', 'La ciudad de las siete colinas.', 'Յոթ բլուրների քաղաքը։', [
    st('travel', 'lisboa', 'Viaja a Lisboa.', 'Ճանապարհորդիր Լիսաբոն։'),
    st('metro', 'lisboa', 'Coge el tranvía 28.', 'Նստիր 28-րդ տրամվայը։'),
    st('souvenir', 'lisboa', 'Compra un recuerdo portugués.', 'Գնիր պորտուգալական հուշանվեր։'),
  ], 100, 20),
  M('c5_buenosaires', 5, 'B2', 'Al otro lado del océano', 'Օվկիանոսի մյուս կողմում', 'Buenos Aires: tango, «vos» y mate.', 'Բուենոս Այրես՝ տանգո, «vos» և մատե։', [
    st('travel', 'buenosaires', 'Viaja a Buenos Aires.', 'Ճանապարհորդիր Բուենոս Այրես։'),
    st('hotel', 'buenosaires', 'Reserva un hotel en San Telmo.', 'Ամրագրիր հյուրանոց Սան Տելմոյում։'),
    st('talk', 'local_charla', 'Charla con una porteña.', 'Զրուցիր տեղացի աղջկա հետ։'),
  ], 150, 40),
  M('c5_maleta_perdida', 5, 'A2', 'La maleta perdida', 'Կորած ճամպրուկը', '¡Tu maleta no ha llegado! Ve a objetos perdidos.', 'Ճամպրուկդ չի հասել։ Գնա կորած իրերի գրասենյակ։', [
    st('talk', 'objetos_perdidos', 'Habla con la oficina de objetos perdidos.', 'Խոսիր կորած իրերի գրասենյակի հետ։'),
    st('find', 'maleta_perdida', 'Busca tu maleta rosa en la cinta 3.', 'Փնտրիր վարդագույն ճամպրուկդ 3-րդ ժապավենի վրա։', {
      spawn: spawn('airport', 'maleta_perdida', [10, 5], 'suitcase', 'tu maleta rosa', 'քո վարդագույն ճամպրուկը', '¡Es tu maleta! Tiene la cinta lila y tu nombre: GAYANE.', 'Սա քո ճամպրուկն է։ Ունի յասամանագույն ժապավեն և քո անունը՝ ԳԱՅԱՆԵ։', { q: '¿De qué color es la cinta de tu maleta?', hy: 'Ի՞նչ գույնի է ճամպրուկիդ ժապավենը։', answers: ['lila', 'es lila', 'morada'] }),
    }),
  ], 70, 15),
  M('c5_solo_espanol', 5, 'B1', 'Un día solo en español', 'Մի օր միայն իսպաներենով', 'En una ciudad desconocida, habla solo español todo el día.', 'Անծանոթ քաղաքում ամբողջ օրը խոսիր միայն իսպաներեն։', [
    st('hotel', undefined, 'Reserva un hotel en cualquier ciudad.', 'Ամրագրիր հյուրանոց ցանկացած քաղաքում։'),
    st('metro', undefined, 'Usa el transporte público.', 'Օգտվիր հասարակական տրանսպորտից։'),
    st('museum', undefined, 'Visita un museo.', 'Այցելիր թանգարան։'),
    st('photo', undefined, 'Pide una foto a alguien.', 'Խնդրիր մեկին լուսանկարել քեզ։'),
  ], 150, 30),
  // ───── CAPÍTULO 6 ─────
  M('c6_secreto', 6, 'B1', 'El lugar secreto', 'Գաղտնի վայրը', 'Alguien ha dejado un mensaje misterioso en la fuente de la plaza.', 'Ինչ-որ մեկը խորհրդավոր հաղորդագրություն է թողել հրապարակի շատրվանի մոտ։', [
    st('find', 'pista1', 'Lee el mensaje de la fuente.', 'Կարդա շատրվանի մոտի հաղորդագրությունը։', {
      spawn: spawn('city', 'pista1', [0, 4], 'letter', 'un mensaje misterioso', 'խորհրդավոր հաղորդագրություն', '«Si quieres el tesoro encontrar, ve donde la gente va a comprar vestidos y zapatos».', '«Եթե ուզում ես գանձը գտնել, գնա այնտեղ, որտեղ մարդիկ զգեստներ և կոշիկներ են գնում»։', { q: '¿Qué lugar es?', hy: 'Ո՞ր վայրն է։', answers: ['centro comercial', 'el centro comercial', 'la tienda de ropa', 'tienda', 'el centro'] }),
    }),
    st('find', 'pista2', 'Busca la segunda pista en la puerta del centro comercial.', 'Փնտրիր երկրորդ հուշումը առևտրի կենտրոնի դռան մոտ։', {
      spawn: spawn('city', 'pista2', [11, -9], 'clue', 'una segunda nota', 'երկրորդ գրություն', '«Bien hecho. Ahora ve al lugar donde se entrena, se baila y se nada».', '«Լավ է։ Հիմա գնա այնտեղ, որտեղ մարզվում են, պարում և լողում»։', { q: '¿Adónde tienes que ir ahora?', hy: 'Ո՞ւր պետք է գնաս հիմա։', answers: ['centro deportivo', 'al centro deportivo', 'el centro deportivo', 'gimnasio', 'polideportivo'] }),
    }),
    st('find', 'pista3', 'Busca la tercera pista frente al centro deportivo.', 'Փնտրիր երրորդ հուշումը մարզական կենտրոնի դիմաց։', {
      spawn: spawn('city', 'pista3', [-10, -26], 'clue', 'una tercera nota', 'երրորդ գրություն', '«Casi lo tienes. El tesoro está donde los árboles dan sombra y los niños juegan».', '«Գրեթե գտար։ Գանձն այնտեղ է, որտեղ ծառերը ստվեր են տալիս, և երեխաները խաղում են»։', { q: '¿Dónde está el tesoro?', hy: 'Որտե՞ղ է գանձը։', answers: ['parque', 'en el parque', 'el parque'] }),
    }),
    st('find', 'tesoro', 'Encuentra el tesoro en el parque.', 'Գտիր գանձն այգում։', {
      spawn: spawn('city', 'tesoro', [-22, 50], 'treasure', 'un cofre', 'սնդուկ', '¡El tesoro! Dentro hay una pulsera antigua y una nota: «Para quien aprende con el corazón».', 'Գանձը։ Ներսում հին ապարանջան կա և գրություն․ «Նրան, ով սովորում է սրտով»։'),
    }),
  ], 150, 50),
  M('c6_misterio', 6, 'B2', 'El misterio de la ciudad antigua', 'Հին քաղաքի առեղծվածը', 'Una carta antigua escondida en Granada…', 'Հին նամակ՝ թաքցված Գրանադայում…', [
    st('travel', 'granada', 'Viaja a Granada.', 'Ճանապարհորդիր Գրանադա։'),
    st('find', 'carta_antigua', 'Busca la carta antigua cerca de la Alhambra.', 'Փնտրիր հին նամակը Ալհամբրայի մոտ։', {
      spawn: spawn('travel:granada', 'carta_antigua', [6, -10], 'letter', 'una carta antigua', 'հին նամակ', '«Si hubieras llegado antes, habrías visto al sultán. Su secreto está en las palabras»', '«Եթե ավելի շուտ գայիր, սուլթանին կտեսնեիր։ Նրա գաղտնիքը բառերի մեջ է»', { q: 'Completa: «Si hubieras llegado antes, ___ visto al sultán».', hy: 'Լրացրու բաց թողածը։', answers: ['habrías', 'habrias'] }),
    }),
    { es: 'Resuelve el «Detective de palabras».', hy: 'Լուծիր «Բառերի խուզարկու»-ն։', match: { type: 'minigame', id: 'detective' } },
  ], 160, 40),
  M('c6_escape', 6, 'B1', 'Escape Room español', 'Իսպանական Escape Room', 'Estás encerrada. Solo el español te puede sacar de aquí.', 'Դու փակված ես։ Միայն իսպաներենը կարող է քեզ դուրս հանել։', [
    { es: 'Escapa de la habitación.', hy: 'Փախիր սենյակից։', match: { type: 'minigame', id: 'escape' } },
  ], 100, 25),
  M('c6_millonaria', 6, 'B1', '¿Quién quiere ser millonaria?', 'Ո՞վ է ուզում միլիոնատեր դառնալ', 'Llega lo más lejos posible en el concurso.', 'Հասիր որքան հնարավոր է հեռու մրցույթում։', [
    { es: 'Consigue al menos 60 puntos.', hy: 'Հավաքիր առնվազն 60 միավոր։', match: { type: 'minigame', id: 'millonario', min: 60 } },
  ], 100, 30),
  M('c6_pasapalabra', 6, 'A2', 'El rosco de Pasapalabra', 'Պասապալաբրայի շրջանը', 'Completa el rosco de letras.', 'Լրացրու տառերի շրջանը։', [
    { es: 'Juega a Pasapalabra (mín. 50).', hy: 'Խաղա Պասապալաբրա (առնվազն 50)։', match: { type: 'minigame', id: 'pasapalabra', min: 50 } },
  ], 90, 20),
  M('c6_final', 6, 'B2', 'La gran final', 'Մեծ եզրափակիչ', 'Demuestra todo lo que has aprendido.', 'Ցույց տուր այն ամենը, ինչ սովորել ես։', [
    { es: 'Completa el Maratón de gramática (mín. 70).', hy: 'Ավարտիր քերականական մարաթոնը (առնվազն 70)։', match: { type: 'minigame', id: 'maraton', min: 70 } },
    { es: 'Gana el concurso de baile con 85 puntos.', hy: 'Հաղթիր պարային մրցույթում 85 միավորով։', match: { type: 'dance', id: 'concurso', min: 85 } },
    st('diary', undefined, 'Escribe en tu diario: ¿qué habría pasado si hubieras tomado otra decisión?', 'Գրիր օրագրումդ՝ ի՞նչ կլիներ, եթե այլ որոշում կայացնեիր։'),
  ], 300, 100),
]

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id)

export const DAILY_POOL = [
  { id: 'd_chore', es: 'Haz una tarea de casa', hy: 'Կատարիր տնային գործ', match: { type: 'chore' as const } },
  { id: 'd_cook', es: 'Cocina una receta', hy: 'Պատրաստիր որևէ բաղադրատոմս', match: { type: 'cook' as const } },
  { id: 'd_dance', es: 'Baila un estilo', hy: 'Պարիր որևէ ոճ', match: { type: 'dance' as const } },
  { id: 'd_game', es: 'Juega a un minijuego', hy: 'Խաղա մինի-խաղ', match: { type: 'minigame' as const } },
  { id: 'd_diary', es: 'Escribe en tu diario', hy: 'Գրիր օրագրումդ', match: { type: 'diary' as const } },
  { id: 'd_talk', es: 'Habla con alguien', hy: 'Զրուցիր ինչ-որ մեկի հետ', match: { type: 'talk' as const } },
  { id: 'd_pay', es: 'Haz la compra', hy: 'Գնումներ կատարիր', match: { type: 'pay' as const } },
  { id: 'd_sport', es: 'Haz deporte', hy: 'Սպորտով զբաղվիր', match: { type: 'sport' as const } },
  { id: 'd_write', es: 'Practica escribiendo frases', hy: 'Պարապիր նախադասություններ գրելով', match: { type: 'write' as const } },
]
