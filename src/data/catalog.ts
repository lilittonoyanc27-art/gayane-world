export type Slot = 'top' | 'bottom' | 'shoes' | 'acc' | 'hair'
export interface Cloth {
  id: string
  slot: Slot
  es: string
  hy: string
  price: number
  color: string
  color2?: string
  shop: 'ropa' | 'zapatos' | 'accesorios' | 'belleza'
  tags: ('viaje' | 'baile' | 'amigas' | 'fiesta' | 'deporte' | 'frio' | 'calor')[]
  style?: string
}

export const CLOTHES: Cloth[] = [
  // tops
  { id: 'top_pink', slot: 'top', es: 'blusa rosa', hy: 'վարդագույն բլուզ', price: 18, color: '#f4a9c0', shop: 'ropa', tags: ['amigas', 'calor'] },
  { id: 'tshirt_white', slot: 'top', es: 'camiseta blanca', hy: 'սպիտակ շապիկ', price: 9, color: '#fbfbfb', shop: 'ropa', tags: ['deporte', 'calor', 'amigas'] },
  { id: 'top_lilac', slot: 'top', es: 'top lila de baile', hy: 'յասամանագույն պարային թոփ', price: 22, color: '#b79ce6', shop: 'ropa', tags: ['baile', 'deporte'] },
  { id: 'hoodie_beige', slot: 'top', es: 'sudadera beige', hy: 'բեժ սվիտշոտ', price: 29, color: '#e1cdb0', shop: 'ropa', tags: ['viaje', 'frio'], style: 'long' },
  { id: 'jacket_denim', slot: 'top', es: 'chaqueta vaquera', hy: 'ջինսե բաճկոն', price: 39, color: '#7c9cc6', shop: 'ropa', tags: ['viaje', 'amigas', 'frio'], style: 'long' },
  { id: 'dress_rose', slot: 'top', es: 'vestido de fiesta rosa', hy: 'վարդագույն երեկոյան զգեստ', price: 59, color: '#ee8fb0', shop: 'ropa', tags: ['fiesta'], style: 'dress' },
  { id: 'dress_flamenco', slot: 'top', es: 'vestido de flamenco', hy: 'ֆլամենկոյի զգեստ', price: 75, color: '#d8334a', color2: '#ffffff', shop: 'ropa', tags: ['baile', 'fiesta'], style: 'dress' },
  { id: 'coat_white', slot: 'top', es: 'abrigo blanco', hy: 'սպիտակ վերարկու', price: 69, color: '#f3efe9', shop: 'ropa', tags: ['frio', 'viaje'], style: 'long' },
  // bottoms
  { id: 'jeans', slot: 'bottom', es: 'vaqueros', hy: 'ջինսե տաբատ', price: 25, color: '#5a77a8', shop: 'ropa', tags: ['viaje', 'amigas', 'frio'] },
  { id: 'skirt_beige', slot: 'bottom', es: 'falda beige', hy: 'բեժ կիսաշրջազգեստ', price: 19, color: '#dcc4a4', shop: 'ropa', tags: ['amigas', 'calor'], style: 'skirt' },
  { id: 'leggings', slot: 'bottom', es: 'mallas deportivas', hy: 'սպորտային լեգինսներ', price: 15, color: '#3c3550', shop: 'ropa', tags: ['deporte', 'baile'] },
  { id: 'shorts', slot: 'bottom', es: 'pantalón corto', hy: 'կարճ տաբատ', price: 14, color: '#f2f0ea', shop: 'ropa', tags: ['calor', 'viaje'], style: 'shorts' },
  { id: 'skirt_pleated', slot: 'bottom', es: 'falda plisada lila', hy: 'յասամանագույն ծալքավոր կիսաշրջազգեստ', price: 27, color: '#c7b2ec', shop: 'ropa', tags: ['fiesta', 'amigas', 'baile'], style: 'skirt' },
  { id: 'pants_wide', slot: 'bottom', es: 'pantalón ancho blanco', hy: 'լայն սպիտակ տաբատ', price: 32, color: '#fffaf4', shop: 'ropa', tags: ['viaje', 'fiesta'] },
  // shoes
  { id: 'sneakers_white', slot: 'shoes', es: 'zapatillas blancas', hy: 'սպիտակ սպորտային կոշիկներ', price: 35, color: '#ffffff', shop: 'zapatos', tags: ['deporte', 'viaje', 'amigas'] },
  { id: 'dance_shoes', slot: 'shoes', es: 'zapatos de baile', hy: 'պարի կոշիկներ', price: 45, color: '#2b1d1d', shop: 'zapatos', tags: ['baile'] },
  { id: 'sandals', slot: 'shoes', es: 'sandalias', hy: 'սանդալներ', price: 22, color: '#d9b48f', shop: 'zapatos', tags: ['calor', 'viaje'] },
  { id: 'boots', slot: 'shoes', es: 'botas', hy: 'երկարաճիտ կոշիկներ', price: 55, color: '#5b3b2e', shop: 'zapatos', tags: ['frio', 'viaje'] },
  { id: 'heels_pink', slot: 'shoes', es: 'tacones rosas', hy: 'վարդագույն բարձրակրունկ կոշիկներ', price: 49, color: '#f08bb0', shop: 'zapatos', tags: ['fiesta'] },
  // accessories
  { id: 'none', slot: 'acc', es: 'sin accesorio', hy: 'առանց աքսեսուարի', price: 0, color: '#fff', shop: 'accesorios', tags: [] },
  { id: 'sunglasses', slot: 'acc', es: 'gafas de sol', hy: 'արևային ակնոց', price: 16, color: '#222', shop: 'accesorios', tags: ['calor', 'viaje'] },
  { id: 'earrings', slot: 'acc', es: 'pendientes de perlas', hy: 'մարգարտյա ականջօղեր', price: 21, color: '#fffdf5', shop: 'accesorios', tags: ['fiesta', 'amigas'] },
  { id: 'cap', slot: 'acc', es: 'gorra lila', hy: 'յասամանագույն կեպի', price: 12, color: '#b79ce6', shop: 'accesorios', tags: ['deporte', 'calor'] },
  { id: 'scarf', slot: 'acc', es: 'bufanda rosa', hy: 'վարդագույն շարֆ', price: 14, color: '#f4a9c0', shop: 'accesorios', tags: ['frio', 'viaje'] },
  { id: 'flower', slot: 'acc', es: 'flor para el pelo', hy: 'ծաղիկ մազերի համար', price: 8, color: '#e0314f', shop: 'accesorios', tags: ['baile', 'fiesta'] },
  { id: 'headphones', slot: 'acc', es: 'auriculares', hy: 'ականջակալներ', price: 30, color: '#f6f2ff', shop: 'accesorios', tags: ['viaje', 'deporte', 'amigas'] },
  // hair (beauty salon)
  { id: 'long', slot: 'hair', es: 'pelo largo suelto', hy: 'երկար արձակ մազեր', price: 0, color: '', shop: 'belleza', tags: ['amigas', 'fiesta'] },
  { id: 'ponytail', slot: 'hair', es: 'coleta', hy: 'պոչ', price: 0, color: '', shop: 'belleza', tags: ['deporte', 'baile'] },
  { id: 'bun', slot: 'hair', es: 'moño', hy: 'հավաքված մազեր (կոկ)', price: 10, color: '', shop: 'belleza', tags: ['baile', 'fiesta'] },
  { id: 'bob', slot: 'hair', es: 'media melena', hy: 'կարճ սանրվածք', price: 15, color: '', shop: 'belleza', tags: ['amigas', 'viaje'] },
  { id: 'braids', slot: 'hair', es: 'trenzas', hy: 'հյուսեր', price: 12, color: '', shop: 'belleza', tags: ['viaje', 'deporte'] },
]

