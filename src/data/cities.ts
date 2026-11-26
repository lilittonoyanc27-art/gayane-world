export interface City {
  id: string
  name: string
  country: string
  flag: string
  hy: string
  price: number
  hours: string
  forecast: { es: string; hy: string; temp: number; kind: 'calor' | 'frio' | 'lluvia' | 'templado' }
  ground: string
  buildings: string[]
  accent: string
  sky: string
  landmark: { kind: string; es: string; desc: string; hy: string }
  hotel: { es: string; price: number }
  metro: { line: string; stops: string[]; target: number; place: string }
  museum: { es: string; items: { es: string; hy: string; color: string }[]; q: { q: string; options: string[]; answer: number; hy: string } }
  souvenirs: { id: string; es: string; hy: string; price: number; emoji: string }[]
  local: string // local NPC name
  greeting: string
  greetingHy: string
  map: [number, number] // position on travel map (percent)
  beach?: boolean
  river?: boolean
}

export const CITIES: City[] = [
  {
    id: 'madrid', name: 'Madrid', country: 'España', flag: '🇪🇸', hy: 'Մադրիդ', price: 60, hours: '1 h 10 min',
    forecast: { es: 'Soleado, 28 °C', hy: 'Արևոտ, 28 °C', temp: 28, kind: 'calor' },
    ground: '#e8d9c4', buildings: ['#f2e3cf', '#e9c9b4', '#f6efe5', '#d9b9a0'], accent: '#c0392b', sky: '#a9d3f5',
    landmark: { kind: 'puerta', es: 'Puerta de Alcalá', desc: 'Una puerta monumental del siglo XVIII en el centro de Madrid.', hy: 'XVIII դարի մոնումենտալ դարպաս Մադրիդի կենտրոնում։' },
    hotel: { es: 'Hotel Gran Vía', price: 70 },
    metro: { line: 'Línea 2', stops: ['Sol', 'Sevilla', 'Banco de España', 'Retiro', 'Príncipe de Vergara'], target: 3, place: 'el Parque del Retiro' },
    museum: { es: 'Museo del Prado', items: [
      { es: 'Las Meninas, de Velázquez (1656).', hy: 'Մենինաները, Վելասկես (1656)։', color: '#6b4f3a' },
      { es: 'El 3 de mayo, de Goya (1814).', hy: 'Մայիսի 3-ը, Գոյա (1814)։', color: '#3c3a2f' },
      { es: 'El jardín de las delicias, de El Bosco.', hy: 'Երկրային հաճույքների այգին, Բոսխ։', color: '#5a7a4e' },
    ], q: { q: '¿Quién pintó Las Meninas?', options: ['Goya', 'Velázquez', 'Picasso'], answer: 1, hy: 'Ո՞վ է նկարել «Մենինաները»։' } },
    souvenirs: [
      { id: 'abanico', es: 'abanico', hy: 'հովհար', price: 8, emoji: '🪭' },
      { id: 'oso_madrono', es: 'figura del Oso y el Madroño', hy: 'Արջի և ծառի արձանիկ', price: 12, emoji: '🐻' },
    ],
    local: 'Pablo', greeting: '¡Hola! Bienvenida a Madrid. ¿Es tu primera vez aquí?', greetingHy: 'Բարև։ Բարի գալուստ Մադրիդ։ Առաջին անգա՞մ ես այստեղ։',
    map: [38, 46],
  },
  {
    id: 'barcelona', name: 'Barcelona', country: 'España', flag: '🇪🇸', hy: 'Բարսելոնա', price: 65, hours: '1 h 20 min',
    forecast: { es: 'Sol y nubes, 25 °C', hy: 'Արև և ամպեր, 25 °C', temp: 25, kind: 'templado' },
    ground: '#efe1cf', buildings: ['#f3d9c6', '#e7c2a9', '#f8eee2', '#d8c3e8'], accent: '#e6a23c', sky: '#9fd0f2',
    landmark: { kind: 'sagrada', es: 'Sagrada Familia', desc: 'La basílica de Gaudí, en construcción desde 1882.', hy: 'Գաուդիի բազիլիկը, որը կառուցվում է 1882 թվականից։' },
    hotel: { es: 'Hotel Rambla', price: 80 },
    metro: { line: 'L3 (verde)', stops: ['Plaça de Catalunya', 'Liceu', 'Drassanes', 'Paral·lel', 'Poble Sec'], target: 1, place: 'el Mercado de la Boquería' },
    museum: { es: 'Museo Picasso', items: [
      { es: 'Ciencia y caridad, obra de juventud de Picasso.', hy: '«Գիտություն և գթություն», Պիկասոյի երիտասարդ տարիների գործը։', color: '#7c6b58' },
      { es: 'Serie Las Meninas, inspirada en Velázquez.', hy: '«Մենինաներ» շարքը՝ Վելասկեսից ոգեշնչված։', color: '#5d78a6' },
      { es: 'Cerámicas de colores de los años cincuenta.', hy: 'Հիսունականների գունավոր կերամիկա։', color: '#d9a441' },
    ], q: { q: '¿Qué arquitecto diseñó la Sagrada Familia?', options: ['Gaudí', 'Dalí', 'Miró'], answer: 0, hy: 'Ո՞ր ճարտարապետն է նախագծել Սագրադա Ֆամիլիան։' } },
    souvenirs: [
      { id: 'trencadis', es: 'lagartija de trencadís', hy: 'խճանկարային մողես', price: 10, emoji: '🦎' },
      { id: 'camiseta_bcn', es: 'camiseta de Barcelona', hy: 'Բարսելոնայի շապիկ', price: 15, emoji: '👕' },
    ],
    local: 'Núria', greeting: '¡Bon dia! Bueno, ¡buenos días! Aquí hablamos catalán y español.', greetingHy: 'Բարի առավոտ։ Այստեղ խոսում ենք կատալաներեն և իսպաներեն։',
    map: [56, 38], beach: true,
  },
  {
    id: 'valencia', name: 'Valencia', country: 'España', flag: '🇪🇸', hy: 'Վալենսիա', price: 55, hours: '1 h 05 min',
    forecast: { es: 'Mucho calor, 31 °C', hy: 'Շատ շոգ, 31 °C', temp: 31, kind: 'calor' },
    ground: '#f2e6d3', buildings: ['#fbf3e6', '#f1d9bd', '#e8eef7', '#f6d6c9'], accent: '#f39a2b', sky: '#9ad5f7',
    landmark: { kind: 'artes', es: 'Ciudad de las Artes y las Ciencias', desc: 'Un complejo futurista blanco junto a un lago azul.', hy: 'Ֆուտուրիստական սպիտակ համալիր կապույտ լճի մոտ։' },
    hotel: { es: 'Hotel Turia', price: 65 },
    metro: { line: 'Tranvía 4', stops: ['Pont de Fusta', 'Benimaclet', 'La Carrasca', 'Marina', 'Platja Malva-rosa'], target: 4, place: 'la playa de la Malvarrosa' },
    museum: { es: 'Museo de las Ciencias', items: [
      { es: 'Un péndulo de Foucault de 34 metros.', hy: '34 մետրանոց Ֆուկոյի ճոճանակ։', color: '#4a90c2' },
      { es: 'Una exposición sobre el ADN.', hy: 'Ցուցահանդես ԴՆԹ-ի մասին։', color: '#6ab47b' },
      { es: 'Un simulador del espacio.', hy: 'Տիեզերքի սիմուլյատոր։', color: '#2c3e70' },
    ], q: { q: '¿Qué plato nació en Valencia?', options: ['El gazpacho', 'La paella', 'El cocido'], answer: 1, hy: 'Ո՞ր ուտեստն է ծնվել Վալենսիայում։' } },
    souvenirs: [
      { id: 'fallas', es: 'ninot de las Fallas', hy: 'Ֆայաս տոնի արձանիկ', price: 9, emoji: '🎎' },
      { id: 'naranja_choc', es: 'naranjas de chocolate', hy: 'շոկոլադե նարինջներ', price: 6, emoji: '🍊' },
    ],
    local: 'Vicent', greeting: '¡Bienvenida a Valencia! ¿Has probado ya la paella de verdad?', greetingHy: 'Բարի գալուստ Վալենսիա։ Արդեն փորձե՞լ ես իսկական պաելյա։',
    map: [52, 50], beach: true,
  },
  {
    id: 'sevilla', name: 'Sevilla', country: 'España', flag: '🇪🇸', hy: 'Սևիլիա', price: 70, hours: '1 h 25 min',
    forecast: { es: 'Calor intenso, 36 °C', hy: 'Ուժեղ շոգ, 36 °C', temp: 36, kind: 'calor' },
    ground: '#f1dfc0', buildings: ['#fbf1d9', '#f5d48b', '#ffffff', '#efb98c'], accent: '#d8334a', sky: '#8fcff5',
    landmark: { kind: 'giralda', es: 'La Giralda', desc: 'Antiguo minarete y hoy campanario de la catedral.', hy: 'Նախկին մինարեթ, այսօր՝ տաճարի զանգակատուն։' },
    hotel: { es: 'Hotel Triana', price: 75 },
    metro: { line: 'Metro L1', stops: ['Ciudad Expo', 'Blas Infante', 'Plaza de Cuba', 'Puerta Jerez', 'Prado de San Sebastián'], target: 3, place: 'la Catedral y el Alcázar' },
    museum: { es: 'Museo del Baile Flamenco', items: [
      { es: 'Trajes de flamenca de los años veinte.', hy: 'Քսանականների ֆլամենկոյի զգեստներ։', color: '#c62a40' },
      { es: 'Las palmas y el compás: el corazón del flamenco.', hy: 'Ծափերն ու ռիթմը՝ ֆլամենկոյի սիրտը։', color: '#2b1d1d' },
      { es: 'Fotografías de grandes bailaoras.', hy: 'Մեծ պարուհիների լուսանկարներ։', color: '#a48a6a' },
    ], q: { q: '¿Cómo se llama el ritmo del flamenco?', options: ['El compás', 'El paso', 'La clave'], answer: 0, hy: 'Ինչպե՞ս է կոչվում ֆլամենկոյի ռիթմը։' } },
    souvenirs: [
      { id: 'castanuelas', es: 'castañuelas', hy: 'կաստանյետներ', price: 11, emoji: '🪘' },
      { id: 'azulejo', es: 'azulejo de Triana', hy: 'Տրիանայի սալիկ', price: 7, emoji: '🟦' },
    ],
    local: 'Rocío', greeting: '¡Olé! ¡Qué arte tienes! Bienvenida a Sevilla, mi arma.', greetingHy: 'Օլե՜։ Ինչ տաղանդավոր ես։ Բարի գալուստ Սևիլիա, սիրելիս։',
    map: [30, 66], river: true,
  },
  {
    id: 'malaga', name: 'Málaga', country: 'España', flag: '🇪🇸', hy: 'Մալագա', price: 68, hours: '1 h 30 min',
    forecast: { es: 'Sol y playa, 29 °C', hy: 'Արև և լողափ, 29 °C', temp: 29, kind: 'calor' },
    ground: '#f4e4c8', buildings: ['#fff6e9', '#f6c9a5', '#fde3b6', '#e2f0f5'], accent: '#2f86c9', sky: '#93d3f8',
    landmark: { kind: 'alcazaba', es: 'La Alcazaba', desc: 'Una fortaleza árabe del siglo XI sobre la ciudad.', hy: 'XI դարի արաբական ամրոց քաղաքի վերևում։' },
    hotel: { es: 'Hotel Costa del Sol', price: 72 },
    metro: { line: 'Autobús 35', stops: ['Alameda', 'Plaza de la Marina', 'Paseo del Parque', 'Gibralfaro', 'La Malagueta'], target: 2, place: 'el Museo Picasso' },
    museum: { es: 'Museo Picasso Málaga', items: [
      { es: 'Picasso nació en Málaga en 1881.', hy: 'Պիկասոն ծնվել է Մալագայում 1881 թվականին։', color: '#3a5f8f' },
      { es: 'Retrato de Olga, de estilo clásico.', hy: 'Օլգայի դիմանկարը՝ դասական ոճով։', color: '#8f6f5a' },
      { es: 'Obras cubistas con formas geométricas.', hy: 'Կուբիստական գործեր երկրաչափական ձևերով։', color: '#c9963a' },
    ], q: { q: '¿Qué pintor famoso nació en Málaga?', options: ['Dalí', 'Picasso', 'Goya'], answer: 1, hy: 'Ո՞ր հայտնի նկարիչն է ծնվել Մալագայում։' } },
    souvenirs: [
      { id: 'biznaga', es: 'biznaga de jazmín', hy: 'հասմիկի ծաղկեփունջ', price: 5, emoji: '🌼' },
      { id: 'iman_playa', es: 'imán de la playa', hy: 'լողափով մագնիս', price: 4, emoji: '🏖️' },
    ],
    local: 'Antonio', greeting: '¡Buenas! ¿Vienes a la playa o a ver museos? Aquí hay de todo.', greetingHy: 'Բարև։ Լողափ ես եկել, թե թանգարաններ դիտելու։ Այստեղ ամեն ինչ կա։',
    map: [36, 72], beach: true,
  },
  {
    id: 'granada', name: 'Granada', country: 'España', flag: '🇪🇸', hy: 'Գրանադա', price: 66, hours: '1 h 25 min',
    forecast: { es: 'Soleado de día, fresco de noche, 22 °C', hy: 'Ցերեկը արևոտ, գիշերը զով, 22 °C', temp: 22, kind: 'templado' },
    ground: '#ead8bd', buildings: ['#fbf5ea', '#e8cba6', '#d7b58e', '#f2e0cb'], accent: '#9b3d2b', sky: '#a7d6f5',
    landmark: { kind: 'alhambra', es: 'La Alhambra', desc: 'Un palacio nazarí con patios, fuentes y jardines.', hy: 'Նասրիդյան պալատ՝ բակերով, շատրվաններով և այգիներով։' },
    hotel: { es: 'Hotel Albaicín', price: 68 },
    metro: { line: 'Autobús C32', stops: ['Plaza Nueva', 'Paseo de los Tristes', 'Albaicín', 'Mirador San Nicolás', 'Alhambra'], target: 3, place: 'el Mirador de San Nicolás' },
    museum: { es: 'Palacios Nazaríes', items: [
      { es: 'El Patio de los Leones, con doce leones de mármol.', hy: 'Առյուծների բակը՝ տասներկու մարմարե առյուծներով։', color: '#cdb38a' },
      { es: 'Paredes decoradas con poesía árabe.', hy: 'Արաբական պոեզիայով զարդարված պատեր։', color: '#8d6b48' },
      { es: 'Los jardines del Generalife.', hy: 'Խեներալիֆեի այգիները։', color: '#5d8a4e' },
    ], q: { q: '¿Cuántos leones hay en el Patio de los Leones?', options: ['Ocho', 'Doce', 'Veinte'], answer: 1, hy: 'Քանի՞ առյուծ կա Առյուծների բակում։' } },
    souvenirs: [
      { id: 'granada_ceramica', es: 'cerámica de Fajalauza', hy: 'Ֆախալաուսայի կերամիկա', price: 13, emoji: '🏺' },
      { id: 'farolillo', es: 'farolillo árabe', hy: 'արաբական լապտեր', price: 14, emoji: '🏮' },
    ],
    local: 'Lola', greeting: '¡Hola, guapa! Pide una bebida y te ponen una tapa gratis. ¡Así es Granada!', greetingHy: 'Բարև, գեղեցկուհի։ Ըմպելիք պատվիրիր, և քեզ անվճար տապա կտան։ Այսպիսին է Գրանադան։',
    map: [42, 68],
  },
  {
    id: 'bilbao', name: 'Bilbao', country: 'España', flag: '🇪🇸', hy: 'Բիլբաո', price: 62, hours: '1 h 15 min',
    forecast: { es: 'Lluvia y nubes, 17 °C', hy: 'Անձրև և ամպեր, 17 °C', temp: 17, kind: 'lluvia' },
    ground: '#cfd6d4', buildings: ['#e3e6e8', '#c7cfd6', '#b5a99a', '#e8ddd0'], accent: '#b5b9c2', sky: '#b8c6d0',
    landmark: { kind: 'guggenheim', es: 'Museo Guggenheim', desc: 'Un museo de titanio con formas curvas, junto a la ría.', hy: 'Տիտանե թանգարան՝ կոր ձևերով, գետաբերանի մոտ։' },
    hotel: { es: 'Hotel Ría', price: 66 },
    metro: { line: 'Metro L1', stops: ['Abando', 'Moyua', 'Indautxu', 'San Mamés', 'Deusto'], target: 1, place: 'el Museo Guggenheim' },
    museum: { es: 'Guggenheim Bilbao', items: [
      { es: 'Puppy: un perro gigante hecho de flores.', hy: 'Փափփի՝ ծաղիկներից պատրաստված հսկա շուն։', color: '#e07aa0' },
      { es: 'Mamá: una araña enorme de bronce.', hy: 'Մամա՝ բրոնզե հսկա սարդ։', color: '#4a4440' },
      { es: 'La materia del tiempo: esculturas de acero.', hy: '«Ժամանակի նյութը»՝ պողպատե քանդակներ։', color: '#8d6a50' },
    ], q: { q: '¿De qué está hecho «Puppy»?', options: ['De flores', 'De piedra', 'De papel'], answer: 0, hy: 'Ինչի՞ց է պատրաստված «Փափփին»։' } },
    souvenirs: [
      { id: 'txapela', es: 'txapela (boina vasca)', hy: 'բասկյան բերետ', price: 16, emoji: '🧢' },
      { id: 'puppy_mini', es: 'Puppy en miniatura', hy: 'մանրանկար Փափփի', price: 12, emoji: '🐩' },
    ],
    local: 'Iker', greeting: '¡Kaixo! Así decimos «hola» en euskera. ¿Has traído paraguas?', greetingHy: 'Կայշո՜։ Այսպես ենք բասկերենով «բարև» ասում։ Անձրևանոց բերե՞լ ես։',
    map: [44, 30], river: true,
  },
  {
    id: 'paris', name: 'París', country: 'Francia', flag: '🇫🇷', hy: 'Փարիզ', price: 85, hours: '2 h',
    forecast: { es: 'Nublado y fresco, 14 °C', hy: 'Ամպամած և զով, 14 °C', temp: 14, kind: 'frio' },
    ground: '#ddd6cc', buildings: ['#efe7d8', '#e6dccb', '#d9cdb9', '#f4eee4'], accent: '#3d5a80', sky: '#b9cde0',
    landmark: { kind: 'eiffel', es: 'Torre Eiffel', desc: 'Torre de hierro de 330 metros, construida en 1889.', hy: '330 մետրանոց երկաթե աշտարակ, կառուցված 1889 թվականին։' },
    hotel: { es: 'Hôtel Montmartre', price: 110 },
    metro: { line: 'Ligne 6', stops: ['Montparnasse', 'Pasteur', 'Cambronne', 'Bir-Hakeim', 'Passy'], target: 3, place: 'la Torre Eiffel' },
    museum: { es: 'Museo del Louvre', items: [
      { es: 'La Gioconda, de Leonardo da Vinci.', hy: 'Ջոկոնդան, Լեոնարդո դա Վինչի։', color: '#6b6a3e' },
      { es: 'La Victoria de Samotracia, una escultura griega.', hy: 'Սամոթրակիայի Նիկեն, հունական քանդակ։', color: '#d8d4c8' },
      { es: 'La pirámide de cristal de la entrada.', hy: 'Մուտքի ապակե բուրգը։', color: '#8fb4d0' },
    ], q: { q: '¿Qué cuadro famoso está en el Louvre?', options: ['La Gioconda', 'Las Meninas', 'El Guernica'], answer: 0, hy: 'Ո՞ր հայտնի նկարն է գտնվում Լուվրում։' } },
    souvenirs: [
      { id: 'mini_eiffel', es: 'Torre Eiffel en miniatura', hy: 'մանրանկար Էյֆելյան աշտարակ', price: 6, emoji: '🗼' },
      { id: 'macarons', es: 'caja de macarons', hy: 'մակարոնների տուփ', price: 12, emoji: '🍬' },
    ],
    local: 'Camille', greeting: '¡Hola! Hablo un poco de español. ¿Necesitas ayuda?', greetingHy: 'Բարև։ Մի քիչ իսպաներեն գիտեմ։ Օգնության կարիք ունե՞ս։',
    map: [52, 16], river: true,
  },
  {
    id: 'roma', name: 'Roma', country: 'Italia', flag: '🇮🇹', hy: 'Հռոմ', price: 90, hours: '2 h 30 min',
    forecast: { es: 'Soleado, 27 °C', hy: 'Արևոտ, 27 °C', temp: 27, kind: 'calor' },
    ground: '#e6d2b5', buildings: ['#e9b98a', '#f1d1a7', '#d99c6b', '#f5e3c8'], accent: '#a0522d', sky: '#a3d1f2',
    landmark: { kind: 'colosseum', es: 'El Coliseo', desc: 'Anfiteatro romano del siglo I para 50 000 personas.', hy: 'I դարի հռոմեական ամֆիթատրոն՝ 50 000 մարդու համար։' },
    hotel: { es: 'Hotel Trastevere', price: 95 },
    metro: { line: 'Linea B', stops: ['Termini', 'Cavour', 'Colosseo', 'Circo Massimo', 'Piramide'], target: 2, place: 'el Coliseo' },
    museum: { es: 'Museos Vaticanos', items: [
      { es: 'La Capilla Sixtina, pintada por Miguel Ángel.', hy: 'Սիքստինյան կապելլան՝ նկարված Միքելանջելոյի կողմից։', color: '#a7896a' },
      { es: 'La escuela de Atenas, de Rafael.', hy: '«Աթենքի դպրոցը», Ռաֆայել։', color: '#7a8fa8' },
      { es: 'Una escalera en espiral famosa.', hy: 'Հայտնի պտուտակաձև աստիճան։', color: '#c3b49c' },
    ], q: { q: '¿Quién pintó la Capilla Sixtina?', options: ['Rafael', 'Miguel Ángel', 'Leonardo'], answer: 1, hy: 'Ո՞վ է նկարել Սիքստինյան կապելլան։' } },
    souvenirs: [
      { id: 'mini_coliseo', es: 'Coliseo en miniatura', hy: 'մանրանկար Կոլիզեում', price: 7, emoji: '🏟️' },
      { id: 'pasta_roma', es: 'pasta artesanal', hy: 'արհեստագործական մակարոն', price: 5, emoji: '🍝' },
    ],
    local: 'Giulia', greeting: '¡Ciao! El italiano y el español se parecen mucho, ¿verdad?', greetingHy: 'Չաո։ Իտալերենն ու իսպաներենը շատ նման են, չէ՞։',
    map: [66, 40],
  },
  {
    id: 'lisboa', name: 'Lisboa', country: 'Portugal', flag: '🇵🇹', hy: 'Լիսաբոն', price: 72, hours: '1 h 20 min',
    forecast: { es: 'Viento y sol, 21 °C', hy: 'Քամի և արև, 21 °C', temp: 21, kind: 'templado' },
    ground: '#e9e0d1', buildings: ['#f6d77b', '#f2b8a2', '#a9cbe0', '#fbf6ee'], accent: '#f2c230', sky: '#9fd2f3',
    landmark: { kind: 'belem', es: 'Torre de Belém', desc: 'Torre defensiva del siglo XVI junto al río Tajo.', hy: 'XVI դարի պաշտպանական աշտարակ Տախո գետի ափին։' },
    hotel: { es: 'Hotel Alfama', price: 70 },
    metro: { line: 'Tranvía 28', stops: ['Martim Moniz', 'Graça', 'Sé', 'Chiado', 'Estrela'], target: 2, place: 'la Catedral (la Sé)' },
    museum: { es: 'Museo del Azulejo', items: [
      { es: 'Azulejos azules y blancos del siglo XVII.', hy: 'XVII դարի կապույտ-սպիտակ սալիկներ։', color: '#3c6fb0' },
      { es: 'Un gran panel de Lisboa antes del terremoto de 1755.', hy: 'Լիսաբոնի մեծ պատկեր՝ 1755-ի երկրաշարժից առաջ։', color: '#7aa0c9' },
      { es: 'Azulejos modernos de colores.', hy: 'Ժամանակակից գունավոր սալիկներ։', color: '#e0a23b' },
    ], q: { q: '¿Qué idioma se habla en Lisboa?', options: ['Español', 'Portugués', 'Italiano'], answer: 1, hy: 'Ի՞նչ լեզվով են խոսում Լիսաբոնում։' } },
    souvenirs: [
      { id: 'gallo', es: 'gallo de Barcelos', hy: 'Բարսելուշի աքաղաղ', price: 8, emoji: '🐓' },
      { id: 'pastel_nata', es: 'pasteles de nata', hy: 'սերուցքային թխվածքներ', price: 6, emoji: '🥧' },
    ],
    local: 'Inês', greeting: '¡Olá! En portugués decimos «obrigada» para dar las gracias.', greetingHy: 'Օլա՜։ Պորտուգալերենով շնորհակալություն ասելու համար ասում ենք «օբրիգադա»։',
    map: [22, 52], river: true,
  },
  {
    id: 'buenosaires', name: 'Buenos Aires', country: 'Argentina', flag: '🇦🇷', hy: 'Բուենոս Այրես', price: 320, hours: '13 h',
    forecast: { es: 'Fresco, es invierno allí: 12 °C', hy: 'Զով է, այնտեղ ձմեռ է՝ 12 °C', temp: 12, kind: 'frio' },
    ground: '#ddd3c6', buildings: ['#f0a6a6', '#9ccbe8', '#f6e27a', '#c2e0a0'], accent: '#75aadb', sky: '#a6cfee',
    landmark: { kind: 'obelisco', es: 'El Obelisco', desc: 'Monumento de 67 metros en la avenida 9 de Julio.', hy: '67 մետրանոց հուշարձան 9 Հուլիսի պողոտայում։' },
    hotel: { es: 'Hotel San Telmo', price: 60 },
    metro: { line: 'Subte B', stops: ['Leandro N. Alem', 'Florida', 'Carlos Pellegrini', 'Uruguay', 'Callao'], target: 2, place: 'el Obelisco' },
    museum: { es: 'Museo de Arte Latinoamericano', items: [
      { es: 'Abaporu, de Tarsila do Amaral.', hy: '«Աբապորու», Տարսիլա դու Ամարալ։', color: '#5f9a5a' },
      { es: 'Autorretrato de Frida Kahlo.', hy: 'Ֆրիդա Կալոյի ինքնանկարը։', color: '#a6503c' },
      { es: 'Las casas de colores de La Boca.', hy: 'Լա Բոկայի գունավոր տները։', color: '#e8b33f' },
    ], q: { q: 'En Argentina, en vez de «tú» se dice…', options: ['usted', 'vos', 'vosotros'], answer: 1, hy: 'Արգենտինայում «tú»-ի փոխարեն ասում են…' } },
    souvenirs: [
      { id: 'mate', es: 'mate y bombilla', hy: 'մատե թեյի բաժակ', price: 14, emoji: '🧉' },
      { id: 'tango_shoes', es: 'zapatos de tango en miniatura', hy: 'տանգոյի մանրանկար կոշիկներ', price: 9, emoji: '👠' },
    ],
    local: 'Martina', greeting: '¡Hola, che! ¿Cómo andás? Acá en Buenos Aires hablamos con «vos».', greetingHy: 'Բարև։ Ո՞նց ես։ Այստեղ՝ Բուենոս Այրեսում, խոսում ենք «vos»-ով։',
    map: [12, 88],
  },
]

