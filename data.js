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
    'Ферма|Снежный городок|Лунная база|Каньон|Мегаполис 1024×1024|Мегаполис 2048×2048|Мегаполис 4096×4096|v1xelHouse|Порт маяка|Неон-парк|Остров сокровищ|Карамельная бухта|Сад сакуры|Кратер магмы|Небесный порт|Полярный посёлок 1024×1024|Киберсити 2048×2048|Солнечная долина 4096×4096',
    'Farm|Snow village|Moon base|Canyon|Metro 1024×1024|Metro 2048×2048|Metro 4096×4096|v1xelHouse|Beacon Harbor|Neon Park|Treasure Island|Candy Bay|Cherry Garden|Magma Crater|Sky Harbor|Polar Village 1024×1024|Cyber City 2048×2048|Sun Valley 4096×4096',
  )
export const modes = () =>
  list(
    'Каждый за себя|Синие против красных|Песочница|Дуэль 1×1|RP • Город',
    'Free for all|Blue vs Red|Sandbox|Duel 1v1|RP • City',
  )
export const names = () =>
  list(
    'Бластер|Плазма|Яйцемёт|Дым «Туман»|Перомёт|Лазер «Мурзик»|Бананоган|Пылесос|Куриный АК|Бах-Бах|Орлиный глаз|Мясорубка|Заморозка|Арбузомёт|Гарпун|Тесла-курица|Пищалка|Сковородка|Батут-мина|Фейерверк|Рельсотрон|Пузырьки|Мячемёт|Луч нектара|Плюх|Леденцомёт|Сакура|Жар-птица|Аэропушка|Двойной пиксель|Йо-йо|Сонар|Звездопад|Прыг-скок|Горошкомёт|Радуга',
    'Blaster|Plasma|Egg launcher|Smoke bomb|Feather pillow|Kitty laser|Banana gun|Vacuum|Chicken AK|Double pop|Eagle eye|Minigun|Freezer|Melon launcher|Grappler|Tesla hen|Squeaky hen|Frying pan|Bounce trap|Fireworks|Railgun|Bubble Trio|Bouncy Ball|Nectar Beam|Splash|Candy Pop|Sakura|Firebird|Airburst|Twin Pixel|Yo-yo|Sonar|Meteor shower|Hop Pop|Pea Popper|Rainbow',
  )
export const stuff = () =>
  list(
    'Доска|Стена|Телевизор|Стол|Стул|Диван|Кровать|Шкаф|Ящик|Бочка|Забор|Фонарь|Ёлка|Снеговик|Подарок|Батут|Лавка|Колонна|Кактус|Автомат|Аквариум|Пианино|Кресло|Фонтан|Книжная полка|Почтовый ящик|Пончиковая|Конус|Пальма|Сундук|Зонтик|Шезлонг|Спасательный круг|Леденец|Торт|Мороженое|Шоколадка|Вата|Сакура|Каменный фонарь|Ворота|Бамбук|Пруд|Кристалл|Кузня|Костёр|Тотем|Ветряк|Пропеллер|Робот|Облако|Ракета',
    'Plank|Wall|TV|Table|Chair|Sofa|Bed|Cabinet|Crate|Barrel|Fence|Lamp|Fir tree|Snowman|Present|Trampoline|Bench|Column|Cactus|Arcade|Aquarium|Piano|Armchair|Fountain|Bookshelf|Mailbox|Donut stand|Cone|Palm tree|Treasure chest|Parasol|Sun lounger|Lifebuoy|Lollipop|Cake|Ice cream|Chocolate|Cotton candy|Cherry tree|Stone lantern|Gate|Bamboo|Pond|Crystal|Forge|Campfire|Totem|Windmill|Propeller|Robot|Cloud|Rocket',
  )
export const hatsList = () =>
  list(
    'Без шапки|Кепка|Ковбой|Пилот|Корона|Самурай|Санта|Ушанка|Цилиндр|Кот|Повар|Эльф|Капитан|Пончик|Лисьи ушки|Вулкан|Авиатор|Краб|Волшебник|Панда|Динозавр|Инопланетянин|Диджей|Подсолнух|Гриб|Жемчужина|Золотое яйцо',
    'No hat|Cap|Cowboy|Pilot|Crown|Samurai|Santa|Fur hat|Top hat|Cat|Chef|Elf|Captain|Donut|Fox ears|Volcano|Aviator|Crab|Wizard|Panda|Dinosaur|Alien|DJ|Sunflower|Mushroom|Pearl|Golden Egg',
  )