export const HAIR_COLORS = [
  { c: '#3b2219', es: 'castaño oscuro', hy: 'մուգ շագանակագույն' },
  { c: '#1b1311', es: 'negro', hy: 'սև' },
  { c: '#7a4a2c', es: 'castaño claro', hy: 'բաց շագանակագույն' },
  { c: '#c99a5b', es: 'rubio', hy: 'շիկահեր' },
  { c: '#9c3d2b', es: 'pelirrojo', hy: 'կարմրահեր' },
  { c: '#b996d9', es: 'lila fantasía', hy: 'յասամանագույն' },
]

export const OCCASIONS = [
  { id: 'viaje', es: 'un viaje', hy: 'ճանապարհորդություն' },
  { id: 'baile', es: 'el concurso de baile', hy: 'պարային մրցույթ' },
  { id: 'amigas', es: 'quedar con amigas', hy: 'հանդիպում ընկերուհիների հետ' },
  { id: 'fiesta', es: 'una fiesta de cumpleaños', hy: 'ծննդյան երեկույթ' },
] as const

export interface Product {
  id: string
  es: string
  hy: string
  price: number
  emoji: string
  shelf: string
  label: string // Spanish label info
  color: string
}

export const SHELVES = [
  { id: 'fruta', es: 'Frutas y verduras', hy: 'Մրգեր և բանջարեղեն' },
  { id: 'lacteos', es: 'Lácteos y huevos', hy: 'Կաթնամթերք և ձու' },
  { id: 'panaderia', es: 'Panadería', hy: 'Հացաբուլկեղեն' },
  { id: 'carne', es: 'Carne y pescado', hy: 'Միս և ձուկ' },
  { id: 'despensa', es: 'Despensa', hy: 'Մթերային պաշար' },
  { id: 'bebidas', es: 'Bebidas', hy: 'Ըմպելիքներ' },
  { id: 'dulces', es: 'Dulces', hy: 'Քաղցրավենիք' },
]