export const cityById = (id: string) => CITIES.find((c) => c.id === id)!

export const PACK_ITEMS = [
  { id: 'gafas', es: 'gafas de sol', hy: 'արևային ակնոց', emoji: '🕶️', for: ['calor', 'templado'] },
  { id: 'crema', es: 'crema solar', hy: 'արևապաշտպան քսուք', emoji: '🧴', for: ['calor'] },
  { id: 'bañador', es: 'bañador', hy: 'լողազգեստ', emoji: '👙', for: ['calor'] },
  { id: 'sandalias', es: 'sandalias', hy: 'սանդալներ', emoji: '🩴', for: ['calor'] },
  { id: 'paraguas', es: 'paraguas', hy: 'անձրևանոց', emoji: '☂️', for: ['lluvia'] },
  { id: 'chubasquero', es: 'chubasquero', hy: 'անձրևանոց-բաճկոն', emoji: '🧥', for: ['lluvia'] },
  { id: 'abrigo', es: 'abrigo', hy: 'վերարկու', emoji: '🧥', for: ['frio'] },
  { id: 'bufanda', es: 'bufanda', hy: 'շարֆ', emoji: '🧣', for: ['frio'] },
  { id: 'botas', es: 'botas', hy: 'երկարաճիտ կոշիկներ', emoji: '🥾', for: ['frio', 'lluvia'] },
  { id: 'chaqueta', es: 'chaqueta ligera', hy: 'թեթև բաճկոն', emoji: '🧥', for: ['templado'] },
  { id: 'camisetas', es: 'camisetas', hy: 'շապիկներ', emoji: '👕', for: ['calor', 'templado', 'lluvia', 'frio'] },
  { id: 'cepillo', es: 'cepillo de dientes', hy: 'ատամի խոզանակ', emoji: '🪥', for: ['calor', 'templado', 'lluvia', 'frio'] },
  { id: 'cargador', es: 'cargador del móvil', hy: 'հեռախոսի լիցքավորիչ', emoji: '🔌', for: ['calor', 'templado', 'lluvia', 'frio'] },
  { id: 'pasaporte', es: 'pasaporte', hy: 'անձնագիր', emoji: '🛂', for: ['calor', 'templado', 'lluvia', 'frio'] },
  { id: 'gorro', es: 'gorro de lana', hy: 'բրդյա գլխարկ', emoji: '🧶', for: ['frio'] },
  { id: 'zapatos_baile', es: 'zapatos de baile', hy: 'պարի կոշիկներ', emoji: '👞', for: [] },
]