export const suits = () =>
  list(
    'Классика|Полярник|Санта|Космонавт|Пчела|Призрак|Моряк|Зефир|Кимоно|Магма|Лётчик|Аквалангист|Чародей|Бамбук|Дракоша|Киберпанк|Диско|Садовник|Мухомор|Русалка|Чемпион',
    'Classic|Polar|Santa|Astronaut|Bee|Ghost|Sailor|Marshmallow|Kimono|Magma|Pilot|Diver|Sorcerer|Bamboo|Dragon|Cyberpunk|Disco|Gardener|Toadstool|Mermaid|Champion',
  )
export const boots = () =>
  list(
    'Без обуви|Кеды|Валенки|Сапоги|Коньки|Лапы дракона|Ласты|Ролики|Сандалии|Лаваходы|Реактивные|Зайчики|Золотые кеды',
    'Bare feet|Sneakers|Felt boots|Boots|Skates|Dragon feet|Flippers|Roller skates|Sandals|Lava boots|Jet boots|Bunnies|Gold sneakers',
  )
export const palette = [
  0x0ccba9, 0xc647ff, 0xffbb33, 0x839bb1, 0xeedffe, 0xe71a37, 0xffd709, 0x3e9af1, 0xff7121, 0x9f4b24,
  0x3cda87, 0x9c7afc, 0x65eaff, 0x72d338, 0xff4b38, 0x34afff, 0xffce14, 0x55647a, 0xff3ab7, 0xff503d,
  0x2266ff, 0x24d4fa, 0xf43e99, 0xb6ff39, 0x24dfff, 0xff6694, 0xff92cc, 0xff6111, 0x46ffe2, 0xa99dff,
  0xff442a, 0x1afae3, 0xffcc30, 0xff57da, 0xa7fb23, 0xac69ff,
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
  [1.32, 3.54, 1.3],
  [1.84, 1.25, 1.2],
  [1.91, 2.52, 1.91],
  [1.07, 1.2, 1.97],
  [1.42, 1.51, 0.5],
  [1.44, 2.85, 0.54],
  [1.82, 1.78, 1.82],
  [1.24, 2.49, 1.24],
  [1.56, 2.15, 0.42],
  [1.52, 2.52, 1.45],
  [1.9, 3.34, 1.86],
  [1.15, 2.52, 1.15],
  [1.98, 2.9, 0.56],
  [1.43, 3.35, 1.24],
  [1.93, 0.36, 1.93],
  [1.77, 2.8, 1.6],
  [1.86, 1.96, 1.34],
  [1.6, 1.48, 1.6],
  [1.15, 3.45, 1.15],
  [1.98, 3.25, 1.4],
  [1.8, 2.48, 0.8],
  [1.7, 2.34, 1],
  [1.94, 0.97, 1.35],
  [1.24, 3.18, 1.26],
]
export const prices = [
  0, 50, 100, 75, 125, 325, 250, 175, 275, 225, 475, 525, 175, 225, 250, 375, 25, 75, 150, 350, 600, 125,
  175, 250, 125, 100, 175, 300, 150, 225, 250, 350, 400, 125, 75, 325,
]
export const roles = () =>
  list('Житель|Строитель|Курьер|Врач|Мэр|Репортёр', 'Resident|Builder|Courier|Doctor|Mayor|Reporter')
export const phrases = () =>
  list(
    'Привет!|Идём за мной!|Здесь стройка!|Доставка!|Нужна помощь?|Общее собрание!|Внимание, новости!|Спасибо!',
    'Hi!|Follow me!|Under construction!|Delivery!|Need help?|Town meeting!|Breaking news!|Thanks!',
  )

export const capacity = [
  18, 9, 0, 0, 24, 0, 6, 0, 20, 2, 5, 50, 0, 4, 0, 8, 0, 0, 0, 4, 0, 8, 5, 6, 12, 6, 6, 4, 0, 14, 0, 0, 3,
  0, 30, 7,
]