export const PRODUCTS: Product[] = [
  { id: 'tomates', es: 'tomates (1 kg)', hy: 'լոլիկ (1 կգ)', price: 2.2, emoji: '🍅', shelf: 'fruta', label: 'Origen: Almería. Categoría I.', color: '#e0412d' },
  { id: 'patatas', es: 'patatas (2 kg)', hy: 'կարտոֆիլ (2 կգ)', price: 2.5, emoji: '🥔', shelf: 'fruta', label: 'Origen: Galicia. Ideales para freír.', color: '#c9a46a' },
  { id: 'cebolla', es: 'cebollas (1 kg)', hy: 'սոխ (1 կգ)', price: 1.4, emoji: '🧅', shelf: 'fruta', label: 'Origen: Castilla. Cebolla dulce.', color: '#d8b07a' },
  { id: 'pimiento', es: 'pimientos rojos', hy: 'կարմիր պղպեղ', price: 1.9, emoji: '🫑', shelf: 'fruta', label: 'Origen: Murcia.', color: '#d83a2c' },
  { id: 'lechuga', es: 'lechuga', hy: 'հազար', price: 0.9, emoji: '🥬', shelf: 'fruta', label: 'Lechuga romana. Lavar antes de consumir.', color: '#6cbf4a' },
  { id: 'pepino', es: 'pepino', hy: 'վարունգ', price: 0.7, emoji: '🥒', shelf: 'fruta', label: 'Origen: Almería.', color: '#3f9b46' },
  { id: 'limon', es: 'limones', hy: 'կիտրոն', price: 1.2, emoji: '🍋', shelf: 'fruta', label: 'Origen: Murcia.', color: '#f5d63d' },
  { id: 'fresas', es: 'fresas (500 g)', hy: 'ելակ (500 գ)', price: 2.9, emoji: '🍓', shelf: 'fruta', label: 'Origen: Huelva. Consumir en 3 días.', color: '#e23a55' },
  { id: 'platano', es: 'plátanos de Canarias', hy: 'Կանարյան բանան', price: 2.1, emoji: '🍌', shelf: 'fruta', label: 'Origen: Islas Canarias. IGP.', color: '#f0d64a' },
  { id: 'naranjas', es: 'naranjas (2 kg)', hy: 'նարինջ (2 կգ)', price: 2.6, emoji: '🍊', shelf: 'fruta', label: 'Origen: Valencia. Para zumo.', color: '#f39a2b' },
  { id: 'huevos', es: 'huevos (docena)', hy: 'ձու (տասներկու հատ)', price: 2.4, emoji: '🥚', shelf: 'lacteos', label: 'Huevos camperos. Talla L.', color: '#f4e7d1' },
  { id: 'leche', es: 'leche (1 l)', hy: 'կաթ (1 լ)', price: 0.95, emoji: '🥛', shelf: 'lacteos', label: 'Leche entera. Sin lactosa: no.', color: '#ffffff' },
  { id: 'queso', es: 'queso manchego', hy: 'մանչեգո պանիր', price: 4.8, emoji: '🧀', shelf: 'lacteos', label: 'Queso curado de oveja. D.O. La Mancha.', color: '#f1cf68' },
  { id: 'mozzarella', es: 'mozzarella', hy: 'մոցարելլա', price: 1.8, emoji: '🧀', shelf: 'lacteos', label: 'Ideal para pizza.', color: '#fafafa' },
  { id: 'yogur', es: 'yogures naturales', hy: 'բնական յոգուրտ', price: 1.6, emoji: '🥣', shelf: 'lacteos', label: 'Pack de 4. Sin azúcar añadido.', color: '#f7f4ff' },
  { id: 'mantequilla', es: 'mantequilla', hy: 'կարագ', price: 2.1, emoji: '🧈', shelf: 'lacteos', label: 'Mantequilla sin sal.', color: '#f7e08f' },
  { id: 'pan', es: 'barra de pan', hy: 'բագետ հաց', price: 0.8, emoji: '🥖', shelf: 'panaderia', label: 'Recién horneado.', color: '#d69b52' },
  { id: 'masa_pizza', es: 'masa de pizza', hy: 'պիցցայի խմոր', price: 1.5, emoji: '🍕', shelf: 'panaderia', label: 'Masa fresca. Hornear a 220 °C.', color: '#efd29b' },
  { id: 'pollo', es: 'pechuga de pollo', hy: 'հավի կրծքամիս', price: 4.5, emoji: '🍗', shelf: 'carne', label: 'Pollo de corral. Conservar en frío.', color: '#f1c6a6' },
  { id: 'gambas', es: 'gambas', hy: 'ծովախեցգետին', price: 6.9, emoji: '🦐', shelf: 'carne', label: 'Origen: Huelva. Congeladas.', color: '#f28a6b' },
  { id: 'arroz', es: 'arroz bomba', hy: 'բոմբա բրինձ', price: 2.9, emoji: '🍚', shelf: 'despensa', label: 'Arroz especial para paella. Valencia.', color: '#f3efe3' },
  { id: 'harina', es: 'harina de trigo', hy: 'ցորենի ալյուր', price: 0.9, emoji: '🌾', shelf: 'despensa', label: 'Contiene gluten.', color: '#f5efe2' },
  { id: 'aceite', es: 'aceite de oliva', hy: 'ձիթապտղի յուղ', price: 6.5, emoji: '🫒', shelf: 'despensa', label: 'Virgen extra. Jaén.', color: '#9aa83b' },
  { id: 'sal', es: 'sal', hy: 'աղ', price: 0.4, emoji: '🧂', shelf: 'despensa', label: 'Sal marina.', color: '#ffffff' },
  { id: 'azucar', es: 'azúcar', hy: 'շաքար', price: 1.1, emoji: '🍬', shelf: 'despensa', label: 'Azúcar blanco, 1 kg.', color: '#ffffff' },
  { id: 'azafran', es: 'azafrán', hy: 'շաֆրան', price: 3.9, emoji: '🌼', shelf: 'despensa', label: 'Azafrán de La Mancha. Para paella.', color: '#e37a1e' },
  { id: 'tomate_frito', es: 'tomate frito', hy: 'տոմատի սոուս', price: 1.0, emoji: '🥫', shelf: 'despensa', label: 'Salsa de tomate. Sin gluten.', color: '#c0322b' },
  { id: 'zumo', es: 'zumo de naranja', hy: 'նարնջի հյութ', price: 1.9, emoji: '🧃', shelf: 'bebidas', label: '100 % exprimido.', color: '#f8a531' },
  { id: 'agua', es: 'agua mineral', hy: 'հանքային ջուր', price: 0.5, emoji: '💧', shelf: 'bebidas', label: 'Agua de manantial, 1,5 l.', color: '#bde4ff' },
  { id: 'cacao', es: 'cacao en polvo', hy: 'կակաոյի փոշի', price: 2.7, emoji: '🍫', shelf: 'dulces', label: 'Para chocolate caliente.', color: '#5c3a26' },
  { id: 'chocolate', es: 'tableta de chocolate', hy: 'շոկոլադե սալիկ', price: 1.7, emoji: '🍫', shelf: 'dulces', label: '70 % cacao.', color: '#4b2a1a' },
  { id: 'nata', es: 'nata para montar', hy: 'հարելու սերուցք', price: 1.6, emoji: '🍶', shelf: 'dulces', label: '35 % materia grasa.', color: '#fffaf0' },
  { id: 'galletas', es: 'galletas María', hy: 'Մարիա թխվածքաբլիթ', price: 1.3, emoji: '🍪', shelf: 'dulces', label: 'Galletas clásicas.', color: '#e1b071' },
]
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)

