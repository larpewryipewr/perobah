import names from './maps.js'
const $ = (id) => document.getElementById(id)
const descriptions = [
  'Спрячься в сене или пройди вдоль красного амбара.',
  'Собери пять подарков за один раунд и открой шапку эльфа.',
  'Ищи соперников по светящимся коридорам базы.',
  'Лови момент для прыжка между рыжими скалами.',
  'Компактный город с открытыми первыми этажами. Подходит для слабых устройств.',
  'Исследуй улицы и загляни в здания под красными козырьками.',
  'Самый большой город. В песочнице открой карту, чтобы быстро перемещаться.',
  'Четыре крыла, центральный зал и спрятанная студия разработчиков.',
  'Пробирайся по проходам между контейнерами к красно-белому маяку.',
  'Светящиеся башни и кольца над центром арены помогут не заблудиться.',
  'Ищи золотое яйцо среди пальм и сундуков. Ступени у причала ведут к тотему.',
  'Обойди карамельные стены и найди тайник за огромными леденцами.',
  'Пройди под красными воротами и загляни в дальний угол цветущего сада.',
  'Кристаллы и базальтовые уступы укроют тебя среди огненных вулканов.',
  'Среди облаков, ракет и дирижаблей спрятано золотое яйцо. Проверь дальний край причала.',
  '1024 × 1024. Заснеженные крыши, невысокие дома и парки. Для слабых ноутбуков.',
  '2048 × 2048. Ищи укрытия под неоновыми вывесками высоток.',
  '4096 × 4096. В песочнице нажми M и выбери один из девяти районов пустынного города.',
]
const dialog = $('detail')
const order = [15, 16, 17, 10, 11, 12, 13, 14, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6]
for (const id of order) {
  const b = document.createElement('button')
  b.className = 'card'
  b.hidden = order.indexOf(id) >= 5
  b.innerHTML =
    '<img loading="lazy" alt="" src="site/map' +
    id +
    '.webp"><span>' +
    names[id] +
    '</span><svg><use href="#play"/></svg>'
  b.onclick = () => {
    $('scene').src = 'site/map' + id + '.webp'
    $('name').textContent = names[id]
    $('desc').textContent = descriptions[id]
    $('start').href = 'play.html?map=' + id
    dialog.showModal()
  }
  $('cards').append(b)
}
$('close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target !== dialog) return
  const { left, right, top, bottom } = dialog.getBoundingClientRect()
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close()
}
$('all').onclick = () => {
  const full = $('all').getAttribute('aria-expanded') === 'true'
  $('cards')
    .querySelectorAll('button:nth-child(n+6)')
    .forEach((b) => (b.hidden = full))
  $('all').setAttribute('aria-expanded', !full)
  $('all').firstChild.textContent = full ? 'Все карты ' : 'Свернуть '
  $('maps').querySelector('h2').innerHTML = full ? 'Карты <span>сезона</span>' : 'Все <span>карты</span>'
}
function menu(show) {
  $('links').classList.toggle('open', show)
  $('burger').setAttribute('aria-expanded', show)
}
$('burger').onclick = () => menu(!$('links').classList.contains('open'))
document.querySelectorAll('a').forEach((el) => el.addEventListener('click', () => menu(false)))
document.onkeydown = (e) => {
  if (e.key === 'Escape') menu(false)
}
const nav = [...$('links').children]
function highlight() {
  const active =
    nav.filter((a) => document.querySelector(a.hash).getBoundingClientRect().top <= 130).pop() || nav[0]
  nav.forEach((a) => a.classList.toggle('on', a === active))
}
addEventListener('scroll', highlight, { passive: true })
highlight()
const prefix = 'https://raw.githubusercontent.com/larpewryipewr/perobah/downloads-1.4/Perobah-1.4-public'
for (let [name, suffix, info] of [
  ['Android', '-Android.apk', 'APK • Android 8+'],
  ['Windows', '-Windows.zip', 'ZIP • x64'],
  ['Fedora', '-Fedora.tar.gz', 'TAR.GZ • x86_64'],
  ['iOS', '-iOS-unsigned.ipa', 'IPA • без подписи'],
  ['Браузер', '.html', 'HTML • WebGL 2'],
]) {
  const a = document.createElement('a')
  a.href = prefix + suffix
  a.innerHTML = '<div>' + name + '<small>' + info + '</small></div><svg><use href="#down"/></svg>'
  document.querySelector('.downloads').append(a)
}
