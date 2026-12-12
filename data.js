import locales from './locales.json' with { type: 'json' }
let code = 'ru'
export let en = false
export function language(v) {
  code = v
  en = v !== 'ru'
}
export function L(ru, eng) {
  return !en ? ru : code === 'en' ? eng : (locales[eng]?.[code === 'es' ? 0 : 1] ?? eng)
}
export function list(a, b) {
  return L(a, b).split('|')
}
export const arenas = () =>
  list(
    'Ферма|Снежный городок|Лунная база|Каньон|Мегаполис 1024×1024|Мегаполис 2048×2048|Мегаполис 4096×4096|v1xelHouse|Порт маяка|Неон-парк',
    'Farm|Snow village|Moon base|Canyon|Metro 1024×1024|Metro 2048×2048|Metro 4096×4096|v1xelHouse|Beacon Harbor|Neon Park',
  )
export const modes = () =>
  list(
    'Каждый за себя|Синие против красных|Песочница|Дуэль 1×1|RP • Город',
    'Free for all|Blue vs Red|Sandbox|Duel 1v1|RP • City',
  )
export const names = () =>
  list(
    'Бластер|Плазма|Яйцемёт|Дым «Туман»|Перомёт|Лазер «Мурзик»|Бананоган|Пылесос|Куриный АК|Бах-Бах|Орлиный глаз|Мясорубка|Заморозка|Арбузомёт|Гарпун|Тесла-курица|Пищалка|Сковородка|Батут-мина|Фейерверк|Рельсотрон|Пузырьки|Мячемёт|Луч нектара',
    'Blaster|Plasma|Egg launcher|Smoke bomb|Feather pillow|Kitty laser|Banana gun|Vacuum|Chicken AK|Double pop|Eagle eye|Minigun|Freezer|Melon launcher|Grappler|Tesla hen|Squeaky hen|Frying pan|Bounce trap|Fireworks|Railgun|Bubble Trio|Bouncy Ball|Nectar Beam',
  )
export const stuff = () =>
  list(
    'Доска|Стена|Телевизор|Стол|Стул|Диван|Кровать|Шкаф|Ящик|Бочка|Забор|Фонарь|Ёлка|Снеговик|Подарок|Батут|Лавка|Колонна|Кактус|Автомат|Аквариум|Пианино|Кресло|Фонтан|Книжная полка|Почтовый ящик|Пончиковая|Конус',
    'Plank|Wall|TV|Table|Chair|Sofa|Bed|Cabinet|Crate|Barrel|Fence|Lamp|Fir tree|Snowman|Present|Trampoline|Bench|Column|Cactus|Arcade|Aquarium|Piano|Armchair|Fountain|Bookshelf|Mailbox|Donut stand|Cone',
  )
export const hatsList = () =>
  list(
    'Без шапки|Кепка|Ковбой|Пилот|Корона|Самурай|Санта|Ушанка|Цилиндр|Кот|Повар|Эльф',
    'No hat|Cap|Cowboy|Pilot|Crown|Samurai|Santa|Fur hat|Top hat|Cat|Chef|Elf',
  )
export const suits = () =>
  list('Классика|Полярник|Санта|Космонавт|Пчела|Призрак', 'Classic|Polar|Santa|Astronaut|Bee|Ghost')
export const boots = () =>
  list(
    'Без обуви|Кеды|Валенки|Сапоги|Коньки|Лапы дракона',
    'Bare feet|Sneakers|Felt boots|Boots|Skates|Dragon feet',
  )
export const palette = [
  0x0ccba9, 0xc647ff, 0xffbb33, 0x839bb1, 0xeedffe, 0xe71a37, 0xffd709, 0x3e9af1, 0xff7121, 0x9f4b24,
  0x3cda87, 0x9c7afc, 0x65eaff, 0x72d338, 0xff4b38, 0x34afff, 0xffce14, 0x55647a, 0xff3ab7, 0xff503d,
  0x2266ff, 0x24d4fa, 0xf43e99, 0xb6ff39,
]
export const size = [
  [1.95, 0.16, 0.68],
  [2, 2.7, 0.32],
  [1.68, 1.35, 0.49],
  [1.85, 1.02, 1],
  [0.98, 1.57, 0.96],
  [1.97, 1.26, 1.13],
  [1.94, 0.76, 1.23],
  [1.66, 2.37, 1],
  [2, 2, 2],
  [1.38, 1.59, 1.38],
  [2, 1.3, 0.28],
  [0.48, 2.72, 0.48],
  [1.44, 2.93, 1.44],
  [1.26, 2, 1.26],
  [1.47, 1.47, 1.47],
  [1.99, 0.23, 1.99],
  [1.98, 0.65, 0.66],
  [1.36, 3.55, 1.36],
  [1.22, 2.2, 0.78],
  [1.3, 2.34, 1.12],
  [1.92, 1.48, 0.93],
  [1.96, 1.64, 0.96],
  [1.42, 1.36, 1.26],
  [1.9, 1.68, 1.9],
  [1.9, 2.41, 0.7],
  [0.87, 1.63, 1.12],
  [1.95, 2.65, 1.35],
  [0.86, 1.23, 0.86],
]
export const prices = [
  0, 50, 100, 75, 125, 325, 250, 175, 275, 225, 475, 525, 175, 225, 250, 375, 25, 75, 150, 350, 600, 125,
  175, 250,
]
export const roles = () =>
  list('Житель|Строитель|Курьер|Врач|Мэр|Репортёр', 'Resident|Builder|Courier|Doctor|Mayor|Reporter')
export const phrases = () =>
  list(
    'Привет!|Идём за мной!|Здесь стройка!|Доставка!|Нужна помощь?|Общее собрание!|Внимание, новости!|Спасибо!',
    'Hi!|Follow me!|Under construction!|Delivery!|Need help?|Town meeting!|Breaking news!|Thanks!',
  )

export const capacity = [18, 9, 0, 0, 24, 0, 6, 0, 20, 2, 5, 50, 0, 4, 0, 8, 0, 0, 0, 4, 0, 8, 5, 6]