export type CookStep =
  | { type: 'cut'; es: string; hy: string; item: string; taps: number }
  | { type: 'mix'; es: string; hy: string; turns: number }
  | { type: 'heat'; es: string; hy: string; target: [number, number]; seconds: number }
  | { type: 'add'; es: string; hy: string; items: string[] }
  | { type: 'order'; es: string; hy: string; items: string[] }

export interface Recipe {
  id: string
  es: string
  hy: string
  emoji: string
  ingredients: { id: string; qty: number }[]
  steps: CookStep[]
  xp: number
}

export const RECIPES: Recipe[] = [
  {
    id: 'tortilla', es: 'Tortilla española', hy: 'Իսպանական տորտիլյա', emoji: '🥔', xp: 40,
    ingredients: [{ id: 'huevos', qty: 1 }, { id: 'patatas', qty: 1 }, { id: 'cebolla', qty: 1 }, { id: 'aceite', qty: 1 }, { id: 'sal', qty: 1 }],
    steps: [
      { type: 'cut', es: 'Pela y corta las patatas en láminas finas.', hy: 'Մաքրիր և կտրատիր կարտոֆիլը բարակ շերտերով։', item: '🥔', taps: 8 },
      { type: 'cut', es: 'Corta la cebolla en trozos pequeños.', hy: 'Սոխը կտրատիր մանր կտորներով։', item: '🧅', taps: 6 },
      { type: 'heat', es: 'Fríe las patatas y la cebolla a fuego medio.', hy: 'Տապակիր կարտոֆիլը և սոխը միջին կրակի վրա։', target: [40, 65], seconds: 4 },
      { type: 'mix', es: 'Bate los huevos con una pizca de sal.', hy: 'Հարիր ձվերը մի պտղունց աղով։', turns: 3 },
      { type: 'add', es: 'Mezcla las patatas con el huevo y añade la sal.', hy: 'Խառնիր կարտոֆիլը ձվի հետ և ավելացրու աղը։', items: ['🥔', '🥚', '🧂'] },
      { type: 'heat', es: 'Cuaja la tortilla a fuego bajo y dale la vuelta.', hy: 'Թույլ կրակի վրա պնդացրու տորտիլյան և շրջիր։', target: [20, 40], seconds: 4 },
    ],
  },
  {
    id: 'paella', es: 'Paella valenciana', hy: 'Վալենսիական պաելյա', emoji: '🥘', xp: 60,
    ingredients: [{ id: 'arroz', qty: 1 }, { id: 'pollo', qty: 1 }, { id: 'pimiento', qty: 1 }, { id: 'tomates', qty: 1 }, { id: 'azafran', qty: 1 }, { id: 'aceite', qty: 1 }],
    steps: [
      { type: 'cut', es: 'Corta el pollo y el pimiento.', hy: 'Կտրատիր հավը և պղպեղը։', item: '🍗', taps: 7 },
      { type: 'heat', es: 'Dora el pollo en la paellera con aceite a fuego fuerte.', hy: 'Ուժեղ կրակի վրա յուղով կարմրացրու հավը։', target: [65, 90], seconds: 4 },
      { type: 'cut', es: 'Ralla el tomate.', hy: 'Քերիր լոլիկը։', item: '🍅', taps: 6 },
      { type: 'order', es: 'Añade en este orden: tomate, arroz, agua, azafrán.', hy: 'Ավելացրու այս հերթականությամբ՝ լոլիկ, բրինձ, ջուր, շաֆրան։', items: ['🍅', '🍚', '💧', '🌼'] },
      { type: 'heat', es: 'Cocina a fuego medio veinte minutos. ¡No remuevas el arroz!', hy: 'Միջին կրակի վրա եփիր քսան րոպե։ Բրինձը մի՛ խառնիր։', target: [40, 65], seconds: 5 },
    ],
  },
  {
    id: 'pizza', es: 'Pizza margarita', hy: 'Մարգարիտա պիցցա', emoji: '🍕', xp: 40,
    ingredients: [{ id: 'masa_pizza', qty: 1 }, { id: 'tomate_frito', qty: 1 }, { id: 'mozzarella', qty: 1 }, { id: 'aceite', qty: 1 }],
    steps: [
      { type: 'mix', es: 'Estira la masa con las manos.', hy: 'Ձեռքերով բացիր խմորը։', turns: 2 },
      { type: 'order', es: 'Pon encima: tomate, mozzarella y un chorrito de aceite.', hy: 'Վրան դիր՝ լոլիկի սոուս, մոցարելլա և մի քիչ յուղ։', items: ['🥫', '🧀', '🫒'] },
      { type: 'heat', es: 'Hornea la pizza a temperatura alta.', hy: 'Թխիր պիցցան բարձր ջերմաստիճանում։', target: [70, 95], seconds: 4 },
    ],
  },
  {
    id: 'ensalada', es: 'Ensalada mediterránea', hy: 'Միջերկրածովյան աղցան', emoji: '🥗', xp: 25,
    ingredients: [{ id: 'lechuga', qty: 1 }, { id: 'tomates', qty: 1 }, { id: 'pepino', qty: 1 }, { id: 'aceite', qty: 1 }],
    steps: [
      { type: 'cut', es: 'Lava y corta la lechuga.', hy: 'Լվա և կտրատիր հազարը։', item: '🥬', taps: 5 },
      { type: 'cut', es: 'Corta el tomate y el pepino en rodajas.', hy: 'Լոլիկը և վարունգը կտրատիր օղակներով։', item: '🥒', taps: 6 },
      { type: 'add', es: 'Aliña con aceite de oliva y sal.', hy: 'Համեմիր ձիթապտղի յուղով և աղով։', items: ['🫒', '🧂'] },
      { type: 'mix', es: 'Mezcla bien la ensalada.', hy: 'Լավ խառնիր աղցանը։', turns: 2 },
    ],
  },
  {
    id: 'crepes', es: 'Crepes con fresas', hy: 'Բլիթներ ելակով', emoji: '🥞', xp: 35,
    ingredients: [{ id: 'harina', qty: 1 }, { id: 'leche', qty: 1 }, { id: 'huevos', qty: 1 }, { id: 'fresas', qty: 1 }],
    steps: [
      { type: 'order', es: 'Pon en un bol: harina, huevos y leche.', hy: 'Ամանի մեջ դիր՝ ալյուր, ձու և կաթ։', items: ['🌾', '🥚', '🥛'] },
      { type: 'mix', es: 'Mezcla hasta que no haya grumos.', hy: 'Խառնիր, մինչև գնդիկներ չմնան։', turns: 4 },
      { type: 'heat', es: 'Haz las crepes en la sartén a fuego medio.', hy: 'Թավայի մեջ միջին կրակի վրա թխիր բլիթները։', target: [40, 65], seconds: 4 },
      { type: 'cut', es: 'Corta las fresas y decora.', hy: 'Կտրատիր ելակները և զարդարիր։', item: '🍓', taps: 5 },
    ],
  },
  {
    id: 'flan', es: 'Flan casero', hy: 'Տնական ֆլան', emoji: '🍮', xp: 35,
    ingredients: [{ id: 'huevos', qty: 1 }, { id: 'leche', qty: 1 }, { id: 'azucar', qty: 1 }],
    steps: [
      { type: 'heat', es: 'Haz caramelo con el azúcar a fuego bajo.', hy: 'Թույլ կրակի վրա շաքարից կարամել պատրաստիր։', target: [20, 40], seconds: 4 },
      { type: 'order', es: 'Mezcla: huevos, leche y azúcar.', hy: 'Խառնիր՝ ձու, կաթ և շաքար։', items: ['🥚', '🥛', '🍬'] },
      { type: 'mix', es: 'Bate bien la mezcla.', hy: 'Լավ հարիր խառնուրդը։', turns: 3 },
      { type: 'heat', es: 'Cocina al baño maría en el horno.', hy: 'Եփիր ջրային բաղնիքով ջեռոցում։', target: [45, 70], seconds: 5 },
    ],
  },
  {
    id: 'chocolate', es: 'Chocolate caliente', hy: 'Տաք շոկոլադ', emoji: '☕', xp: 20,
    ingredients: [{ id: 'leche', qty: 1 }, { id: 'cacao', qty: 1 }, { id: 'azucar', qty: 1 }],
    steps: [
      { type: 'heat', es: 'Calienta la leche sin que hierva.', hy: 'Տաքացրու կաթը՝ առանց եռացնելու։', target: [35, 60], seconds: 3 },
      { type: 'add', es: 'Añade el cacao y el azúcar.', hy: 'Ավելացրու կակաոն և շաքարը։', items: ['🍫', '🍬'] },
      { type: 'mix', es: 'Remueve sin parar hasta que espese.', hy: 'Անդադար խառնիր, մինչև թանձրանա։', turns: 4 },
    ],
  },
  {
    id: 'batido', es: 'Batido de frutas', hy: 'Մրգային կոկտեյլ', emoji: '🥤', xp: 20,
    ingredients: [{ id: 'fresas', qty: 1 }, { id: 'platano', qty: 1 }, { id: 'leche', qty: 1 }],
    steps: [
      { type: 'cut', es: 'Corta el plátano y las fresas.', hy: 'Կտրատիր բանանը և ելակները։', item: '🍌', taps: 5 },
      { type: 'order', es: 'Pon en la batidora: fruta, leche y hielo.', hy: 'Բլենդերի մեջ դիր՝ միրգ, կաթ և սառույց։', items: ['🍓', '🥛', '🧊'] },
      { type: 'mix', es: 'Bate todo durante un minuto.', hy: 'Ամեն ինչ հարիր մեկ րոպե։', turns: 3 },
    ],
  },
]

export interface Chore {
  id: string
  es: string
  hy: string
  icon: string
  verb: string // action button text
  verbHy: string
  taps: number
  xp: number
  euros: number
  done: string // "He hecho la cama."
  doneHy: string
}
export const CHORES: Chore[] = [
  { id: 'cama', es: 'Hacer la cama', hy: 'Անկողինը հավաքել', icon: '🛏️', verb: 'Estira las sábanas', verbHy: 'Ձգիր սավանները', taps: 6, xp: 15, euros: 2, done: 'He hecho la cama.', doneHy: 'Ես հավաքել եմ անկողինը։' },
  { id: 'ordenar', es: 'Ordenar la habitación', hy: 'Կարգի բերել սենյակը', icon: '🧸', verb: 'Guarda las cosas', verbHy: 'Տեղավորիր իրերը', taps: 8, xp: 20, euros: 3, done: 'He ordenado la habitación.', doneHy: 'Ես կարգի եմ բերել սենյակը։' },
  { id: 'aspiradora', es: 'Pasar la aspiradora', hy: 'Փոշեկուլով մաքրել', icon: '🧹', verb: 'Pasa la aspiradora', verbHy: 'Փոշեկուլով մաքրիր', taps: 10, xp: 20, euros: 3, done: 'He pasado la aspiradora.', doneHy: 'Ես փոշեկուլով մաքրել եմ։' },
  { id: 'platos', es: 'Fregar los platos', hy: 'Լվանալ սպասքը', icon: '🍽️', verb: 'Friega un plato', verbHy: 'Լվա ափսեն', taps: 8, xp: 20, euros: 3, done: 'He fregado los platos.', doneHy: 'Ես լվացել եմ սպասքը։' },
  { id: 'lavadora', es: 'Poner la lavadora', hy: 'Միացնել լվացքի մեքենան', icon: '🧺', verb: 'Mete la ropa', verbHy: 'Լցրու հագուստը', taps: 6, xp: 15, euros: 2, done: 'He puesto la lavadora.', doneHy: 'Ես միացրել եմ լվացքի մեքենան։' },
  { id: 'plantas', es: 'Regar las plantas', hy: 'Ջրել բույսերը', icon: '🪴', verb: 'Riega', verbHy: 'Ջրիր', taps: 5, xp: 10, euros: 1, done: 'He regado las plantas.', doneHy: 'Ես ջրել եմ բույսերը։' },
  { id: 'basura', es: 'Sacar la basura', hy: 'Աղբը դուրս տանել', icon: '🗑️', verb: 'Cierra la bolsa', verbHy: 'Փակիր տոպրակը', taps: 4, xp: 10, euros: 1, done: 'He sacado la basura.', doneHy: 'Ես դուրս եմ տարել աղբը։' },
  { id: 'gata', es: 'Cuidar a Luna, la gata', hy: 'Խնամել Լունային՝ կատվին', icon: '🐱', verb: 'Acaricia a Luna', verbHy: 'Շոյիր Լունային', taps: 6, xp: 15, euros: 0, done: 'He dado de comer a Luna.', doneHy: 'Ես կերակրել եմ Լունային։' },
  { id: 'perro', es: 'Pasear a Toby, el perro', hy: 'Զբոսնել Թոբիի՝ շան հետ', icon: '🐶', verb: 'Lanza la pelota', verbHy: 'Նետիր գնդակը', taps: 6, xp: 15, euros: 0, done: 'He paseado a Toby.', doneHy: 'Ես զբոսնել եմ Թոբիի հետ։' },
  { id: 'mesa', es: 'Poner la mesa', hy: 'Սեղան գցել', icon: '🍴', verb: 'Coloca los cubiertos', verbHy: 'Դասավորիր սպասքը', taps: 6, xp: 15, euros: 2, done: 'He puesto la mesa.', doneHy: 'Ես գցել եմ սեղանը։' },
]

export interface Upgrade {
  id: string
  es: string
  hy: string
  price: number
  icon: string
}
export const UPGRADES: Upgrade[] = [
  { id: 'sofa_rosa', es: 'sofá rosa de terciopelo', hy: 'վարդագույն թավշյա բազմոց', price: 120, icon: '🛋️' },
  { id: 'lampara', es: 'lámpara de pie dorada', hy: 'ոսկեգույն հատակի լամպ', price: 45, icon: '💡' },
  { id: 'plantas_extra', es: 'jardín interior', hy: 'ներքին այգի', price: 60, icon: '🌿' },
  { id: 'espejo_baile', es: 'espejo de baile en casa', hy: 'պարի հայելի տանը', price: 90, icon: '🪞' },
  { id: 'alfombra', es: 'alfombra lila', hy: 'յասամանագույն գորգ', price: 40, icon: '🟪' },
  { id: 'poster', es: 'póster de flamenco', hy: 'ֆլամենկոյի պաստառ', price: 15, icon: '🖼️' },
  { id: 'luces', es: 'luces de hada', hy: 'լուսային գիրլյանդա', price: 25, icon: '✨' },
  { id: 'estanteria', es: 'estantería de recuerdos', hy: 'հուշանվերների դարակ', price: 70, icon: '🗄️' },
]
